# Lab2 · 三个双人组认领页

**A 已认领，其他五岗请先看对应 Issue 的评论。** 每人选一岗。开发同学实现、自测、根据反馈修复。测试同学验收、汇总两人的提交，向原仓库 `lab2` 提交一份合并请求（PR）。

| 双人组 | 开发岗 | 测试验收岗 | 谁负责汇总和提 PR |
|---|---|---|---|
| VS Code | [A · 大纲解析](A.md)（[已认领](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/issues/1)） | [C · 大纲测试与实机定位](C.md)（[认领 C](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/issues/2)） | C 接收 A 的代码 |
| SVG 编辑器 | [B · 插件注册与回滚](B.md)（[认领 B](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/issues/3)） | [F · 架构复核与回归测试](F.md)（[认领 F](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/issues/6)） | F 接收 B 的代码 |
| DSH | [E · 截图检查](E.md)（[认领 E](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/issues/4)） | [D · 缺件测试与演示](D.md)（[认领 D](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/issues/5)） | D 接收 E 的代码 |

## 怎么参与

1. 点岗位名称读任务书。A 已指派给仓库负责人。其余岗位点“认领”查看评论，无人认领时按自己的岗位留言，例如 `我认领 C`。以本组第一条未撤回的认领留言为准。Issue 保持 Open 直到工作完成，公开留言不写姓名、学号。
2. 开发岗将分支地址、提交号和自测结果交给搭档。测试岗先在旧版上验证用例，再合入开发提交并复测。发现问题时，把操作、预期和实际结果发回开发岗。
3. 验收通过后，测试岗提交本组 PR，附实测证据和一项设计取舍，并把链接贴回两人的 Issue。开发岗无需合并搭档的代码或另开 PR。

[共同开发起点 237ddfa](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/tree/237ddfa6a495725fc69cf5c36c9aaadf8d96aaa3) · [交回代码步骤](submission.md) · [查看本组的合并请求](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/pulls) · [设计与架构报告](../README.md)

## 选岗时看什么

- **想从可视化效果入手**，看 VS Code 组。A 调整解析逻辑，C 在现有测试文件里添加 SVG 样例并演示跳转。
- **想接触文件检查和智能体工具**，看 DSH 组。E 实现检查，D 用临时文件构造正反例并验证。
- **想深入讲架构与事务**，看 SVG 组。B 处理加载与回滚，F 负责跨命令验证与设计分析。

## 三部分的关系

- **VS Code** 是现成的编辑器。扩展给 SVG 文件加方括号，并把元素层级转换成能点击定位的大纲。
- **SVG 编辑器** 是我们重构的命令行程序，重点解释四个扩展点怎样减少新增插件时对内核的修改。它保存的 SVG 文件可以拿给 VS Code 组当示例。
- **DeepSeek Harness（DSH）** 是智能体运行平台。我们写的 `lab_check` 工具只读核对项目的交付材料。它不会调用另外两套程序，也不会判断作业分数。

三组共用仓库、依赖和测试入口，各自演示。VS Code 组和 DSH 组不用等对方实现新功能，仓库里已有可用的 SVG、截图和日志。答辩时 SVG 组重点讲架构，另外两组分别说明如何在宿主里扩展功能。

## 最后交什么

三份 PR 分别由 C、F、D 跟进至检查通过。有合并权限的成员审核后逐份合入 `lab2`。三位测试同学在同一个最终提交上各复验自己的部分，组内确认后由有权限的成员核对发布标签 `p2`。

全组按课程通知交一份含组号、成员和三个代码地址的 README，提前备好设计分析、实机证据和智能体协作记录。每对准备一个可演示的例子，个人贡献按实际记录填写。
