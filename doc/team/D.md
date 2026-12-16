# D · DSH · 缺件测试与演示

**[留言认领 D](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/issues/5)**　·　搭档 [E · 截图检查](E.md)　·　[全部岗位](README.md)

负责 `dsh-lab-check/check.test.mjs` 的临时样例和正反例，验证自检能准确指出缺件。

**负责文件**　[dsh-lab-check/check.test.mjs](../../dsh-lab-check/check.test.mjs)

## 从共同版本开始

在空目录中执行，需安装 Git、Node.js 22.12+ 或 24 和 npm。若采用同组共用的开发目录，请先和搭档确认，避免覆盖对方的工作。

```sh
git clone -b lab2 https://github.com/jackiedu1184800934-dotcom/svg-editor-cli.git lab2-d
cd lab2-d
git switch -c team/dsh-tests 237ddfa
npm ci
```

## 实际任务

只在 `dsh-lab-check/check.test.mjs` 增加自动化测试。用临时目录模拟材料缺失，避免改动仓库中的截图或运行记录。

1. 使用与 E 约定的第 8 项规则。建立示例 SVG、宿主日志和两张合格图片的临时样例。可从仓库复制真实图片。单项样例齐全应为 1/8，任意一张缺失应为 0/8。完整材料的临时副本则分别为 8/8 和 7/8。
2. 分别测试缺 explorer.png、缺 outline.png、伪 PNG、空文件、超过 512 KiB、符号链接。检查报告指明对应相对路径，不泄露文件内容或绝对路径。
3. 给第 7 项构造三组会话材料 `cli-1`、`box`、`extra`，各放非空的 .txt 和 .expected。只在临时副本移走 `extra.expected`，确认该项变成待补，其他项不受影响。这一步只核对材料，统计与撤销的正确性由 SVG 组另行验证。
4. 合入 E 的开发提交后，有本机 DSH 时运行 `npm run demo:dsh`，记录对照目录 1/8、完整仓库 8/8 的实测输出。无 DSH 时只交单测与待验项，由有环境的同学补验。如实机输出有变化，核对后仅将真实演示结果更新到 `dsh-lab-check/demo.log`，单独提交。未实测时保留原日志，历史回放不能代替实测。

## 测试、验收与汇总

先在旧版运行测试。若新断言复现了已知缺陷，记录失败原因并提交测试，合入修复后再运行同一命令。

```sh
npm run test:dsh
git status --short
git add dsh-lab-check/check.test.mjs
git diff --cached --stat
git commit -m "test(dsh): check missing and malformed evidence"
```

按[汇总步骤](submission.md)在自己的 `team/dsh-tests` 上合入 [E](E.md) 的开发提交，复测缺件和完整材料，核对 DSH 演示。发现问题请 E 在原分支补改，复测通过后由你提交本组唯一一份 PR，附上验收结果并把链接贴回两人的 Issue。

**答辩准备**　用缺一张图的例子说明材料检查的价值和局限。举一个自己核验智能体建议的例子。
