# P5 评审问题修复记录（产品提交 `9199af8e`）

本文件记录 2026-12-16 三类评审（需求验收、UI/交付、代码/回归）提出的 24 个问题单在 `feat/p5-site` 上的处理结果。产品版本冻结于 **`9199af8e04c067e342cc641d86d85bba49ab1085`**（`feat/p5-site`，含评审修复与测试收口；主体修复提交 `7c75a3c2`..`304a9b72`，`79b0dc95` 更新 R01 对 AI 折叠指南的测试断言，`daba84d2`/`9199af8e` 保留 live-demo 无脚本回退并在首绘前隐藏）；此前 F06 的冻结提交为 `3b878ba7`，基线为 `906f41f7`。PR：https://github.com/xunserver/xui/pull/165（未合并、未发布 npm）。

## 1. 逐单结果

| Issue | 结论 | 修复提交 | 改动摘要 | 回归验证与证据 |
| --- | --- | --- | --- | --- |
| #166 | 已修 | `7c75a3c2` | 新增站点偏好内存回退；`ThemeToggle`/`DensityToggle`/`P3WorkbenchShowcase` 读写经过统一 helper，写失败不再被 `x-docs-preferences` 回读旧值覆盖 | `docs-p5-review-fixes.spec.ts` 存储写入失败测试通过；`/var/tmp/xui-p5-fix-7c75a3c2/` |
| #167 | 已修 | `c68ee645` | `App` 将 `search`/`hash` 传入 `DocsShell` → `LanguageToggle`，效果依赖位置变化；同页锚点与 SPA 同路由跳转保留 query/hash | 同页 `#api` 与 `?x=1#api` 回归通过；`/var/tmp/xui-p5-fix-c68ee645/` |
| #168 | 已修 | `781a2af1` | `DensityToggle` 输出静态 `data-x-density-*` 标签属性，`index.html` 底部脚本按 `html[data-x-density]` 同步文本/`aria-label`/`title` | 阻断 `/assets/*.js` 下 zh compact/en comfortable 回归通过；`/var/tmp/xui-p5-fix-781a2af1/` |
| #169 | 已修 | `9bb6618e` | `parseLocation` 不再二次剥离 base，新增 `siteRouteHref` 始终拼接 base；`/xui/xui/unknown/` 切语言保留原路径段并可反向恢复 | `tests/site/p5-review-fixes.spec.ts` 通过；`/var/tmp/xui-p5-fix-9bb6618e/` |
| #170 | 不修，转 P6 | — | 公开组件 Tooltip 焦点/滚动生命周期问题，基线已有，P5 不改公开包 | 沿用评审证据；issue 评论已写明依据 |
| #171 | 不修，转 P6 | — | 公开组件 Select 同帧键盘事件时序问题，基线已有 | 沿用评审证据；issue 评论已写明依据 |
| #172 | 已修 | `c156de4c` | 终端示例 `OrderEntry` form 移除不允许的 `role="region"`，保留原生 form 地标与 `aria-label="Order ticket"` | `trading-terminal-axe.spec.ts`（独立 + iframe `aria-allowed-role`）6 passed；`/var/tmp/xui-p5-fix-c156de4c/` |
| #173 | 不修 | — | 站点外壳与同源终端 iframe 各自文档地标正常，axe 跨 iframe 同名误报；基线已有，按裁定交协调人关单 | issue 评论已写明依据与证据 |
| #174 | 已修 | `16071b3c` | 展厅 Accordion/Breadcrumb/Pagination/场景区地标使用唯一名称（含 `p3-nav-scene-title`） | design-system zh/en `landmark-unique` 为 0；`docs-p5-review-fixes.spec.ts` 通过；`/var/tmp/xui-p5-fix-16071b3c/` |
| #175 | 已修 | `c3eccdac`、`4ae7679c` | Breadcrumb/Pagination 示例与文档面包屑使用唯一名称 | zh/en Breadcrumb、Pagination 全规则 axe 通过；`/var/tmp/xui-p5-fix-c3eccdac/`、`/var/tmp/xui-p5-fix-4ae7679c/` |
| #176 | 已修 | `94d74caf` | 自带 `Toast.Provider` 的 queue/container 跳过节外层 provider/viewport，内层 label 本地化唯一 | Toast 每例 1 个 viewport、4 个唯一标签、全规则 axe 通过；`/var/tmp/xui-p5-fix-94d74caf/` |
| #177 | 已修 | `b478b941` | Skeleton card/list 根节点加 `role="status"`，保留 `aria-busy`/本地化 `aria-label` | zh/en 全规则 axe 通过；`/var/tmp/xui-p5-fix-b478b941/` |
| #178 | 已修 | `37840e05`、`c4af2a10` | 站点自定义 `data-*` 统一改 `data-x-*`（含 F03 `data-x-layout`/`data-x-mobile-open`），冲突项另取名；同步 CSS/测试/任务书 F03 | 新属性回归 + F03/ B02/B03 既有测试通过；无视觉变化 |
| #179 | 已优化 | `51373caf`（后续 `601367ba`、`304a9b72` 类型/全局名修正，`79b0dc95` R01 测试收口，`daba84d2`/`9199af8e` live-demo 无脚本回退与首绘修复） | 去除主 JS 重复/未用 eager 加载（主 JS 2.74MB→2.23MB）；按路由拆 CSS（145KB base + 20–70KB 页面样式）；live-demo `<noscript>`/状态宽度修 CLS（0.026→0.0000367） | 同脚本同条件冷暖各 5 轮；传输体积全部低于基线；剩余 >10% 项原因与逐项数据见 `PERFORMANCE.md` 与 `/var/tmp/xui-p5-fix-9199af8e/` |
| #180 | 已修 | `d5de46dc` | AI 指南生成全文默认折叠，展开后进入正常文档流；移除 608px 内滚动与代码块竖向限高 | 回归测试 zh/en 1440/390 无嵌套滚动、PageDown 滚页面通过；`docs-p5-r04` 8 passed；`/var/tmp/xui-p5-fix-d5de46dc/` |
| #181 | 查明并补对照测试，建议转 P6 | `c20ebc19` | 差异源于公开组件 `.x-input` 未自包含 `box-sizing:border-box`、`.x-dialog-content` 未自包含 `line-height`；站点无专属外观覆盖；未改公开包 | `phase-8-consumer-parity.spec.ts --project=no-tailwind` 1 passed；issue 评论给出最小复现与 P6 结论 |
| #182 | 已修 | `4ee729f7` | Dialog scroll 事件 8→24、Drawer sides 参数 12→24；保留头部/底部固定与示例行为 | 1440×900 与 390×844 两视口四方向可滚动回归通过；`/var/tmp/xui-p5-fix-4ee729f7/` |
| #183 | 不修，转 P6 | — | 公开组件 Select 同帧键盘竞态，基线已有 | 沿用评审证据；issue 评论已写明依据 |
| #184 | 已修 | `d5de46dc` | 同 #180；G05 嵌套滚动问题消除，全文静态 SSR、无 JS 展开可用，原始 Markdown/llms 链接保留 | `docs-p5-r04.spec.ts` 8 passed + 新回归通过 |
| #185 | 已修 | `c3eccdac` | 文档面包屑 `pageBreadcrumbLabel` 与示例面包屑名称分离 | Breadcrumb zh/en 全规则 axe 通过 |
| #186 | 已修 | `7c99ceb2` | Resizable 示例与 P3Desktop/P3Workbench 面板 ID 唯一并同步 `initialLayout` | ID 唯一 + `aria-controls` 本地化回归通过；既有 P3 layout/navigation 32 passed |
| #187 | 已修 | `94d74caf` | 同 #176 | 同 #176 |
| #188 | 已修 | `b478b941` | 同 #177 | 同 #177 |
| #189 | 已修 | `4ae7679c` | 同 #175 Pagination 部分 | 同 #175 |

## 2. 修复后构建与验证

- 产品修复冻结提交：`9199af8e04c067e342cc641d86d85bba49ab1085`（`feat/p5-site`）；修复前 F06 产品冻结：`3b878ba76f46a02558e7db1f101c4f7a8934b519`；基线：`906f41f7`。
- 代码改动范围：站点应用层 `apps/docs/src/**`、`apps/docs/index.html`、`apps/docs/vite.config.ts`、站点构建/组装脚本 `scripts/docs/prerender.mjs`、`scripts/site/assemble.mjs`、终端示例应用层 `examples/trading-terminal/src/domain/OrderEntry.tsx`、任务书 `docs/design/P5-ARCHITECTURE-TASKS.md`、测试 `tests/browser/**`、`tests/site/**`。未修改 `packages/xui` 公开组件/公开类型/DataGrid 引擎/公开 CSS；未删除组件、示例、Props、旧路由/锚点、英文版或测试；未放宽阈值/跳过测试。
- 提交范围：`3b878ba7..9199af8e` 共 24 个提交，其中 `632cc8de` 为 F06 证据索引文档提交，`7c75a3c2..9199af8e` 共 23 个评审修复产品/测试提交；`85d438e7` 为之后仅改 `docs/release/p5/` 的证据索引提交。
- §8 复跑结果与日志：2026-12-16 在 `85d438e7`（产品树同 `9199af8e`）上按 §8 依次重跑全部 11 条命令，全部 exit 0（`test:browser` 872 passed / 988 skipped，`test:docs` 202 passed，`verify` 988 passed，`test:visual` 19 passed / 16 skipped，`verify:release` 12 passed，`site:check` 42 passed），无新增产品修复提交；逐条原样结果与日志路径见 `README.md` 的「评审修复后 §8 复跑」章节（`/var/tmp/xui-p5-final-9199af8e/logs/`）。
- 新回归测试文件：
  - `tests/browser/docs-p5-review-fixes.spec.ts`（#166/#167/#168/#174/#176/#177/#178/#180/#182/#184–#189 等 UI/样式/无障碍/数据属性回归）
  - `tests/browser/phase-8-consumer-parity.spec.ts`（#181 消费者对照）
  - `tests/browser/trading-terminal-axe.spec.ts`（#172 独立/嵌入终端 `aria-allowed-role`）
  - `tests/site/p5-review-fixes.spec.ts`（#169 组装站双前缀未知路径）

## 3. 证据与旧冻结 `3b878ba7` 适用性

- 本轮修复实图与状态记录按提交归档于 `/var/tmp/xui-p5-fix-<提交号>/`（见逐单表）；性能对照归档于 `/var/tmp/xui-p5-fix-9199af8e/performance/`（`summary.json/md`、5 轮 `raw/*.json`、`comparison.json/md`、脚本与日志）。
- F06 冻结记录（证据根 `/var/tmp/xui-p5-f06-evidence-3b878ba7/` 与旧 `README.md`、`ACCEPTANCE.md`、`ACCESSIBILITY-STATIC.md`、`SCREENSHOTS.md`、`PERFORMANCE.md` 的 `3b878ba7` 数据）保留为历史基线；未重新采集的全量截图矩阵/静态扫描证据仍来自 `3b878ba7`，其适用边界如下：
  - 路由/锚点/49 组件/134 示例/30 tokens 清单与旧矩阵一致，路由与锚点未删改（`ROUTES-ANCHORS.md` 补充新资产清单）；
  - 受本轮视觉影响的页面（AI 指南默认折叠、Dialog/Drawer 示例更高、live-demo 状态占位宽度、主题/密度静态标签）已附每单新版实图；其余页面仅语义/数据属性/构建拆分变更，不改变外观，旧矩阵可继续作为回归参照；
  - axe 修复项已由新回归与 `docs-p5-review-fixes.spec.ts` 全规则扫描直接验证；未修改的既有违规 #170/#171/#173/#183 与转 P6 的 #181 仍在 issue 中记录；
  - 性能数据已在本轮重新采集（冷/暖各 5 轮），旧 `3b878ba7` 性能表仅作历史对比基线。
