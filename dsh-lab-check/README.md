# lab_check 交付材料自检

**需求**　智能体可以把代码和测试写完，却遗漏链接、决策记录或演示证据。提交前希望得到一份可追溯的缺项列表。工具只检查启动目录中约定的文件，不扫描个人目录，不接收模型传来的文件名，不执行项目脚本。输出不含源码。扫描上限为每个文件 512 KiB，缺失、空文件、超限、符号链接以及无法读取的文件一律视为未找到。

## 第 8 项 · VS Code 样例、宿主记录与两张截图

以下四份材料全部合格才计一项，检查总数仍为八项。

- `vscode-svg/sample/example.svg` 和 `vscode-svg/host-test.log` 按 UTF-8 读取，去除首尾空白后须有内容。
- `doc/images/explorer.png` 和 `doc/images/outline.png` 按二进制读取，前八个字节须为 `89 50 4E 47 0D 0A 1A 0A`。

每份材料都须是可读、非空且不超过 512 KiB 的普通文件。从检查根目录到文件本身，任何一级都不得是符号链接。工具只列出缺失或不合格材料的固定相对路径。PNG 文件头不能证明图片完整或截图内容正确，即使得到 8/8，也要打开两张图核对资源管理器和大纲视图。

## 现场演示

在仓库根目录完成 `npm ci`，运行 `npm run demo:dsh`。已在 macOS Apple Silicon 的 DeepSeek Harness 0.2.2-rc.1 测试。运行器优先使用 `DSH_BIN`，其次尝试 macOS 应用内的 CLI，最后查找 PATH 中的 `dsh`。也可以直接查看[实机输出](demo.log)。

1. 演示器创建一次性 DSH_HOME 和只有 README 的临时样例，随后切换到本仓库再执行一遍。
2. `plugin.yml` 插入本地插件。`demo.yml` 只用于演示，停用模型任务并注入 `demo.cjs`。后者调用 DSH 的 `ctx.tools.execute`，经过真实工具执行器，无需登录、联网请求模型或消耗模型费用。
3. 对照样例只有 1/8。完整仓库应为 8/8。即便全部通过，也须人工确认测试是真的、链接能打开、截图与代码对应、组号和成员已写入课程提交版。

## 使用与扩展

构建后，在启动目录执行 `dsh headless --patch "$PWD/dsh-lab-check/plugin.yml" --dump-config`，可检查配置合成。需要日常问答时只加载 `plugin.yml`，把 `--dump-config` 换为任务文本，例如“调用 lab_check，列出交付缺项”。正常模型调用需要自己的模型配置，可能产生费用。这里的实测仅覆盖不调用模型的原生执行器。

`src/index.ts` 的 apply 依赖 tools 服务。`LabTool.definition` 生成工具名、无参数 JSON Schema、执行回调和纯文本投影。`LabCheck.run` 检查说明文件、三部分目录链接、JSON 结构、不同编号的 ADR、两份图、指标、三组会话与 VS Code 证据。规则只针对本课程约定。目录采用固定相对路径，插件不跟随中途切换的代理目录。独立测试使用 `npm run test:dsh`。

接口依据为本机版本对应的 [DSH 工具包](https://www.npmjs.com/package/@deepseek-ai/dsh-tools/v/0.2.2-rc.1) 与 [官方工具注册说明](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/tools/README.md)。
