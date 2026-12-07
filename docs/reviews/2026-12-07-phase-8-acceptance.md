# XUI Phase 8 独立验收报告

- 验收对象：PR #25 `cb126d2115bfb5f3586003135fd1b54dc5600fcb`，已合并为 `main@3703688`
- 验收方式：独立工作区只读验收；重新安装、构建、独立浏览器/对比度/axe/SSR/打包探针；未采信开发方自测结论，未修改仓库、未合并 PR
- 环境：Linux 6.8 / Node 24.21.0 / pnpm 11.25.0 / Playwright 1.55 Chromium
- 依据：`docs/superpowers/plans/2026-09-16-phase-8-hardening.md`、`docs/architecture.md`、Phase 1–7 验收报告
- 结论：**通过（PASS）**；**视觉基线批准**。334 张组件级基线、灵敏度、对比度、axe、RSC、打包与 Phase 1–7 回归均成立；一条 Phase 5 偶发用例列入观察。

## 1. 门禁结果

| 命令 | 结果 |
| --- | --- |
| `pnpm install --frozen-lockfile` | exit 0 |
| `pnpm verify` | exit 0；73 files / 435 tests passed |
| `pnpm test:visual` | exit 0；18 passed（334 张基线） |
| `pnpm test:browser` | 245 passed（第二次完整跑；第一次 244 passed + 1 个 Phase 5 偶发，见第 8 节） |
| 独立 axe 9 次 | 0 违规；页面非空，含 Dialog/Toast 打开态 |
| 独立对比度 | 三主题 Toolbar/Pagination hover/active/focus-visible ≥4.5，disabled ≥3 |

## 2. 视觉基线（批准）

- 334 张，全部组件级裁剪；fixture 项目 hash 全唯一。
- 同 project/component/theme/density 下不同 state 的 hash 全部不同；跨密度重复仅 12 组 closed overlay（closed 状态无密度相关表面），属密度 N/A；Toast 已标密度 N/A、只拍 compact，并在 README 写明。
- focus-visible 6 张（toolbar、input、pagination、breadcrumb、toast close、resizable）焦点环均可见；toolbar 使用带 padding 的整条截图。
- 抽查 20+ 张：badge/button/input/checkbox/select/toast/table/tabs/alert-dialog/drawer/toolbar/resizable/pagination/progress/tooltip 均目标可见、命名与内容一致；tooltip 不再是空图，progress indeterminate 有可见 bar。

## 3. 灵敏度（threshold 0.05）

| 改动 | 结果 |
| --- | --- |
| Pagination active 色改一档 | 392 px（0.01）→ 失败 |
| Badge neutral 纯红 | 830 px（0.03）→ 失败 |
| Button primary 纯红 | 2573 px（0.83）→ 失败 |
| Card content padding +1px | 169→170px、4791 px（0.03）→ 失败 |
| Tooltip 位移 1px | 54 px（0.02）→ 失败 |

## 4. 对比度（独立计算）

- Toolbar hover/active/focus-visible：dark 15.88 / 11.44 / 15.88，light 19.22 / 17.08 / 19.22，company 14.47 / 12.84 / 14.47。
- Pagination hover/active/focus-visible：dark 11.44 / 11.44 / 5.17，light 17.08 / 17.08 / 6.70，company 12.84 / 12.84 / 5.47。
- Disabled：toolbar 5.54 / 4.25 / 3.55，pagination 5.08 / 5.98 / 5.38，均 ≥3。

## 5. axe 与显式 a11y

- 9 次 axe 扫描（4 fixture gallery + 3 visual 主题 + Dialog open + Toast open）0 违规；等待条件为 probe/section，页面 sections/buttons 计数非空。
- `phase-8-a11y.spec.ts` 9/9：Dialog、AlertDialog、DropdownMenu、ContextMenu、Select、Combobox、Tabs、Resizable 与 controlled Dialog 单次 close。

## 6. RSC、打包与回归

- next-rsc SSR 含 Dialog/Toast 触发器，portal 标记不预渲染；水合后打开/关闭正常，无 hydration 错误；引擎属性仅 `data-radix-collection-item`。
- tarball 的 tsc、SSR `renderToStaticMarkup`、CSS 解析在 verify 的 packed-install 中通过。
- Phase 1–7 回归在 435 unit / 245 browser passed 内通过；Badge 前景色、Toast N/A 文档、company 副本一致性、guardedClose 均已落实。

## 7. 变更与文档

- Pagination active 改为 muted + inset strong ring，文字对比度达 AA；Toolbar active 改为非位移背景/边框并整条截图；Progress indeterminate 增加 WebKit/Firefox 确定性 bar；Toast 密度标 N/A；changeset 为 patch。

## 8. 观察：一次 Phase 5 偶发

- 第一次完整 `test:browser` 出现 1 次 `DropdownMenu Escape closes a submenu that just appeared` 的焦点恢复失败（More inactive）。该用例是 hover + ArrowRight + 立即 Escape 的混合输入，README 已声明该路径在 hover delay 内不支持。
- 单独 repeat-each=10 全过；vite-react 项目 127 passed；第二次完整跑 245 passed。已交开发方在 COMP-001 改为纯键盘用例；不计入本次阻塞。

## 9. 证据

验收产物不随本 PR 提交，位于 `artifacts/xui-phase8/`：

- 门禁：`verify-cb.log`、`test-visual-cb.log`、`test-browser-cb.log`、`test-browser-cb2.log`
- 基线/灵敏度：`baseline-audit-cb.log`、`sens2-pagination.log`、`sens2-badge-red.log`、`sens2-button-red.log`、`sens2-card-padding.log`、`sens2-tooltip.log`
- 对比度/axe/RSC：`contrast-cb.log`、`axe9-cb.log`、`rsc-cb.log`
- 基线 PNG：`workspace-cb126d2/tests/visual/__screenshots__/`（334 张）

## 10. 残留风险

基线变更需继续按 PR 列明并由测试侧复核；COMP-001 重建部分基线后需重新抽样复核。
