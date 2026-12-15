# 重构指标

来源为 Git 中 final 与对照版本的生产 TypeScript 源码。`npm run metrics` 默认对照 p2，也可传入提交。LOC 计物理行，包含注释和空行。圈复杂度用 TypeScript AST 统计，有函数体的函数、方法和箭头函数各计 1，if、循环、case、catch、三元表达式、&&、||、?? 各加 1。统计的是全项目之和。仅统计生产源码，测试、依赖、构建产物与统计脚本不计。

| 范围 | 文件数 前→后 | 行数 前→后 | 圈复杂度 前→后 | 增量 |
|---|---:|---:|---:|---:|
| 内核 | 46 → 31 | 1107 → 926 | 381 → 350 | -31 |
| 装配处 | 1 → 5 | 14 → 194 | 1 → 94 | +93 |
| 插件 | 0 → 34 | 0 → 425 | 0 → 145 | +145 |
| VS Code | 0 → 4 | 0 → 115 | 0 → 29 | +29 |
| DSH | 0 → 3 | 0 → 70 | 0 → 34 | +34 |
| CLI 合计 | 47 → 70 | 1121 → 1545 | 382 → 589 | +207 |

## 重构后

| 文件 | 范围 | 职责 | 行数 | 圈复杂度 |
|---|---|---|---:|---:|
| `dsh-lab-check/src/LabCheck.ts` | DSH | 检查交付文件与链接 | 44 | 29 |
| `dsh-lab-check/src/LabTool.ts` | DSH | 在 DSH 注册只读自检工具 | 18 | 4 |
| `dsh-lab-check/src/index.ts` | DSH | 接入 DSH 工具注册服务 | 8 | 1 |
| `src/application/Arguments.ts` | 内核 | 校验参数个数与类型 | 16 | 8 |
| `src/application/AttributeDispatcher.ts` | 内核 | 属性匹配、冲突和回退 | 23 | 9 |
| `src/application/Command.ts` | 内核 | 命令调用接口 | 5 | 0 |
| `src/application/DrawingCodec.ts` | 内核 | 编解码端口 | 6 | 0 |
| `src/application/EditCommand.ts` | 内核 | 在工作副本执行并保留快照 | 28 | 7 |
| `src/application/Editor.ts` | 内核 | 会话、保存点与 I/O 边界 | 52 | 15 |
| `src/application/Extensions.ts` | 内核 | 扩展点与注册契约 | 38 | 0 |
| `src/application/FileStore.ts` | 内核 | 读写端口 | 4 | 0 |
| `src/application/History.ts` | 内核 | 历史栈和 I/O 屏障 | 31 | 8 |
| `src/application/Public.ts` | 内核 | 插件公开依赖入口 | 19 | 0 |
| `src/application/TreeRenderer.ts` | 内核 | 树遍历与行尾标签组合 | 29 | 15 |
| `src/cli/CommandRegistry.ts` | 内核 | 按命令名创建命令 | 14 | 4 |
| `src/cli/Interpreter.ts` | 内核 | 参数分发和错误归一化 | 22 | 8 |
| `src/cli/Main.ts` | 装配处 | 启动入口 | 10 | 1 |
| `src/cli/Repl.ts` | 内核 | 交互与管道读写 | 20 | 8 |
| `src/cli/Tokenizer.ts` | 内核 | 按引号和转义分词 | 19 | 14 |
| `src/domain/Circle.ts` | 内核 | Circle 图形行为 | 9 | 3 |
| `src/domain/Drawing.ts` | 内核 | 文档、ID 唯一性和树结构操作 | 115 | 54 |
| `src/domain/Ellipse.ts` | 内核 | Ellipse 图形行为 | 11 | 3 |
| `src/domain/GeometryShape.ts` | 内核 | 封装几何字段与变换 | 55 | 17 |
| `src/domain/Group.ts` | 内核 | 容器与递归操作 | 38 | 21 |
| `src/domain/Line.ts` | 内核 | Line 图形行为 | 12 | 4 |
| `src/domain/Rect.ts` | 内核 | Rect 图形行为 | 14 | 4 |
| `src/domain/Shape.ts` | 内核 | 图形标识、样式和多态行为 | 55 | 23 |
| `src/domain/ShapeDefinition.ts` | 内核 | 按参数表实例化叶子或组 | 26 | 13 |
| `src/domain/ShapeFactory.ts` | 内核 | 按注册键创建和恢复图形 | 27 | 15 |
| `src/domain/ShapeProvider.ts` | 内核 | 图形创建和读回契约 | 7 | 0 |
| `src/domain/Text.ts` | 内核 | Text 图形行为 | 18 | 7 |
| `src/domain/Value.ts` | 内核 | 数值、文本和 ID 校验 | 37 | 13 |
| `src/host/Bootstrap.ts` | 装配处 | 绑定服务、内置与可选插件 | 30 | 7 |
| `src/host/Catalog.ts` | 装配处 | 代码方式的插件清单 | 14 | 5 |
| `src/host/PluginLoader.ts` | 装配处 | 解析配置、模块与错误隔离 | 74 | 39 |
| `src/host/Registry.ts` | 装配处 | 暂存、校验和提交注册 | 66 | 42 |
| `src/infrastructure/ImportTransform.ts` | 内核 | 导入坐标归一化 | 34 | 16 |
| `src/infrastructure/NodeFileStore.ts` | 内核 | 磁盘读写适配 | 22 | 6 |
| `src/infrastructure/SvgCodec.ts` | 内核 | XML 解析与序列化 | 120 | 55 |
| `src/plugins/box-label/BoxLabel.ts` | 插件 | 生成类型标签 | 5 | 2 |
| `src/plugins/box-label/index.ts` | 插件 | 注册 box-label 扩展 | 6 | 1 |
| `src/plugins/box/Box.ts` | 插件 | 复合图形和必要部件保护 | 32 | 18 |
| `src/plugins/box/BoxAttributes.ts` | 插件 | 转发标题和填充色 | 17 | 7 |
| `src/plugins/box/BoxProvider.ts` | 插件 | 构造并恢复复合图形 | 22 | 5 |
| `src/plugins/box/index.ts` | 插件 | 注册 box 扩展 | 10 | 1 |
| `src/plugins/builtins/Builtins.ts` | 插件 | 装配原有六个类型和十九条命令 | 52 | 20 |
| `src/plugins/builtins/commands/AddToCommand.ts` | 插件 | 执行 addto 命令 | 10 | 2 |
| `src/plugins/builtins/commands/BackCommand.ts` | 插件 | 执行 back 命令 | 9 | 2 |
| `src/plugins/builtins/commands/CanvasCommand.ts` | 插件 | 执行 canvas 命令 | 10 | 4 |
| `src/plugins/builtins/commands/CreateCommand.ts` | 插件 | 执行 create 命令 | 17 | 7 |
| `src/plugins/builtins/commands/DeleteCommand.ts` | 插件 | 执行 delete 命令 | 9 | 2 |
| `src/plugins/builtins/commands/FrontCommand.ts` | 插件 | 执行 front 命令 | 9 | 2 |
| `src/plugins/builtins/commands/GroupCommand.ts` | 插件 | 执行 group 命令 | 10 | 2 |
| `src/plugins/builtins/commands/HelpCommand.ts` | 插件 | 执行 help 命令 | 12 | 2 |
| `src/plugins/builtins/commands/InitCommand.ts` | 插件 | 执行 init 命令 | 10 | 4 |
| `src/plugins/builtins/commands/MoveCommand.ts` | 插件 | 执行 move 命令 | 12 | 3 |
| `src/plugins/builtins/commands/ReadCommand.ts` | 插件 | 执行 read 命令 | 8 | 2 |
| `src/plugins/builtins/commands/RedoCommand.ts` | 插件 | 执行 redo 命令 | 8 | 2 |
| `src/plugins/builtins/commands/SaveCommand.ts` | 插件 | 执行 save 命令 | 8 | 2 |
| `src/plugins/builtins/commands/ScaleCommand.ts` | 插件 | 执行 scale 命令 | 10 | 2 |
| `src/plugins/builtins/commands/SetCommand.ts` | 插件 | 执行 set 命令 | 9 | 2 |
| `src/plugins/builtins/commands/ShowCommand.ts` | 插件 | 执行 show 命令 | 9 | 3 |
| `src/plugins/builtins/commands/TreeCommand.ts` | 插件 | 执行 tree 命令 | 8 | 2 |
| `src/plugins/builtins/commands/UndoCommand.ts` | 插件 | 执行 undo 命令 | 8 | 2 |
| `src/plugins/builtins/commands/UngroupCommand.ts` | 插件 | 执行 ungroup 命令 | 9 | 2 |
| `src/plugins/dir/Dir.ts` | 插件 | 排序并输出直接子项 | 16 | 12 |
| `src/plugins/dir/Directory.ts` | 插件 | 目录读取端口 | 4 | 0 |
| `src/plugins/dir/NodeDirectory.ts` | 插件 | Node 文件系统适配器 | 9 | 3 |
| `src/plugins/dir/index.ts` | 插件 | 注册 dir 扩展 | 12 | 2 |
| `src/plugins/star/ModifiedStar.ts` | 插件 | 比较保存点与当前子树 | 22 | 17 |
| `src/plugins/star/index.ts` | 插件 | 注册 star 扩展 | 6 | 1 |
| `src/plugins/stats/Stats.ts` | 插件 | 按 DFS 首次出现顺序统计 | 16 | 5 |
| `src/plugins/stats/index.ts` | 插件 | 注册 stats 扩展 | 11 | 2 |
| `vscode-svg/src/Outline.ts` | VS Code | 从 XML 提取符号和位置 | 75 | 20 |
| `vscode-svg/src/SvgBadges.ts` | VS Code | 文件标记 | 11 | 4 |
| `vscode-svg/src/SvgSymbols.ts` | VS Code | 适配文档符号 | 18 | 4 |
| `vscode-svg/src/extension.ts` | VS Code | 注册 VS Code 功能 | 11 | 1 |

## final

| 文件 | 范围 | 职责 | 行数 | 圈复杂度 |
|---|---|---|---:|---:|
| `src/application/Arguments.ts` | 内核 | 校验参数个数与类型 | 16 | 8 |
| `src/application/Command.ts` | 内核 | 命令调用接口 | 5 | 0 |
| `src/application/DrawingCodec.ts` | 内核 | 编解码端口 | 6 | 0 |
| `src/application/EditCommand.ts` | 内核 | 在工作副本执行并保留快照 | 28 | 7 |
| `src/application/Editor.ts` | 内核 | 会话、保存点与 I/O 边界 | 50 | 14 |
| `src/application/FileStore.ts` | 内核 | 读写端口 | 4 | 0 |
| `src/application/History.ts` | 内核 | 历史栈和 I/O 屏障 | 31 | 8 |
| `src/application/TreeRenderer.ts` | 内核 | 树遍历与行尾标签组合 | 18 | 8 |
| `src/application/commands/AddToCommand.ts` | 内核 | 执行 addto 命令 | 13 | 2 |
| `src/application/commands/BackCommand.ts` | 内核 | 执行 back 命令 | 12 | 2 |
| `src/application/commands/CanvasCommand.ts` | 内核 | 执行 canvas 命令 | 13 | 4 |
| `src/application/commands/CreateCommand.ts` | 内核 | 执行 create 命令 | 21 | 7 |
| `src/application/commands/DeleteCommand.ts` | 内核 | 执行 delete 命令 | 12 | 2 |
| `src/application/commands/FrontCommand.ts` | 内核 | 执行 front 命令 | 12 | 2 |
| `src/application/commands/GroupCommand.ts` | 内核 | 执行 group 命令 | 13 | 2 |
| `src/application/commands/HelpCommand.ts` | 内核 | 执行 help 命令 | 18 | 2 |
| `src/application/commands/InitCommand.ts` | 内核 | 执行 init 命令 | 13 | 4 |
| `src/application/commands/MoveCommand.ts` | 内核 | 执行 move 命令 | 15 | 3 |
| `src/application/commands/ReadCommand.ts` | 内核 | 执行 read 命令 | 11 | 2 |
| `src/application/commands/RedoCommand.ts` | 内核 | 执行 redo 命令 | 11 | 2 |
| `src/application/commands/SaveCommand.ts` | 内核 | 执行 save 命令 | 11 | 2 |
| `src/application/commands/ScaleCommand.ts` | 内核 | 执行 scale 命令 | 13 | 2 |
| `src/application/commands/SetCommand.ts` | 内核 | 执行 set 命令 | 13 | 2 |
| `src/application/commands/ShowCommand.ts` | 内核 | 执行 show 命令 | 12 | 3 |
| `src/application/commands/TreeCommand.ts` | 内核 | 执行 tree 命令 | 12 | 2 |
| `src/application/commands/UndoCommand.ts` | 内核 | 执行 undo 命令 | 11 | 2 |
| `src/application/commands/UngroupCommand.ts` | 内核 | 执行 ungroup 命令 | 12 | 2 |
| `src/cli/CommandRegistry.ts` | 内核 | 按命令名创建命令 | 53 | 23 |
| `src/cli/Interpreter.ts` | 内核 | 参数分发和错误归一化 | 20 | 5 |
| `src/cli/Main.ts` | 装配处 | 启动入口 | 14 | 1 |
| `src/cli/Repl.ts` | 内核 | 交互与管道读写 | 20 | 8 |
| `src/cli/Tokenizer.ts` | 内核 | 按引号和转义分词 | 19 | 14 |
| `src/domain/Circle.ts` | 内核 | Circle 图形行为 | 9 | 3 |
| `src/domain/Drawing.ts` | 内核 | 文档、ID 唯一性和树结构操作 | 114 | 53 |
| `src/domain/Ellipse.ts` | 内核 | Ellipse 图形行为 | 11 | 3 |
| `src/domain/GeometryShape.ts` | 内核 | 封装几何字段与变换 | 55 | 17 |
| `src/domain/Group.ts` | 内核 | 容器与递归操作 | 36 | 19 |
| `src/domain/Line.ts` | 内核 | Line 图形行为 | 12 | 4 |
| `src/domain/Rect.ts` | 内核 | Rect 图形行为 | 14 | 4 |
| `src/domain/Shape.ts` | 内核 | 图形标识、样式和多态行为 | 53 | 21 |
| `src/domain/ShapeDefinition.ts` | 内核 | 按参数表实例化叶子或组 | 26 | 13 |
| `src/domain/ShapeFactory.ts` | 内核 | 按注册键创建和恢复图形 | 29 | 4 |
| `src/domain/Text.ts` | 内核 | Text 图形行为 | 18 | 7 |
| `src/domain/Value.ts` | 内核 | 数值、文本和 ID 校验 | 37 | 13 |
| `src/infrastructure/ImportTransform.ts` | 内核 | 导入坐标归一化 | 34 | 16 |
| `src/infrastructure/NodeFileStore.ts` | 内核 | 磁盘读写适配 | 22 | 6 |
| `src/infrastructure/SvgCodec.ts` | 内核 | XML 解析与序列化 | 119 | 54 |
