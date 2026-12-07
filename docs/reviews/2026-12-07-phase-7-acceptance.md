# XUI Phase 7 独立验收报告

- 验收对象：PR #23 `de82e290d0e46a55dde6e0c8a1c2bfdac24ebeea`，已合并为 `main@49f056e`
- 验收方式：独立工作区只读验收；重新安装依赖、重新构建、独立浏览器/计时/SSR/打包/主题探针；未采信开发方自测结论，未修改仓库、未合并 PR
- 环境：Linux 6.8 / Node 24.21.0 / pnpm 11.25.0 / Playwright 1.55 Chromium
- 依据：`docs/superpowers/plans/2026-09-16-phase-7-supporting-components.md`、`docs/superpowers/plans/2026-12-06-phase-7-supporting-components-implementation.md`、`docs/architecture.md` §22/§9.1/§62 Phase 7
- 结论：**通过（PASS）**。14 个支撑组件、Toast 非模态与 portal 作用域、单层 live region、focus-visible、Pagination/Breadcrumb、打包、RSC、326 张视觉证据与 Phase 1–6 回归均成立。

## 1. 门禁结果

| 命令 | 结果 |
| --- | --- |
| `pnpm install --frozen-lockfile` | exit 0 |
| `pnpm verify` | exit 0；72 files / 429 tests passed |
| `pnpm test:browser` | exit 0；217 passed / 297 skipped |
| 独立功能/边界探针 | 12 + 6 全通过 |
| 独立 Toast 探针 | 21 / 21 通过 |
| 独立主题计算样式 | 96 / 96 通过（6 scope × 3 密度） |
| 独立打包消费者 | 14 子路径 + 根导出、47 exports、CSS 可解析 |

## 2. 组件覆盖

| 组件 | 通过项 |
| --- | --- |
| Alert | Root/Title/Description/Action、tone；danger=`role="alert"`、其他 tone=`role="status"`；不是 AlertDialog |
| Toast | 队列、max、自动/手动关闭、非模态、不抢焦点、每 toast live region、container portal 主题作用域 |
| Progress | 原生 `<progress>`、determinate/indeterminate、native value/max |
| Spinner | `role="status"`、label、size、固定几何 |
| Skeleton | `aria-hidden`、text/circle/rect |
| EmptyState | Root/Title/Description/Actions |
| Badge | 5 个语义 tone、无 PnL/domain 色 |
| Avatar | 图片/initials 回退、size/shape |
| Card | Root/Header/Title/Description/Content/Footer；无布局 DSL |
| Kbd | 原生 `<kbd>` |
| Separator | 横向原生 `<hr>`、纵向 ARIA separator、decorative=presentation |
| DescriptionList | 原生 `dl/dt/dd` |
| Breadcrumb | nav/ol/li、Link `render` 组合、Page `aria-current="page"`、Separator aria-hidden |
| Pagination | 省略号、首尾禁用、指针/键盘、`aria-current`、pageCount=1 边界 |

## 3. Toast 语义与 portal 作用域

- container=document.body：portal wrapper 带正确的 `data-xui-theme` / `data-xui-density`；company 与页面 company 内嵌套 trading-light 两种 scope 下，toast 背景、边框、shadow 均与 token 计算值一致。
- container 指向主题内节点：captured scope 仍胜出（provider 在 trading-light、container 在 company 子树时 toast 使用 trading-light）。
- viewport 无 `aria-live`，仅 `role="region"` + label；每个 toast 自己 `role="status"`，danger 为 `role="alert"`；无 `aria-modal`、无 `role="dialog"`。
- 打开 toast 不移动焦点；关闭按钮可键盘聚焦；max=3 时保留最新 3 条，手动关闭与 auto-dismiss 正确。

## 4. Focus-visible 与视觉状态

- 键盘 Tab 独立复现：Pagination page link、Breadcrumb link、Toast close 均 `matches(':focus-visible') === true`，outline 为 `--xui-focus-ring` 2px；指针点击对照不匹配。
- 仓库 `keyboardFocus` 在目标获得焦点但不是 `:focus-visible` 时会抛错；Pagination/Breadcrumb/Toast close 在 capture 前另有显式断言。
- 326 张 evidence：Phase 7 覆盖 Alert tone、Toast open、Progress indeterminate、Pagination first/hover/focus-visible/active、Breadcrumb hover/focus-visible、Toast close focus-visible，以及 3 主题 × 3 密度、Tailwind 与 visual-theme。

## 5. 计算样式、RSC 与打包

- 96 项计算样式：vite trading-dark/light、visual-theme 三主题、company fixture × compact/default/comfortable；Alert surface+accent、Badge tone+高度、Card surface、Toast surface+border+live role、Pagination active/idle+高度，以及 Progress/Spinner/Skeleton/EmptyState/Avatar/Kbd/Separator/DescriptionList/Breadcrumb 的 token。
- next-rsc 生产构建 SSR 输出 `.xui-card`/`.xui-card-header`/`.xui-breadcrumb`/`.xui-breadcrumb-page`（CardHeader 从子路径导入），无 hydration 错误。
- tarball：14 个子路径与根导出可用，exports 47；公开 d.ts 无引擎包/引擎 props/Workspace/Dock/Floating/Popout/DataGrid，无 PnL/buy/sell/bull/bear 等 domain；CSS 无 domain token、无 `!important`。
- Phase 1–6 回归在 429 unit / 217 browser passed 内通过。

## 6. 证据

验收产物不随本 PR 提交，位于 `artifacts/xui-phase7/`：

- 门禁：`verify-de82.log`、`test-browser-de82.log`
- 功能/边界：`phase7-probe-de82.log`、`misc-probe-de82.log`
- Toast/focus/主题：`toast-probe-de82.log`、`focus-probe-de82.log`、`phase7-theme-de82.log`、`visual-states-de82.txt`
- RSC/打包：`rsc-probe-de82.log`、`artifact-consumer-de82.log`、`artifact-install-de82.log`
- 视觉 PNG：`workspace-de82e29/test-results/**/visual-evidence/*.png`（326 张）

## 7. 残留风险

无像素基线；Phase 8 建立并提交 Playwright 视觉基线，基线变更由测试侧复核。
