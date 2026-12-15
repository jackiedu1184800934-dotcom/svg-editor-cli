# A · VS Code · 大纲解析

**[A 已认领 · 查看任务](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/issues/1)**　·　搭档 [C · 大纲测试与定位](C.md)　·　[全部岗位](README.md)

在 `vscode-svg/src/Outline.ts` 调整声明识别，避免注释和 CDATA 中的示例文字让正常 SVG 大纲消失。

**负责文件**　[vscode-svg/src/Outline.ts](../../vscode-svg/src/Outline.ts)

## 从共同版本开始

在空目录中执行，需安装 Git、Node.js 22.12+ 或 24 和 npm。若采用同组共用的开发目录，请先和搭档确认，避免覆盖对方的工作。

```sh
git clone -b lab2 https://github.com/jackiedu1184800934-dotcom/svg-editor-cli.git lab2-a
cd lab2-a
git switch -c team/svg-outline 237ddfa
npm ci
```

## 实际任务

**已在基线复现。** 把下面两段合法 XML 分别传给 `new Outline().parse(...)`，都返回空数组。原实现对整段原文搜索关键字，把注释和 CDATA 里的示例文字也当成了声明。

```xml
<svg><!-- <!DOCTYPE svg> --><g id="flow"/></svg>
```

```xml
<svg><text><![CDATA[<!ENTITY demo>]]></text></svg>
```

1. 用上面两例定位问题，调整 Outline 的判断。首例应只显示 `svg → g#flow`，次例应为 `svg → text`。
2. 保持真实 DTD 和自定义实体声明不受支持。输入 `<!DOCTYPE svg><svg/>` 或残缺 XML 仍返回空数组。随后输入合法 XML 应立即恢复。
3. 保留原文偏移。C 会用多行注释、中文和 CRLF 的例子断言 `source.slice(g.start, g.end)` 等于原始元素。只在识别声明时跳过无关内容。
4. C 负责在 VS Code 开发宿主验收文件标记、大纲层级、点击跳转和错误恢复。你根据 C 的复现步骤修复问题。

## 自测与交接

```sh
npm run test:svg
git status --short
git add vscode-svg/src/Outline.ts
git diff --cached --stat
git commit -m "fix(vscode): preserve outline for XML examples in comments and CDATA"
```

按[交接步骤第 1 步](submission.md)推送 `team/svg-outline`，把分支地址、提交号、自测结果和设计取舍发给 [C](C.md)。C 负责验收、汇总和提交 PR。若有问题，请在原分支修复并把新提交号发给 C。

**答辩准备**　现场展示改动前后的层级。解释为什么图形编辑器可以补 ID，而大纲需要忠实保留原文和位置。再指出 SvgSymbols 如何把解析结果适配到 VS Code。
