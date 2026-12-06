# XUI Phase 5 独立验收报告

- 验收对象：PR #19 `72fbc34c4ea19cf329ce3d780b89095e09093ae9`，已合并为 `main@8ccc550`
- 验收方式：独立工作区只读验收；重新安装依赖、重新构建、独立浏览器/SSR/打包/计时探针；未采信开发方自测结论，未修改仓库、未合并 PR
- 环境：Linux 6.8 / Node 24.21.0 / pnpm 11.25.0 / Playwright 1.55 Chromium
- 依据：`docs/superpowers/plans/2026-09-16-phase-5-overlay-and-navigation.md`、`docs/superpowers/plans/2026-12-06-phase-5-overlay-navigation-implementation.md`、`docs/architecture.md`（Floating/Modal/Dialog/AlertDialog/Drawer/Tabs/Accordion/Collapsible、NAV-001；ARCH-010/011/014/019）
- 结论：**通过（PASS）**。8 个组件、portal 主题作用域、嵌套 Escape 栈、NAV-001、RSC、公开面与四 fixture 均成立；M2 矩阵 96/96 通过。

## 1. 门禁结果

| 命令 | 结果 |
| --- | --- |
| `pnpm install --frozen-lockfile` | exit 0 |
| `pnpm verify` | exit 0；62 files / 365 tests passed |
| `pnpm test:browser` | exit 0；164 passed / 198 skipped |
| `overlay-theme.spec.ts`（本地单跑） | 2 passed / 6 skipped |
| 独立 M2 矩阵 | 96 / 96 通过 |
| 独立打包消费者 | 8 个 Phase 5 子路径、29 exports、CSS 可用 |

## 2. 组件覆盖

| 组件 | 通过项 |
| --- | --- |
| Tooltip | portal 主题/密度继承、非交互告警在 dev 触发、生产静默 |
| DropdownMenu | 根/子菜单 Escape、typeahead、Checkbox/Radio item、两层嵌套逐层关闭、失活后 Escape |
| ContextMenu | 指针位置打开、子菜单 Escape 矩阵、根菜单保留、焦点恢复 |
| AlertDialog | 外点不关闭、Escape 关闭、焦点与滚动锁恢复 |
| Drawer | 四边方向、尺寸/边框、portal 主题作用域 |
| Tabs | NAV-001 无隐式首项、字符串 value、Home/End 跳过禁用、非激活面板状态保留 |
| Accordion | single/multiple、`string[]` 值、multiple 保持多项展开 |
| Collapsible | `aria-expanded` 切换、portal/inline token |

## 3. M2 矩阵（96/96）

DropdownMenu 与 ContextMenu 分别覆盖：

- 打开方式：纯键盘（End→ArrowRight）与纯悬停（hover SubTrigger）；
- 层级：单层（More→Export）与两层（More→Export→Nested→Inner）；
- 延迟：子菜单可见后 0/16/32/64/100/150ms 按 Escape，每个组合 2 次。

所有组合均满足：目标子菜单关闭、根菜单保持打开、焦点回到对应 SubTrigger（单层回 More，两层回 Nested）。ArrowLeft 关闭子菜单后按 Escape，根菜单关闭、焦点回根 Trigger；0ms 与 300ms 两种节奏一致。逐层三次 Escape 每次只关一层，无双重关闭或焦点错位，无 page error。

## 4. M2 判定方法更正

首轮把“子菜单可见后 ≤64ms 按 Escape”判为吞事件，依据是 400ms 后的最终状态。逐帧复核发现：Escape 实际立即关闭了子菜单，但探针在 hover 后立刻用 ArrowRight 打开，Radix 由悬停预约的开门计时器约 150ms 后又把子菜单打开，导致 400ms 时观察到“仍打开”。

- 同一动作在上一 head `fdbdb37` 的构建上复现：纯键盘 0ms 立即关闭并保持关闭；hover+ArrowRight 立即关闭、约 150ms 后重开。说明重开是既有行为，不是本次修复引入，也不是 Escape 被吞。
- 纯悬停（等子菜单自然出现后再按 Escape）与纯键盘均不复现重开；混合输入（悬停后在计时器触发前用键盘打开）仍会出现约 150ms 的重开，已记录为后续项，不阻塞本阶段。

## 5. 其它通过项

- portal 主题作用域：Tooltip/DropdownMenu/ContextMenu/AlertDialog/Drawer 在 company 与嵌套 trading-light 下 theme/density、bg/border/radius/shadow 与 scope token 全部一致，10/10。
- 嵌套 Escape 栈：创建 A→B、打开 B→A 时 Escape 只关 A；三层 Dialog→Drawer→AlertDialog 逐层关闭与焦点恢复 3/3。
- 生产/开发诊断：自建 Vite 工程 dev 触发 Tabs 重复值与 Tooltip 非交互告警，`vite build` + `vite preview` 生产模式控制台无 `[xui]` 输出。
- RSC：next-rsc 生产构建 SSR 输出 AlertDialog trigger、`role="tablist"`、`role="tabpanel"`，无 hydration 错误；仍含 `data-radix-collection-item`（已记 Phase 8）。
- 夹具契约：company-theme 仅导入 tokens、`@xui/react/styles.css` 与 `company-theme.css`，无 trading 主题引用；架构测试与全 `src` 扫描通过。
- 公开面：8 个 Phase 5 子路径可导入，exports 29，tarball 安装成功；公开 d.ts 无引擎同名 props。
- 视觉：138 张 visual-evidence，覆盖 3 主题 × 3 密度。像素基线仍缺失（`tests/visual` 为空），列 Phase 8 缺口。

## 6. 证据

验收产物不随本 PR 提交，位于 `artifacts/xui-phase5/`：

- 门禁：`verify-72.log`、`test-browser-72.log`、`overlay-theme-72.log`
- M2：`m2-final-matrix-72.log`、`m2-close-timing-72.log`、`m2-hybrid-72.log`、`m2-old-compare.log`
- 主题/栈/功能：`portal-scope-72.log`、`m1-independent-72.log`、`phase5-functional2-72.log`、`nested-harness-72.log`、`inline-nav-72.log`
- 告警/夹具/公开面/SSR：`b2-dev-72.log`、`b2-prod-72.log`、`fixture-contract-72.log`、`artifact-consumer-72.log`、`rsc-page-72.html`
- 视觉：`workspace-72fbc34/test-results/**/visual-evidence/*.png`（138 张）
