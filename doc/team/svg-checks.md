# SVG 组 · 两个验收场景

[返回分工](README.md) · [B 的注册校验任务](B.md) · [F 的回归测试任务](F.md)

由 F 复跑下列两个案例，任选一个写成自动化测试。F 合入 B 的提交后复测两项，并随本组 PR 交回结果。启动入口是仓库构建后的 `dist/cli/Main.js`。在临时目录内回放保存命令，避免覆盖已有文件。

## 1　没有 box 插件的同学编辑文件后，装回能否恢复

**基线手工回放已通过。** 现有测试验证了第一次降级读回。本次重点检查无插件编辑再保存、重新启用和读入失败后能否重做。

如补充自动化测试，可新建 `test/box-roundtrip.test.mjs`。按 transcripts.test.mjs 的方式，从仓库根先解析出 CLI 绝对路径。用一次性目录和三个独立 CLI 进程，共用下面几个 SVG 文件。使用 node:test 的断言，结束后清理测试目录。

**第一段，默认启动**。运行以下命令，确认 a.svg 有 `data-kind="box"` 和两个派生 ID。

```text
init
create box n1 20 20 160 60 "开始"
set n1 fill #f5a623
save a.svg
```

**第二段，带 --base 启动**。确认 `tree` 中是普通 g，b.svg 留有类型标记和新文字，broken.svg 缺少标题。

```text
read a.svg
tree
set n1-label text "离线修改"
save b.svg
delete n1-label
save broken.svg
```

**第三段，恢复默认启动**。检查读回后的 `(box)`、颜色和文字。失败读入前后的两棵树完全相同。之后 redo 仍恢复“新标题”，删除矩形仍被拒绝。断言具体内容与错误，不能只看进程退出码。

```text
read b.svg
tree
set n1 label "新标题"
undo
tree
read broken.svg
tree
redo
tree
delete n1-rect
```

预期两个错误分别含 `invalid box` 和 `protected component`。临时 SVG 不随 PR 上传。

**讨论**　说明 box 怎样把矩形和文字当作一个整体操作，为什么缺插件可以降级、缺必要部件却要拒绝。指出哪条断言证明失败的 read 没清空重做栈。

## 2　图层顺序、统计与撤销

**基线手工回放已通过。** 目前分开的测试不便展示多个插件在同一会话中如何协作。如补充自动化测试，可新建 `test/order-history.test.mjs`，以这段命令为核心，编写有断言的端到端测试。

```text
init
create g g
create rect r 0 0 40 20 in g
create circle c 30 30 8 in g
save order.svg
tree
stats
front r
tree
stats
dir
undo
tree
dir
stats
redo
tree
```

- 保存点先出现 rect，后出现 circle。执行 `front r` 后，统计变成 `circle: 1  rect: 1  (total 2, containers 1)`。数量不变，但首次出现的类型顺序变了。
- 调序后只给根和 g 加星号。两片叶子的属性没变。undo 后整棵树与保存点一致，redo 后与调序后的树一致。夹在中间的 stats 和 dir 不占据历史。
- 先在独立临时目录中保存一次，之后两次 dir 输出相同，均包含 order.svg。输出收在进程内存里。用同一套断言分别跑默认装配和 `--config` 加配置文件绝对路径，比较两次结果。结束后清理样例。
- 可用 `node:test` 的独立用例检查顺序、星号与历史。不要为了让测试通过而改目录排序规则或参考输出。

**讨论**　拿保存点与调序后的两棵树对比。说明 dir 为什么需要目录适配器，为什么统计顺序改变却没有新增图形，以及为什么只有父节点和根带星号。
