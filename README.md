# Lab2 插件实践与 SVG 编辑器重构

**组内协作**　[三组分工与任务认领](doc/team/README.md) · [每个双人组交回一份 PR](doc/team/submission.md)

同一个 SVG 编辑器从 [Phase 1 的 final](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/tree/final) 演进到 [本次 p2](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/tree/p2)。开发版本在 [lab2](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/tree/lab2)。课程附件将这次任务称为 Lab1 Phase 2。组号与成员名单由课程提交版单独填写，公开版按答辩段号组织。

| 部分 | Git 仓库目录 | 可核对的材料 |
|---|---|---|
| 1 · VS Code 扩展 | [SVG 标记与大纲](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/tree/p2/vscode-svg) | [标记](doc/images/explorer.png) · [源码定位](doc/images/outline.png) · [宿主测试](vscode-svg/host-test.log) |
| 2 · SVG 编辑器 | [内核、装配与插件](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/tree/p2/src) | [架构与设计决策](doc/README.md) · [指标](docs/metrics/README.md) · [输入及预期输出](doc/transcript) |
| 3 · DeepSeek Harness | [lab_check 插件](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/tree/p2/dsh-lab-check) | [需求和运行方法](dsh-lab-check/README.md) · [实机结果](dsh-lab-check/demo.log) |

**讨论入口**　[六段答辩与操作顺序](doc/答辩.md) · [AI 协作与检查记录](doc/协作.md) · [验收记录](doc/验收.md)

## 运行

使用 Node.js 22.12+ 或 24、npm 和 Git。首次取代码请使用带历史的克隆，历史核查依赖 final、p2 与两个独立提交。

```sh
git clone -b lab2 https://github.com/jackiedu1184800934-dotcom/svg-editor-cli.git
cd svg-editor-cli
git switch --detach p2
npm ci
npm test
node dist/cli/Main.js
```

如果本地已有旧版 p2，请优先在新目录克隆，普通 git pull 可能保留本地旧标签。

进入 `svg>` 后逐行输入，Ctrl+D 退出。

```text
init 800 600
create box n1 120 100 160 60 "开始"
set n1 label "处理数据"
tree
undo
stats
dir
```

`node dist/cli/Main.js --base` 只加载原有能力。`node dist/cli/Main.js --config plugins.config.json` 从配置装配。`npm run audit:history` 重新构建历史提交，`npm run metrics` 从 Git 生成指标。

## 现场讨论

在已构建的 Mac 上双击 `演示.command`，按 1 到 6 选择。也可直接执行 `node tools/demo.mjs 4`。第一段加 `--live` 打开 VS Code 示例，其他段落均能独立启动。第六段需要本地 DSH，未安装时可用 `node tools/demo.mjs 6 --recorded` 查阅已保存记录。

三组在共同版本上分别开发和验收，合并后共通过 92 项自动化测试。六段按讨论主题划分，分工和提交见[协作记录](doc/协作.md)。
