# F · SVG 编辑器 · 架构复核与回归测试

**[留言认领 F](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/issues/6)**　·　搭档 [B · 插件注册](B.md)　·　[全部岗位](README.md)

B 负责实现注册校验和对应单元测试。你负责独立验收、汇总两人的提交并提交本组 PR。

## 从共同版本开始

准备 Git、Node.js 22.12+ 或 24 和 npm。在空目录执行。

```sh
git clone -b lab2 https://github.com/jackiedu1184800934-dotcom/svg-editor-cli.git lab2-f
cd lab2-f
git switch -c team/svg-regression 237ddfa
npm ci
npm run build
```

## 实际任务

1. **解释一次故障。** 对照[依赖图](../architecture-p2.svg)、[注册入口](../../src/host/Registry.ts)和[树渲染器](../../src/application/TreeRenderer.ts)，和 B 一起核对错误类型的 prepare 为什么会影响 tree。指出应在哪一步拒绝坏插件。B 写注册校验测试，你负责解释这条调用路径。
2. **跑两个场景。** 跟着[验收样例](svg-checks.md)复跑“无插件编辑再读回”和“调序后撤销”。在临时目录中执行，记录操作前后的 tree 和 stats。在第一项里，读入损坏文件和删除必要部件应报错。说明错误后旧文档为什么还可重做。
3. **选一个场景写自动化测试。** 参考 [transcripts.test.mjs](../../test/transcripts.test.mjs)，用 node:test 和断言验证输出、文档状态和历史。只需选下面一行。不要改动已有的预期输出。

| 选择 | 新建文件 | 必须验证 |
|---|---|---|
| 复合图形读回 | `test/box-roundtrip.test.mjs` | 无插件编辑后仍能恢复成 box，错误读入不改变当前文档和重做记录 |
| 图层调序 | `test/order-history.test.mjs` | 调序改变统计顺序和祖先星号，stats 和 dir 不占撤销栈，默认装配和配置装配结果一致 |

## 测试、验收与汇总

只运行所选案例的一组命令。测试通过后检查暂存内容，再提交。

**选择复合图形读回**

```sh
node --test test/box-roundtrip.test.mjs test/box.test.mjs
git add test/box-roundtrip.test.mjs
```

**选择图层调序**

```sh
node --test test/order-history.test.mjs test/labels.test.mjs test/stats.test.mjs
git add test/order-history.test.mjs
```

**选好其中一个场景后，执行以下命令**

```sh
npm test
git diff --cached --stat
git commit -m "test(svg): cover editor state and history regression"
```

按[汇总步骤](submission.md)在自己的 `team/svg-regression` 上合入 [B](B.md) 的开发提交，核对注册和回滚，复跑两项验收场景并记录架构判断。发现问题请 B 在原分支补改，复测通过后由你提交本组唯一一份 PR，附上验收结果并把链接贴回两人的 Issue。

**答辩准备**　选一组操作前后的输出说明你验证了什么。指出一种测试可能遗漏的情况，并说明把校验放在注册时的收益与代价。
