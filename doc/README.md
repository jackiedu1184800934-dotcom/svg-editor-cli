# SVG 编辑器的扩展边界与验证

## 先看一个变化

新增带标题的矩形框时，创建命令、SVG 读回、属性修改、树显示都要认出同一对象。旧版只要在工厂里加一个名字，看起来就能创建新图形，但读回、撤销以及无插件时的兼容性仍然没有保证。本版让创建与读回共享图形注册表，让属性和标签各有独立协议。接入 `box` 时，改动限制在插件包和装配入口。

[运行说明](../README.md) · [可复验的 Git 差异](验收.md) · [六段讨论](答辩.md) · [智能体协作](协作.md)

## 一　VS Code 作为宿主

![Explorer 中只有 example.svg 右侧带方括号](images/explorer.png)

图 1　目录 folder.svg 和 notes.txt 没有标记。文件名和内容都没有改变。`SvgBadges.provideFileDecoration` 先判断后缀，再通过 workspace.fs.stat 排除目录，文件在查询期间消失就不返回装饰。

![原生大纲选择 rect#start 后跳到第三行](images/outline.png)

图 2　点击 Outline 的 `rect#start` 定位第 3 行。无 ID 的 `text` 仍按原标签显示。截图来自扩展开发宿主。[示例 SVG](../vscode-svg/sample/example.svg) · [安装和验证步骤](../vscode-svg/README.md) · [真实宿主记录](../vscode-svg/host-test.log)

**调用过程**　VS Code 在启动完成或打开对应语言后调用 [activate](../vscode-svg/src/extension.ts)。扩展注册文件装饰和文档符号提供器，宿主拥有资源管理器、文档、跳转和渲染周期。查询时由宿主回调插件，注册句柄交给 subscriptions 释放。大纲读取当前未保存的文本，重新计算位置。XML 暂不完整时返回空，下一次编辑重新解析。

**模式辨析**　FileDecorationProvider 追加视觉信息，效果类似装饰器。经典 Decorator 持有同一接口的被包装对象并转发操作，VS Code 这里由宿主聚合多个提供器，插件没有代理文件系统。对象适配器的对应关系更直接。VS Code 期待 DocumentSymbolProvider，SvgSymbols 充当适配器，Outline 提供源位置与层级数据。转换后的范围包含整个元素，点击时选区只覆盖标签名。DOM 识别层级和 ID，位置从原文中按顺序取得，避免换行归一化影响偏移。单测也覆盖文件头 BOM、注释、CDATA 和属性值中的大于号。

**复用取舍**　Phase 1 的 SvgCodec 会校验支持的几何属性、自动补 ID、展开变换。大纲如果整套复用，就可能显示源码中没有的 ID，也会丢失原始行列。保留 xmldom 和先序遍历的思路，独立实现源位置适配。单测覆盖 CRLF、无 ID、嵌套、编辑和残缺 XML。宿主测试实际调用原生符号服务。范围仅限本地 SVG 文本，不承担完整规范校验或绘图预览。

## 二　重构前后的依赖

### 原有结构

![原有 PlantUML 组件图](architecture.svg)

[原始 PlantUML](architecture.puml) · [旧版分析](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/blob/final/doc/README.md)

旧版把 19 条 Command 和六种图形分别写进 CommandRegistry 与 ShapeFactory。CreateCommand 和 SvgCodec 各自新建工厂，TreeRenderer 直接拼每行，SetCommand 直接调用 shape.set。命令、组合树与两份快照的职责已经分开，因此继续复用。

### 当前结构

[![插件接入后的模块依赖图](architecture-p2.svg)](architecture-p2.svg)

[新版 PlantUML 源码](architecture-p2.puml) · [查看大图](architecture-p2.svg)

从图上方的 Bootstrap 往下看，代码方式通过 Catalog 选择插件，配置方式把模块名交给 PluginLoader。两条路径都会调用 Registry。注册完成后，命令查找、图形工厂、属性分派和树渲染只需使用对应的接口。虚线表示适配器实现接口。比如换成内存目录时，替换 NodeDirectory 就能保留 Dir 中的排序与输出规则。

| 模块 | 负责什么 | 边界 |
|---|---|---|
| [domain](../src/domain) | Drawing 维护 ID、树、全局关系，Shape 封装样式、几何与复制 | 无 I/O，无插件名称表 |
| [application](../src/application) | Editor、History、EditCommand、属性分派和树渲染 | 依赖领域与接口，插件只从 [Public.ts](../src/application/Public.ts) 获取允许使用的类型和行为 |
| [cli](../src/cli) | 分词、命令查找、错误归一化、REPL | Main 负责启动，其他类不导入具体插件 |
| [infrastructure](../src/infrastructure) | SVG 和文本文件适配 | SvgCodec 与 create 使用同一批 Provider |
| [host](../src/host) | 选择已安装包，校验注册，连接接口与实例 | 只有默认装配和代码清单知道包名，加载器不枚举插件 |
| [plugins](../src/plugins) | 内置能力、可选命令、复合图形、标签 | 每个可选包只依赖自身、公开 API 及必要的运行库 |

[架构检查](../test/architecture.test.mjs) 对显式导入、一类一文件与 switch 分派做静态检查。它不能证明运行时行为正确，因此另做独立插件测试、历史回放和故障注入。

### 扩展点清单

所有注册均通过 [Registry.install](../src/host/Registry.ts)。参数不满足入口契约时报告 `plugin failed to activate`，重复名报告 `duplicate registration`。加载失败只丢弃当前插件的暂存项。调用时的异常由 [Interpreter.execute](../src/cli/Interpreter.ts) 归一为一行 `error: ...`。

| 接口与职责 | 真实调用位置 | 已有实现 | 禁用可选项 | 违反契约 |
|---|---|---|---|---|
| [ShapeProvider](../src/domain/ShapeProvider.ts) 创建、读回 | [ShapeFactory.create/read](../src/domain/ShapeFactory.ts)，由 [CreateCommand.apply](../src/plugins/builtins/commands/CreateCommand.ts) 和 [SvgCodec.readElement](../src/infrastructure/SvgCodec.ts) 调用 | ShapeDefinition 的 rect、circle、ellipse、line、text、g 实例，另有 BoxProvider | 六类仍可用，create box 报未知，已保存的框降为 g | 返回非 Shape、ID 或类型不符时报 invalid shape result，标签不符拒绝导入 |
| [Command](../src/application/Command.ts) 和 [CommandProvider](../src/application/Extensions.ts) 声明命令、参数和帮助 | [CommandRegistry.create](../src/cli/CommandRegistry.ts) → Interpreter.execute → Command.execute | [Builtins](../src/plugins/builtins/Builtins.ts) 的 19 个命令类、Stats、Dir | help 去掉未加载命令，直接执行报 unknown command | 工厂未返回可执行对象报 invalid command result，非字符串数组报 invalid command output |
| [TreeDecorator](../src/application/Extensions.ts) 生成行尾附注 | [TreeRenderer.render、suffix、children](../src/application/TreeRenderer.ts) | BoxLabel、ModifiedStar | 空后缀，保留原行文本 | 后缀非字符串或含换行报 invalid tree label |
| [AttributeHandler](../src/application/Extensions.ts) 给类型与属性绑定语义 | [SetCommand.apply](../src/plugins/builtins/commands/SetCommand.ts) → [AttributeDispatcher.set](../src/application/AttributeDispatcher.ts) | BoxAttributes 的 fill、label | 回到原属性白名单，普通矩形设置 label 报 unknown attribute | 非布尔匹配、非字符串摘要或同时命中均报错。处理器抛错丢弃工作副本 |

### 两种装配

**A　代码**　[Catalog.ts](../src/host/Catalog.ts) 引入清单并用受类型检查的 import 工厂提供默认导出。默认运行 `node dist/cli/Main.js`。新增一个包只需改这一处清单并构建。优点是导入错误可提前暴露，代价是改动后要重新编译。

**B　配置**　执行 `node dist/cli/Main.js --config plugins.config.json`。[配置](../plugins.config.json) 按数组顺序提供模块 specifier。相对路径以配置文件目录为基准，支持带 main 的目录。包名通过 import-meta-resolve 以配置文件 URL 为解析起点，按 ESM 的 import 条件选择入口。模块使用动态 import 加载，取最近的 package.json 作为声明。编译时拷贝各插件清单到对应的 dist 目录。只有可选插件走配置，内置能力始终先装入。

```json
{
  "plugins": [
    {"module":"./dist/plugins/box","options":{}},
    {"module":"./dist/plugins/box-label"},
    {"module":"./dist/plugins/star","enabled":false}
  ]
}
```

`enabled: false` 不解析、不激活。options 为对象，作为 activate 的第二参数传入，省略为 {}。内置示例无需额外选项，测试插件通过返回值验证传递。插件提供默认实例与同目录清单，[box 的例子](../src/plugins/box/package.json) 同时声明 shapes 和 attributes。代码和配置统一走 [PluginLoader.load](../src/host/PluginLoader.ts) 与 Registry.install。配置错误回退至内置功能。扩展代码与宿主同进程运行，只加载可信包。暂存机制只回滚注册表，不会逆转插件自行执行的外部 I/O。

### 模式与实际取舍

- **Command 与 Memento**　Stats、Dir 和其他命令共用 execute。只有编辑命令进入 History。EditCommand 在副本上执行，成功才保留前后两份快照。一次操作改多个部件也只有一个撤销单元。每次完整复制开销随文档大小增长，保留 k 次历史约需 O(kn) 空间。
- **Composite**　Box 继承 Group，父容器递归 move、scale，无需在命令里按类型分支。Box 的复制要保留具体类型，直接继承普通 Group.clone 会在撤销后丢失框的语义。
- **Adapter**　[Dir](../src/plugins/dir/Dir.ts) 是客户端，[Directory](../src/plugins/dir/Directory.ts) 是目标接口，[NodeDirectory](../src/plugins/dir/NodeDirectory.ts) 将 process.cwd 与 fs.readdirSync 的 Dirent 转成命令所需记录。排序、目录优先和输出归 Dir 所有。隐藏项保留，符号链接等特殊项归入 FILE，不跟随目标。组内按字符串顺序排序。失败时输出目标路径，命令循环继续。
- **标签组合**　提供器独立贡献后缀，渲染器按注册顺序合并。这样可分别禁用标签，与经典逐层包裹整个组件的 Decorator 在结构上有差异。
- **开闭原则和依赖倒置**　稳定的是四类协议和文档不变量。演示新插件时内核无需导入插件。新增第五类扩展点仍需调整协议、注册检查与调用方。把所有未来变化都塞进一个泛化入口会失去类型信息。

## 三　架构决策记录

### ADR-01 属性冲突与事务

处理器以注册名区分，handles 在独立的目标克隆上做纯判断。按注册顺序检查，零个命中回退到 Shape.set，一个命中交给其 apply，多个命中直接拒绝。选择拒绝，避免装载顺序改变同一命令的含义。apply 只得到工作副本中的目标及其公开方法。失败不会再次尝试普通属性路径。History.execute 在 run 成功后才转移栈。验证用例同时修改两个部件后主动抛错，再用 redo 和 undo 检查历史仍在。

### ADR-02 复合图形读回与部件所有权

用标准 `<g data-kind="box">` 保存，框体和标题分别使用 `<id>-rect` 与 `<id>-label`。模板按示例为宽框留 20 像素左边距，基线在高度中点下方 5 像素。初始颜色 #4a90d9。Drawing.add 先检查整棵新增子树的 ID。无插件时保留分组结构和标记。有插件时必要部件缺失或类型错误，整个 read 失败，旧文档保留。重复 ID 在解析阶段直接拒绝。Box.remove 拒绝直接删除或重新挂接两件必需部件，也拒绝通过重排移除它们。整体删除、移动和嵌套可用。选择严格拒绝可避免下一次编辑才发现不完整对象。

### ADR-03 保存点与星号

选择“与上次保存的内容不同”。init 的空画布是起点，成功 read、save 替换基准。新建节点立即有星号，属性、文本、子项顺序或尺寸变化均计入。自底向上传播到祖先和根，删除节点会改变父节点的子项序列。撤销回保存点后星号消失。ModifiedStar 在实例字段保存本次差异，准备渲染时重新比较，换取对保存、重做和失败命令的一致处理。默认先注册类型标签，后注册星号，效果是 `g#n1 (box) *`。

### ADR-04 清单验证与加载故障

每个插件一个暂存区。activate 结束后关闭注册句柄，按类别和名称集合精确比较 contributes 及实际注册，缺省类别为空。显式 null、非数组、未知类别和重复声明均视为清单错误。同类同名拒绝，跨类同名允许。全部验证成功才提交四张表。不存在的顶层模块、无默认导出、清单不符、激活抛错分别有明确提示。模块自身依赖缺失归加载失败。配置整体先检查结构，错误时不会留下半批已激活的插件。已装入的成功包保留，单包失败后继续。

树标签可以省略 `prepare`。如果提供了该属性，[注册表](../src/host/Registry.ts) 在暂存阶段检查它是否可调用。传入 `null` 等错误值会使整包回滚，避免树渲染时才暴露错误。[回滚测试](../test/contracts.test.mjs) 还检查同包的命令没有残留，后续插件可以正常加载。

## 四　效果与局限

[按 Git 自动统计的文件清单与职责](../docs/metrics/README.md) 显示，内核圈复杂度合计从 381 降到 350，CLI 全部生产代码从 382 增至 591。解释这一结果需要同时看两个事实。19 个具体命令从内核移到内置包，统计边界随之变化。新增的配置验证、失败隔离和插件包含额外分支。CLI 物理行数由 1121 增至 1546。收益可用独立接入提交和兼容性回放核验，不能用总行数下降来证明。大型文档仍受深拷贝、树查找和保存点比较开销限制。

## 五　其他交付

[DSH 需求、工具接口与演示](../dsh-lab-check/README.md) · [协作过程](协作.md) · [测试记录](验收.md) · [六段问答](答辩.md)。
