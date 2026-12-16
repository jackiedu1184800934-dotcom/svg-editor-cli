# B · SVG 编辑器 · 注册校验与回滚

**[留言认领 B](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/issues/3)**　·　搭档 [F · 架构与回归测试](F.md)　·　[全部岗位](README.md)

在 `src/host/Registry.ts` 校验可选的 `prepare`，防止坏插件导致 `tree` 命令在运行时出错。

**负责文件**　[src/host/Registry.ts](../../src/host/Registry.ts)、[test/contracts.test.mjs](../../test/contracts.test.mjs)

## 从共同版本开始

在空目录中执行，需安装 Git、Node.js 22.12+ 或 24 和 npm。若采用同组共用的开发目录，请先和搭档确认，避免覆盖对方的工作。

```sh
git clone -b lab2 https://github.com/jackiedu1184800934-dotcom/svg-editor-cli.git lab2-b
cd lab2-b
git switch -c team/plugin-check 237ddfa
npm ci
```

## 实际任务

**已在基线复现。** 树标签必须提供 `suffix`，还可以提供可选的 `prepare` 方法。当前注册表只检查了前者。用测试插件注册以下对象，加载阶段无报错，执行 `init`、`tree` 才会出现 `error: tag.prepare is not a function`。

```js
ctx.register('decorators', 'bad-label', {prepare: 42, suffix: () => ''})
```

1. 在测试里构造一个坏包，先注册一个合法的 `ghost` 命令，再注册上述标签。清单正确声明这两项，排除清单错误的干扰。用现有 PluginLoader 观察诊断。
2. 在 Registry 的通用注册校验里处理该可选方法。省略或为 undefined 时可用，提供函数时可用。数字、字符串、null 等错误值应在加载时拒绝整包。保留现有错误格式 `error: plugin failed to activate: …`，原因能定位到 `decorators/bad-label`。
3. 验证 `ghost` 不可用、先前成功注册的标签仍生效、之后的新包仍可加载，且 `tree` 正常。分别覆盖有 prepare 和无 prepare 的合法标签。不要在渲染器里吞掉错误，也不要按具体插件名写判断。

F 负责对照依赖图审查注册边界、复跑 A/B 两种装配和[两个 SVG 验收场景](svg-checks.md)。F 汇总两人的提交并在本组 PR 中记录结果。

## 自测与交接

```sh
npm run build
node --test test/contracts.test.mjs test/loader.test.mjs
git status --short
git add src/host/Registry.ts test/contracts.test.mjs
git diff --cached --stat
git commit -m "fix(host): validate decorator preparation during activation"
```

按[交接步骤第 1 步](submission.md)推送 `team/plugin-check`，把分支地址、提交号、自测结果和设计取舍发给 [F](F.md)。F 负责验收、汇总和提交 PR。若有问题，请在原分支修复并把新提交号发给 F。

**答辩准备**　画出“暂存注册 → 校验 → 整包提交”三步。解释为什么一个坏标签会危及正常标签，以及为什么代码装配和配置装配都能受益。
