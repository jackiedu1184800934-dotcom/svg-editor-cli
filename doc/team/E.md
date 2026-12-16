# E · DSH · 截图检查

**[留言认领 E](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/issues/4)**　·　搭档 [D · 缺件测试与演示](D.md)　·　[全部岗位](README.md)

让 DSH 的只读工具识别缺失、伪造格式或不可读的 VS Code 截图。

**负责文件**　[dsh-lab-check/src/LabCheck.ts](../../dsh-lab-check/src/LabCheck.ts)、[dsh-lab-check/README.md](../../dsh-lab-check/README.md)

## 从共同版本开始

在空目录中执行，需安装 Git、Node.js 22.12+ 或 24 和 npm。若采用同组共用的开发目录，请先和搭档确认，避免覆盖对方的工作。

```sh
git clone -b lab2 https://github.com/jackiedu1184800934-dotcom/svg-editor-cli.git lab2-e
cd lab2-e
git switch -c team/dsh-evidence 237ddfa
npm ci
```

## 实际任务

**基线现象。** 即使一个测试目录只有示例 SVG 和宿主日志，现有第 8 项也能通过。老师还要求两张截图。请把这一项扩展为“VS Code 样例、宿主记录与两张截图”，仍保留八项总数。

1. 在原有示例和日志基础上检查 `doc/images/explorer.png` 和 `doc/images/outline.png`。检查普通文件、非空和 PNG 文件头。沿用每个文件 512 KiB 的上限，拒绝路径中任意一级符号链接。用二进制数据检查 PNG；不要把图片按 UTF-8 字符串处理。
2. 缺失或格式不符时，点明是哪份相对路径。只列固定材料名，不输出绝对路径或文件内容，不联网，不运行待查项目的脚本。说明 PNG 文件头不能证明截图内容正确。
3. 由 D 编写测试。约定第 8 项仍只计一项，缺图时输出缺少的相对路径。D 按此规则独立验收。
4. 更新插件 README，写清第 8 项的判定标准。D 负责独立验收、运行实机演示和核对演示日志。

## 自测与交接

```sh
npm run test:dsh
git status --short
git add dsh-lab-check/src/LabCheck.ts dsh-lab-check/README.md
git diff --cached --stat
git commit -m "feat(dsh): check both SVG screenshots"
```

按[交接步骤第 1 步](submission.md)推送 `team/dsh-evidence`，把分支地址、提交号、自测结果和设计取舍发给 [D](D.md)。D 负责验收、汇总和提交 PR。若有问题，请在原分支修复并把新提交号发给 D。

**答辩准备**　解释模型怎样调用只读工具、哪些工作由 DSH 负责，以及为什么 8/8 仍要人工看截图。再讲一次自己如何发现和修正智能体建议中的问题。
