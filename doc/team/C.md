# C · VS Code · 大纲测试与定位

**[留言认领 C](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/issues/2)**　·　搭档 [A · 大纲解析](A.md)　·　[全部岗位](README.md)

负责 `vscode-svg/outline.test.mjs`。用注释、CDATA 和带矩形与文字的 SVG 验证大纲。

**负责文件**　[vscode-svg/outline.test.mjs](../../vscode-svg/outline.test.mjs)

## 从共同版本开始

在空目录中执行，需安装 Git、Node.js 22.12+ 或 24 和 npm。若采用同组共用的开发目录，请先和搭档确认，避免覆盖对方的工作。

```sh
git clone -b lab2 https://github.com/jackiedu1184800934-dotcom/svg-editor-cli.git lab2-c
cd lab2-c
git switch -c team/svg-tests 237ddfa
npm ci
```

## 实际任务

在现有 `vscode-svg/outline.test.mjs` 里用 `node:test` 添加回归测试。**直接使用下面几段 SVG 字符串即可，不依赖编辑器进程或 DSH。**

```xml
<svg><!-- <!DOCTYPE svg> --><g id="flow"/></svg>
```

```xml
<svg><text><![CDATA[<!ENTITY demo>]]></text></svg>
```

```xml
<svg>
  <g id="n1" data-kind="box">
    <rect id="n1-rect" width="160" height="60"/>
    <text id="n1-label">开始</text>
  </g>
</svg>
```

- 前两份在旧版误返回空数组。修好后分别只显示 svg 下的 `g#flow`、`text`，不把注释或 CDATA 里的示例当节点。
- 第三份展示 SVG 编辑器保存的复合图形结构。大纲显示 `svg → g#n1 → rect#n1-rect、text#n1-label`。把换行改成 CRLF，加入多行中文注释，用 `source.slice(start, end)` 核对元素范围。
- 再传入真正的 DTD 声明和未闭合 XML，预期无符号。接着传入完整文件，验证恢复。合入 A 的修复后，在 [VS Code 开发宿主](../../vscode-svg/README.md)用原始样例确认文件标记、点击 `rect#start` 定位第三行。再临时插入含声明示例的注释，验证行号随原文移动。检查无 ID 元素、编辑时大纲清空与撤销恢复，记录结果，撤回样例修改。
- 把基线失败用例和原因交给 A。回归测试允许在旧版先失败，合入修复后应全通过，不能为了通过而删除断言。

## 测试、验收与汇总

先在旧版运行测试。若新断言复现了已知缺陷，记录失败原因并提交测试，合入修复后再运行同一命令。

```sh
npm run test:svg
git status --short
git add vscode-svg/outline.test.mjs
git diff --cached --stat
git commit -m "test(vscode): check SVG source ranges and recovery"
```

按[汇总步骤](submission.md)在自己的 `team/svg-tests` 上合入 [A](A.md) 的开发提交，运行大纲回归测试并完成 VS Code 实机验收。发现问题请 A 在原分支补改，复测通过后由你提交本组唯一一份 PR，附上验收结果并把链接贴回两人的 Issue。

**答辩准备**　用一个真实跳转展示源位置的价值。为什么无 ID 元素应保留原标签，为什么 box 在大纲里仍是 g？
