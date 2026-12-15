# 每个双人组交回一份 PR

[回任务页](README.md) · [原仓库](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli) · [GitHub 跨仓库 PR 操作图示](https://docs.github.com/zh/pull-requests/how-tos/create-pull-requests/creating-a-pull-request-from-a-fork)

**开发岗只做第 1 步。** 测试岗在自己的分支上汇总两人的提交、独立验收并发起合并请求（PR）。三组都以原仓库的 `lab2` 为目标。

| 模块 | 开发岗交出的分支 | 测试岗汇总并提 PR 的分支 | PR 关联任务 |
|---|---|---|---|
| VS Code | A · `team/svg-outline` | C · `team/svg-tests` | #1 和 #2 |
| SVG 编辑器 | B · `team/plugin-check` | F · `team/svg-regression` | #3 和 #6 |
| DSH | E · `team/dsh-evidence` | D · `team/dsh-tests` | #4 和 #5 |

## 1　按任务书完成个人提交

在各自的任务分支完成改动、检查和提交。下面的 `origin` 是从任务书克隆的原仓库，`mine` 是自己的 Fork。先用 `git remote -v` 核对。

**A** 作为仓库负责人，直接推送自己的开发分支。

```sh
git push -u origin team/svg-outline
git rev-parse HEAD
```

**其他成员** 在[原仓库](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli)点 Fork，已有副本可以复用。把 YOUR_ID 换成自己的 GitHub 用户名。已配置 mine 时跳过第一行。

```sh
git remote add mine https://github.com/YOUR_ID/svg-editor-cli.git
git push -u mine HEAD
git rev-parse HEAD
```

A 给 C、B 给 F、E 给 D 各发一份交接信息。开发岗到此即可，收到问题后在原分支补改，重新推送并通知搭档。

> 仓库地址 / 分支 / 提交号
> 改了什么，为什么这样改
> 自测命令、实际结果、还需搭档验证的情况

## 2　C、F、D 合入开发提交

先提交自己的测试，保留旧版运行结果。确认 `git status --short` 没有输出。只执行自己组的命令，先取回搭档的分支。

**C 在 team/svg-tests 上操作**，直接从原仓库取 A 的提交。

```sh
git fetch origin team/svg-outline
```

**F 在 team/svg-regression 上操作**，把 PARTNER_ID 换成 B 的账号。

```sh
git fetch https://github.com/PARTNER_ID/svg-editor-cli.git team/plugin-check
```

**D 在 team/dsh-tests 上操作**，把 PARTNER_ID 换成 E 的账号。

```sh
git fetch https://github.com/PARTNER_ID/svg-editor-cli.git team/dsh-evidence
```

三人分别在自己的目录核对分支、搭档的提交号和文件范围。此时不要执行其他 fetch，以免覆盖 FETCH_HEAD。

```sh
git branch --show-current
git rev-parse FETCH_HEAD
git diff --stat 237ddfa FETCH_HEAD
```

核对无误后，保留双方原提交，再同步目标分支。

```sh
git merge --no-ff --no-edit FETCH_HEAD
git fetch origin lab2
git merge --no-edit origin/lab2
```

## 3　测试岗独立验收

| 验收人 | 合并后运行 | 还要实际检查 |
|---|---|---|
| [C](C.md) | `npm run test:svg` | 在 [VS Code 开发宿主](../../vscode-svg/README.md)核对文件标记、层级、点击定位、错误恢复，验证含示例声明的注释和 CDATA |
| [F](F.md) | `npm test` | 复核无效插件回滚、两种装配及[两个编辑场景](svg-checks.md) |
| [D](D.md) | `npm run test:dsh` 和 `npm run demo:dsh` | 核对缺件提示与真实 DSH 输出，未安装时标明待验并安排补验 |

失败时把输入、复现步骤、预期和实际结果发给开发岗。收到新提交后重复第 2 步和验收。实机未验证的项目保留待验状态。通过后提交需要保留的证据，再做全量检查。

```sh
npm test
npm run audit:history
node tools/metrics.mjs HEAD
git diff -- docs/metrics/README.md
```

统计脚本从 Git 已提交的源码生成指标。直接运行 `npm run metrics` 默认读取旧标签 `p2`。如上一步有指标差异，核对后执行以下命令。

```sh
git add docs/metrics/README.md
git commit -m "docs: refresh metrics for the reviewed changes"
```

## 4　测试岗提交并跟进本组 PR

执行 `git push mine HEAD`。到[原仓库比较页](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/compare)，点 **compare across forks**，左侧选原仓库 **lab2**，右侧选自己的副本和本组测试分支。检查 Files changed，确认无个人资料后创建 PR。后续补改继续推送同一分支。

在说明里引用本组两个 Issue，列出两人的实际分工、设计取舍、验收的提交号、改动前后结果、演示步骤及待验项。用过智能体的，说明如何检查建议。测试岗把 PR 链接和验收结论贴回本组两个 Issue。

## 5　有权限的成员审核并合入 lab2

逐份合入，保留双方提交记录。前一组 PR 合入后，下一组测试岗先同步最新 `origin/lab2`，重跑第 3 步并推送更新。若冲突仅涉及指标表，可用 `node tools/metrics.mjs HEAD` 生成临时表并暂存，完成合并提交，再用合并后的 HEAD 重新生成并核对。源码冲突请与对应开发岗一起核对。

三组都合入后，C、F、D 在同一个最终提交上各自复验，记录结论。课程发布另行统一处理，个人任务和组内 PR 都不改 `main`、`final` 或 `p2`。
