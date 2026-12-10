# 窄屏示例裁切

在 320 × 844 的 Orca 视口对照 PR #54 的修复前版本 `58d0e8c` 和本次修复。

| 英文示例 | 修复前 | 修复后 |
| --- | --- | --- |
| Calendar 基本示例，深色 | [前](before-calendar-dark.png) | [后](after-calendar-dark.png) |
| Toolbar 状态示例，浅色 | [前](before-toolbar-light.png) | [后](after-toolbar-light.png) |

小屏缩减示例区和日历的水平留白，并允许水平工具栏换行。Playwright 的八个组合覆盖中英文、亮暗主题及 320/390 px。验证日历七列与卡片边界、指针和 Enter 切换月份、Toolbar 用 End 到达末端链接并显示完整焦点环、Enter 和指针可以激活链接，以及页面无横向溢出。

复验用例可用 `pnpm exec playwright test --project=docs tests/browser/docs.spec.ts -g 'Calendar and Toolbar fit'` 运行。先执行 `pnpm docs:build`。
