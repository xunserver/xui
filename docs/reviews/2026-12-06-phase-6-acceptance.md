# XUI Phase 6 独立验收报告

- 验收对象：PR #21 `32ac7cde0ae2a983bfd2209023435f859031f09a`，已合并为 `main@bfbfb04`
- 验收方式：独立工作区只读验收；重新安装依赖、重新构建、独立浏览器/计时/SSR/打包/React 版本探针；未采信开发方自测结论，未修改仓库、未合并 PR
- 环境：Linux 6.8 / Node 24.21.0 / pnpm 11.25.0 / Playwright 1.55 Chromium
- 依据：`docs/superpowers/plans/2026-09-16-phase-6-desktop-foundation.md`、`docs/superpowers/plans/2026-12-06-phase-6-desktop-foundation-implementation.md`、`docs/architecture.md`（§24、§29–35、§53；ARCH-004/010/012/016/017）、`docs/adr/LAYOUT-001-resizable-engine.md`
- 结论：**通过（PASS）**。四个组件、桌面壳、约束/折叠/嵌套、键盘 commit、Tailwind 密度、主题计算样式、状态截图、RSC、打包与 React 19.0/19.1 均成立；两条非阻塞观察见第 7 节。

## 1. 门禁结果

| 命令 | 结果 |
| --- | --- |
| `pnpm install --frozen-lockfile` | exit 0 |
| `pnpm verify` | exit 0；67 files / 391 tests passed |
| `pnpm test:browser` | exit 0；192 passed |
| 独立行为/约束/桌面壳/fixture 探针 | 20 + 7 + 5 + 4 全通过 |
| 独立主题计算样式 | 96 / 96 通过（6 scope × 3 密度） |
| 独立 React 19.0.0 / 19.1.0 消费工程 | 2 / 2 通过 |
| 独立打包消费者 | 4 子路径、33 exports、CSS 完整 |

## 2. 组件覆盖

| 组件 | 通过项 |
| --- | --- |
| Toolbar | `aria-label`、roving focus（跳过 disabled、到 Link）、vertical 方向、disabled/loading 阻止激活、组合 Button |
| Panel | Root/Header/Body 表面、header raised 背景、Body 不创建滚动容器 |
| Resizable | 指针/键盘 min/max clamp（120px/50%）、allowCollapse 折叠与展开、嵌套内外 handle 独立、initialLayout 55/45、disabled 不动、change/commit 语义 |
| Table | 原生 `table > thead > tbody > tr > th/td`、无 wrapper、无滚动、caption/footer、Tailwind 下 compact/default/comfortable header 24/28/32px |

## 3. 桌面壳与性能

- vite-react `DesktopShellProbe` 组合 Toolbar + 两层 Resizable + Panel + Tabs + Table；每个 `[data-scroll-owner]` 恰好一个滚动容器，Panel.Body/Table `overflow: visible`。
- 40 步指针拖拽：应用子树 render count 保持 1；重子 `ResizeObserver` 宽度随拖拽更新（946→826）；几何在拖动过程中连续变化。
- 拖拽期间 `onLayoutChange` 20 次，释放后 `onLayoutCommit` +1 且 `isUserInteraction: true`，commit payload 与最终布局一致。

## 4. Tailwind 密度与主题计算样式

- vite-react（Tailwind）Table header compact/default/comfortable = 24/28/32px，`scrollHeight === clientHeight` 无裁切，底边框 1px；trading-dark 与 trading-light 一致。
- 96 项计算样式断言覆盖：vite trading-dark、vite 嵌套 trading-light、visual-theme 三主题、company fixture；Toolbar surface/border/高度、Panel surface/border/header、Table header、Resizable handle border/hover/focus 与 token 全部一致。

## 5. 视觉状态矩阵

200 张 evidence PNG，Phase 6 覆盖：

- Toolbar：default、hover、focus-visible、active、disabled、loading、vertical
- Table：default、行 hover
- Panel：default
- Resizable：default、hover、focus-visible、active 拖拽、nested、disabled
- 3 主题 × 3 密度矩阵 + 四 fixture 覆盖；vite-react 已有 Phase 6 default 截图
- focus-visible 真实性：键盘 Tab 聚焦后 `matches(':focus-visible') === true`，outline/背景等于 `--xui-focus-ring`；指针点击对照不匹配，截图未在 capture 前失焦

## 6. RSC、打包与兼容性

- next-rsc 生产构建 SSR 输出 `.xui-panel`、`.xui-table`、表头与 `TableRow` 单独导入；无 hydration 错误。
- 打包：`@xui/react/{toolbar,panel,resizable,table}` 均可导入，exports 33；CSS 含四组类且无引擎 metadata selector / `!important`；公开 d.ts 无引擎包、引擎 props、Workspace/Dock/Floating/Popout/DataGrid；`react-resizable-panels` 不是 peer。
- React 19.0.0 / 19.1.0 消费工程：Resizable 指针/键盘、change/commit 正常，无 console/page error，peer `^19.0.0` 安装无告警；引擎的 `Activity` 仅 feature detection，未触发 hidden-tab 分支。
- 显式尺寸校验：dev 下 numeric 与非法百分比报 `[xui]` 错误并忽略，生产构建静默。

## 7. 非阻塞观察

- **disabled cursor 文档未同步**：实现与 CSS 已统一为 `cursor: not-allowed`，但实现计划文档 `docs/superpowers/plans/2026-12-06-phase-6-desktop-foundation-implementation.md` 第 681 行与 R-B4 仍写 `cursor: default`，建议顺手更新。
- **重复截图**：200 张中有 4 张 vite-react Phase 6 default 在两个测试里各抓一次（文件名相同、test 目录不同），有效唯一图 196；不影响状态覆盖，可去重。

## 8. 证据

验收产物不随本 PR 提交，位于 `artifacts/xui-phase6/`：

- 门禁：`verify-32ac7cd.log`、`test-browser-32ac7cd.log`
- 行为/约束/壳/fixture：`phase6-probe-32.log`、`phase6-constraints-32.log`、`phase6-shell-perf-32.log`、`phase6-fixtures-32.log`
- 主题/视觉：`phase6-theme-32.log`、`visual-states-32.txt`、`focus-visible-32.log`
- 兼容/SSR/打包/尺寸：`react-version-32.log`、`rsc-hydration-32.log`、`artifact-consumer-32.log`、`artifact-dts-32.log`、`size-warning-32.log`
- 视觉 PNG：`workspace-32ac7cd/test-results/**/visual-evidence/*.png`（200 张）

## 9. 残留风险

无像素基线（`tests/visual` 未建立），按计划由 Phase 8 建立并提交；Phase 6 以证据截图 + 计算样式断言 + 书面结论验收。
