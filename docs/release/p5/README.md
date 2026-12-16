# XUI 2.0 P5 冻结版本证据索引（评审修复冻结 9199af8e）

本目录记录 P5 最终验收证据与复验入口。**当前产品版本冻结于 `9199af8e04c067e342cc641d86d85bba49ab1085`（2026-12-16 评审修复后冻结）**；上一 F06 产品冻结为 `3b878ba76f46a02558e7db1f101c4f7a8934b519`，其证据保留为历史/未重采基准。24 个评审问题单的逐单修复、测试、截图与适用性说明见 [REVIEW-FIXES.md](REVIEW-FIXES.md)。

> **评审修复摘要（当前冻结 `9199af8e`）**：修复/优化 `#166–#169`、`#172`、`#174–#180`、`#182`、`#184–#189` 共 19 个问题单；`#170/#171/#183` 公开组件问题转 P6（无 P5 代码改动）；`#173` 跨 iframe 地标误报不修并说明；`#181` 查明公开组件自包含问题、补消费者对照测试并转 P6 建议；`#179` 去除主 JS 重复/未用 eager 加载、按路由拆 CSS、修复 live-demo CLS，同脚本冷暖各 5 轮复测。详细提交、命令结果与新证据路径见 [REVIEW-FIXES.md](REVIEW-FIXES.md) 与本文件「评审修复后 §8 复跑」章节。

## 0. 当前评审修复冻结（`9199af8e`）

| 项目 | 值 |
| --- | --- |
| 产品提交 | `9199af8e04c067e342cc641d86d85bba49ab1085`（`feat/p5-site`，2026-12-16；含全部评审修复与测试收口） |
| 上一冻结 | `3b878ba76f46a02558e7db1f101c4f7a8934b519`（F06；全量旧截图/扫描证据来源） |
| 基线 | `906f41f75bed6276a2c315772302c5060f478bd9` |
| PR | https://github.com/xunserver/xui/pull/165（未合并、未发布 npm） |
| manifest `sourceHash` | `sha256:c289716f23fc1e2bd940402ef17310af806d5741f595021d45d39490dd26c5c7` |
| 清单/路由 | 49 组件（48 Core + 1 DataGrid beta）、134 示例、30 token、双语；114 generated routes、116 prerender 页面；`site-dist` 118 HTML、369 文件、15,953,109 字节 |
| 关键产物 | `assets/main-*.js` 2,229,780B（`9199af8e` 冻结构建文件名 `main-Bw8VEdbQ.js`，本次 §8 重建文件名 `main-Buz2YNx_.js`，仅注入的构建时间不同）；`assets/route-base-BeJF410d.css` 144,977B；路由样式 `route-home-tM8PXZxB.css` 20,052B、`route-catalog-Dkl5fLIV.css` 28,192B、`route-detail-CXof97t8.css` 23,482B、`route-guides-BbrkijTc.css` 37,410B、`route-design-system-Cuvii01V.css` 70,354B、`route-live-demo-GAOF7XQs.css` 3,917B；字体 592,556B + 603,844B |
| 关键 SHA-256 | 本次 §8 重建（构建时间 `2026-12-16T15:53:38.132Z`）：`site-dist/index.html` `4d6618376112e17e8e25fc42507f5cf3541f049d7c1f3120e3dd6e754aedf835`（104,943B）；`404.html` `f2352886f47226b2f851169fe47f82d8b0dc67c579affe8e0f6d957cab3531a3`（3,148B）；`assets/main-Buz2YNx_.js` `0606bd41c3358d86434c9fe335eecc0fd05216082e009ba5f630c3bee87b027c`（2,229,780B）。`index.html`/`404.html`/`main-*.js` 内嵌构建时间，重建时 SHA 与 `main-*` 文件名会变化但字节数不变，CSS 与 `sourceHash` 不变；`9199af8e` 原构建哈希见 `/var/tmp/xui-p5-fix-9199af8e/site-stats.json`，本次构建完整资产哈希见 `/var/tmp/xui-p5-final-9199af8e/site-stats.json`。`site-dist/components.json` 的 `sourceHash` 与 `apps/docs/public/components.json` 一致（站点组装仅改写 `/xui/` base 前缀） |
| 复验日志 | §8 各命令独立日志 `/var/tmp/xui-p5-final-9199af8e/logs/01-install.log` … `11-site-check.log`；最终性能 5 轮数据 `/var/tmp/xui-p5-fix-9199af8e/performance/` |

## 1. F06 原冻结 `3b878ba7` 版本与构建标识（历史）

| 项目 | 值 |
| --- | --- |
| 产品提交 | `3b878ba76f46a02558e7db1f101c4f7a8934b519`（`feat/p5-site`，提交时间 2026-12-16T10:19:49+00:00） |
| PR | https://github.com/xunserver/xui/pull/165（base `main`，`Refs #82`，未合并、未发布 npm） |
| 站点构建 UTC | `2026-12-16T10:39:42.018Z` |
| 构建时间来源 | `scripts/docs/build-site.mjs`（同一次构建注入 client/SSR 与首页 `home-fact-build`） |
| manifest `sourceHash` | `sha256:93edde353bbfa1f096e2f1d827317aa9ca2e4b88b33bf945eb41ebdf364859cb` |
| 包 / 版本 / 阶段 | `@xunserver/xui` `1.0.0-rc.1`，`pre-1.0`；`@xunserver/xui/data-grid` 1.0.0-rc.1 beta 子路径 |
| 清单规模 | 49 组件（48 Core + 1 DataGrid beta），134 个示例，30 条 token，官方主题 `trading-dark`/`trading-light`，密度 `compact`/`default`/`comfortable` |
| 路由规模 | generated routes 114；prerender 116 页面（另含 `/404/`、`/en/404/`）；`site-dist` 118 个 HTML 文件（116 页面 + `404.html` + `demo/index.html`）、363 文件、16,192,030 字节 |
| registry 实测 | `npm view @xunserver/xui dist-tags versions --json`：latest/rc=`1.0.0-rc.0`，versions=`0.0.0-stage`,`1.0.0-rc.0`；仓库 rc.1 未发布（`static/npm-view.json`） |

完整元数据、关键文件字节数与 SHA-256 见证据根目录 `version.json`。关键校验值：

| 文件（相对仓库或 site-dist） | SHA-256 |
| --- | --- |
| `site-dist/index.html` | `a78b4e1e21b931567fc00d933e1f54ca50ad6346d0625f1a1c2af65f1dc099f9` |
| `site-dist/404.html` | `4a398f642c7f50d6f8d35996ebf88488417887e677df0e2c0651dc3207893b82` |
| `site-dist/components.json` | `7e4b2c39509bd61b152ecffe8a10ec8f390f46b6311564f84d67fb051581c045` |
| `site-dist/llms.txt` | `6516a87100d96aea3195e7896ae484a84a0f3f168314c8fade93a290c2cc3472` |
| `site-dist/llms-en.txt` | `28f00ecf2d630006e057c7b63002abc3c901d7413f82d16200556f603cd6f570` |
| `site-dist/assets/index-DYEuEzyz.js` | `a17de4d0c5673acad4e5d4ce7821176ecff6d317d4669512033ba43125612c50` |
| `site-dist/assets/index-CrS-1Ok5.css` | `d4131c6ce2810fb98e47c5ff3a943fbe6fb400b0198f865d7891c798669d509a` |
| `site-dist/demo/index.html` | `3ef2ca0d65aad9fb21eacee1d002958123705a278cbb02929c6c22fc01a95f6b` |
| `packages/xui/package.json` | 见 `version.json` 完整列表（含 `dist/index.js`、`dist/styles.css`、主题 CSS、DataGrid/Tailwind 产物） |

**产物校验值完整列表**：证据根 `version.json` 的 `keyArtifacts[]`（23 个 site-dist/包 dist 关键文件）与 `MANIFEST.sha256` / `EVIDENCE-MANIFEST.md`（证据目录逐文件 SHA-256）。

## 2. 采集环境与条件

- 设备/浏览器：Linux x86_64（`Linux 6.8.0-151-generic`），桌面 headless Chromium **140.0.7339.16**（Playwright **1.55.0**，Node **24.21.0**，pnpm **11.25.0**），DPR **1**（200% 缩放专项：CSS 视口 720×450，deviceScaleFactor 2）。
- 字体：站点 bundled Noto Sans SC subset（`XUI Noto Sans SC`），视觉基线测试沿用 `tests/visual/fonts` 的 DejaVu 字体配置；`docs-visual` 检查真实平台字体含 Noto Sans SC。
- 网络与缓存：本地 `node scripts/site/preview.mjs`（`http://127.0.0.1:4192/xui/`），无网络/CPU 节流；冷缓存=新 context + CDP `Network.setCacheDisabled(true)`，暖缓存=新 context 先预热同 URL 再测第二次导航；每项 5 轮。
- 主题/语言/密度：官方 `trading-dark`、`trading-light`；`zh`、`en`；`compact`、`default`、`comfortable`；终端另含 `company`（`visual-evidence-terminal/` 61 张与 terminal 测试）。
- 视口：1920×1080、1440×900、1280×800、1024×768、768×1024、390×844、320×844、200% 缩放（720×450 CSS/DPR2）。
- 状态默认值：站点主题 `trading-dark`、密度 `default`、语言按 URL；所有交互/axe/对比度采集在 `reducedMotion` 按脚本设置（截图矩阵为 `reduce` + `animations: disabled` + `caret: hide`）。

## 3. 证据目录与索引

证据根目录：**`/var/tmp/xui-p5-f06-evidence-3b878ba7/`**（大体积截图、日志、原始数据均不入库）。

| 路径 | 内容 |
| --- | --- |
| `version.json` | 产品/构建标识、环境、平台、23 个关键产物 SHA-256 |
| `EVIDENCE-MANIFEST.md` / `MANIFEST.sha256` | 证据目录全部文件清单、字节数、SHA-256（逐文件可核） |
| `logs/` | §8 各命令原样日志、F05 验证日志、F06 采集脚本日志、CI run 元数据（`ci-run-*.json`） |
| `exports/` | 冻结版本 routes/anchors/static-files/examples 全量 JSON 与基线差集 `diff-summary.json` |
| `screenshots/` | 冻结版本 28 页 × 2 语言 × 2 主题 × 3 视口（1440/390/320，default）= 336 张全页截图 + `extra-viewports/` 21 张（1920/1280/1024/768/200%/compact/comfortable） |
| `cp05/` | CP05 19 个组件（含 Drawer、ContextMenu）的 preview/source/API 三类图 × zh-dark 与 en-light = 114 张 + `manifest.json` |
| `operations/` | 窄屏关键操作 12 张（`narrow-operations.json`）、懒挂载 grid 锚点验证（`lazy-grid-anchors.json`）、安装事实（`install-facts.json`）、live-demo CLS 归因（`live-demo-cls-sources.json`） |
| `nojs/` | 无 JS 122 路由读取结果（`results.json`/`summary.json`）+ 22 张代表页面全页截图 |
| `static/` | `components.json`/llms/Markdown/TSX/404 直取响应、artifact 点击结果、npm 元数据、base 改写校验 |
| `contrast/` | 实绘颜色对比度 272 个样本（`results.json`/`results.md`） |
| `performance/` | 冻结版本 5 轮冷暖原始数据、`summary.json/md`、与基线 `comparison.json/md` |
| `baseline/` | 基线 `906f41f7` 的截图（357 张，同状态前后对照）、exports、性能、nojs、static、build-info |
| `f05-selfcheck-3b878ba7/` | 冻结提交上 F05 自查：4 路 mouse/keyboard 主线 12 步截图 48 张、36 张 1440 全页、docs visual evidence 22 张、terminal visual evidence 61 张、axe/语言日志 |
| `results/` | F05 各轮 Playwright `test-results` 归档（test-browser/test-visual/site-check/terminal-visual/pre-browser） |

详细索引分册：
- [ACCEPTANCE.md](ACCEPTANCE.md) — 23 组验收 + 历史问题 #64/#65/#68–71 + P4 演示 A–D 逐项记录、覆盖率和未验证清单
- [ROUTES-ANCHORS.md](ROUTES-ANCHORS.md) — 路由、标题 ID、锚点、静态文件、示例清单基线差集与解释
- [SCREENSHOTS.md](SCREENSHOTS.md) — 截图矩阵、CP05 三类图、前后对照、窄屏/关键操作与复用依据
- [PERFORMANCE.md](PERFORMANCE.md) — 同脚本同条件冷暖各 5 轮，中位数/原值/变化率与 >10% 回退分析
- [ACCESSIBILITY-STATIC.md](ACCESSIBILITY-STATIC.md) — axe 前后差集、实绘对比度、无 JS 逐路由、静态直取/点击
- [EVIDENCE-MANIFEST.md](EVIDENCE-MANIFEST.md) — 证据文件分类计数、关键文件清单与完整 SHA-256 清单入口

## 4. 已执行命令与结果（§8 复跑顺序，原 F06 冻结提交 `3b878ba7`，历史）

| 命令 | 结果 | 日志 |
| --- | --- | --- |
| `pnpm install --frozen-lockfile` | exit 0，`Already up to date`（141ms） | `/var/tmp/xui-p5-f06-evidence-3b878ba7/logs/xui-p5-f05-seq-01-install.log` |
| `pnpm exec playwright install chromium --with-deps`（如需） | 已有 Chromium 140.0.7339.16；dry-run 确认缓存有 chromium-1187/headless_shell-1187，未改写系统依赖 | 环境记录见 `version.json` |
| `pnpm verify` | exit 0；主 Vitest 107 files / 988 tests passed；pack dry-run；contracts up to date；TZ 4×150 passed | `logs/xui-p5-f05-seq-03-verify.log` |
| `pnpm docs:check` | exit 0；`docs artifacts are up to date` | `logs/xui-p5-f05-seq-04-docs-check.log` |
| `pnpm test:docs` | exit 0；116 routes；10 files / 202 tests passed | `logs/xui-p5-f05-seq-05-test-docs.log` |
| `pnpm terminal:build` | exit 0 | `logs/xui-p5-f05-seq-06-terminal-build.log` |
| `pnpm bench:data-grid:check` | exit 0；tolerance 50%，calibration 14.8ms，mounted rows 41 | `logs/xui-p5-f05-seq-07-bench.log` |
| `pnpm test:browser` | exit 0；856 passed / 975 skipped（10.9m） | `logs/xui-p5-f05-seq-08-test-browser.log` |
| `pnpm test:visual` | exit 0；19 passed / 16 skipped（1.5m）；0 图差异 | `logs/xui-p5-f05-seq-09-test-visual.log` |
| `pnpm contracts:update` | exit 0；`tests/contracts/` 零 diff（frozen-visual 382 条，frozen-css 未变） | `logs/xui-p5-f05-contracts-update.log` |
| `pnpm contracts:check` | exit 0；`contracts are up to date` | `logs/xui-p5-f05-seq-10-contracts.log` |
| `pnpm verify:release` | exit 0；12 passed（36.7s），`verify:release passed` | `logs/xui-p5-f05-seq-11-verify-release.log` |
| `pnpm site:check` | exit 0；组装 `/xui/` 后 41 passed（1.2m），同时写入最终 `site-dist` | `logs/xui-p5-f05-seq-12-site-check.log` |
| `pnpm docs:visual:evidence` | exit 0；19 passed（12.2s）；22 张 docs 证据图 | `logs/xui-p5-f05-docs-visual-evidence.log`；`f05-selfcheck-3b878ba7/visual-evidence-docs/` |
| `pnpm terminal:visual:evidence` | exit 0；4 passed（24.3s）；61 张 terminal 证据图（含 company） | `logs/xui-p5-f05-terminal-visual-evidence.log`；`f05-selfcheck-3b878ba7/visual-evidence-terminal/` |
| `pnpm exec playwright test --project=docs tests/browser/docs-p5-f05.spec.ts` | exit 0；15 passed | `logs/xui-p5-f05-spec4.log`；`results/` |
| `npm view @xunserver/xui dist-tags versions --json` | latest/rc=`1.0.0-rc.0`，versions=`0.0.0-stage`,`1.0.0-rc.0` | `static/npm-view.json` |

CI（产品 SHA `3b878ba7`，PR #165）：
- push run https://github.com/xunserver/xui/actions/runs/49779015889 ：`verify` pass（18m6s）、`release` pass（1m50s）、`site` pass（2m23s）。
- PR run https://github.com/xunserver/xui/actions/runs/49779021215 ：attempt 1 的 `verify` 在 20m5s 作业超时上限被取消（所有测试步骤自身均 success）；attempt 2 重跑成功：`verify` pass（14m40s）、`release` pass（1m58s）、`site` pass（2m22s）。最终 PR 全部检查为 pass；PR 当前 `OPEN`/`MERGEABLE`，尚无评审意见。

### 评审修复后 §8 复跑（产品提交 `9199af8e`，2026-12-16）

在分支 HEAD `85d438e73e3d9b15f1693cef515ca7bfad86e9dd` 上重跑（产品树与 `9199af8e04c067e342cc641d86d85bba49ab1085` 完全相同，仅多 `docs/release/p5/` 证据索引提交）。按 §8 顺序逐条串行执行并各自写独立日志，全部 **exit 0**、0 失败：

| 命令 | 退出码 | 原样通过 / 失败 / 跳过数量 | 日志（`/var/tmp/xui-p5-final-9199af8e/logs/`） |
| --- | ---: | --- | --- |
| `pnpm install --frozen-lockfile` | 0 | `Scope: all 9 workspace projects`、`Already up to date`（pnpm 11.25.0，74ms） | `01-install.log` |
| `pnpm verify` | 0 | Vitest `Test Files 107 passed (107)`、`Tests 988 passed (988)`；`npm pack --dry-run` 成功（`total files: 859`）；`contracts are up to date`；`test:tz` 4 个时区各 `Test Files 2 passed (2)`、`Tests 150 passed (150)`；0 失败 | `02-verify.log` |
| `pnpm docs:check` | 0 | `docs artifacts are up to date` | `03-docs-check.log` |
| `pnpm test:docs` | 0 | `Test Files 10 passed (10)`、`Tests 202 passed (202)`；0 失败 | `04-test-docs.log` |
| `pnpm terminal:build` | 0 | `tsc -b` + `vite build` 成功（`✓ 694 modules transformed`） | `05-terminal-build.log` |
| `pnpm bench:data-grid:check` | 0 | `DataGrid benchmark check passed (tolerance 50%, calibration 14.6ms, mounted rows 41)` | `06-bench-data-grid-check.log` |
| `pnpm test:browser` | 0 | `872 passed (8.9m)`、`988 skipped`；0 失败 | `07-test-browser.log` |
| `pnpm test:visual` | 0 | `19 passed (1.1m)`、`16 skipped`；0 失败、0 图差异 | `08-test-visual.log` |
| `pnpm contracts:check` | 0 | `contracts are up to date` | `09-contracts-check.log` |
| `pnpm verify:release` | 0 | `12 passed (33.6s)`、`verify:release passed` | `10-verify-release.log` |
| `pnpm site:check` | 0 | `42 passed (58.8s)`；同时按 `/xui/` 重组站点并写入 `site-dist` | `11-site-check.log` |

- 结论：本轮复跑未发现需要修复的失败，产品冻结仍为 `9199af8e04c067e342cc641d86d85bba49ab1085`，无需新增产品提交。
- `site:check` 重建的 `site-dist` 与 `9199af8e` 冻结构建字节数一致：118 个 HTML、369 个文件、15,953,109 字节；`index.html` 104,943B、`404.html` 3,148B、`main-*.js` 2,229,780B、全部路由 CSS 与 `sourceHash` 一致。因构建时间注入，`index.html`/`404.html`/`main-*.js` 的 SHA-256 与 `main-*` 文件名随构建变化，本次重建哈希见 `/var/tmp/xui-p5-final-9199af8e/site-stats.json`。
- CI（PR #165，`85d438e7`）：PR run https://github.com/xunserver/xui/actions/runs/49835028231 ：`verify` pass（15m3s）、`release` pass（1m43s）、`site` pass（2m22s）。

## 5. 设计偏差、已知限制与剩余风险

### 设计偏差（相对需求稿）
- 未发现新增 Core API、DataGrid 引擎/公开类型、单包边界、`x-` 前缀或公开组件外观被站点覆盖的越界改动；`frozen-css.json`/`frozen-visual.json` 与基线无 diff。首页/文档/展厅按需求分布局：首页外宽 1240（内容约 1144，符合 1120–1200 目标）、阅读侧栏 248、TOC 200、正文 900、宽工作区 max 1500、header 实测约 60px（56–64 范围），由 F03 测试与 `screenshots/` 证据确认。
- AI 指南生成全文默认折叠在 `details` 内，展开后进入正常文档流，无 608px 限高面板与嵌套滚动（评审 #180/#184 已修；全文仍静态 SSR、无 JS 原生展开可读，原始 Markdown/llms 链接保留，见 `REVIEW-FIXES.md`）。
- 单文件 `404.html` 无 JS 时只能提供双语恢复入口（`lang=zh-CN`、约 158 文字，保留 `/components/missing/`、`/guides/missing/`、`/unknown/` 等原 URL 返回 404，不再跳首页）；有 JS 时按 path 本地化标题/内容；这是静态托管单文件限制，已实测记录（`nojs/summary.json`、`static/requests.json`、`exports/routes.json`）。`/404/` 与 `/en/404/` 另已预渲染为独立页面（200）。
- 详情页面包屑分类回链指向 `design-system/#<anchor>`（F01 映射），而非目录内分类锚点；与 B02 目录标题/标签一致并经 F05 回归验证（`tests/browser/docs-p5-f05.spec.ts`）。
- 视觉基线未重生：公开组件 `visual.spec` 基线（386 张 PNG / frozen-visual 382 条）零差异、未删图/跳测/放宽阈值；`pnpm docs:visual:evidence` 与 `pnpm terminal:visual:evidence` 分开归档。

### 已知限制与剩余风险
1. **axe 既有违规与评审处理**：F06 冻结 `3b878ba7` 的 52 页全规则扫描曾剩 8 页/12 条既有违规；评审修复后站点层可修项已消除——`design-system` 的 `landmark-unique` 已归零（#174/#175），Breadcrumb/Pagination/Toast/Skeleton 详情页全规则 axe 0 违规（#175/#176/#177/#185/#187/#188/#189），终端 `order-entry` form 移除不允许的 `role=region`（#172）。仍保留的既有项：`live-demo` 跨 iframe 同名地标（#173，axe 跨文档误报，不修并已写明依据）；公开组件问题 #170/#171/#181/#183 转 P6（未修改公开包、未加测试豁免）。
2. **性能**：评审 #179 优化后（主 JS 2.74MB→2.23MB，低于基线 2.52MB；站点 CSS 拆为 base 145KB + 20–70KB 路由样式；live-demo 无脚本回退与状态栏宽度修复）同脚本同条件 5 轮复测中，9 页传输体积全部低于基线（-1.2%～-6.8%），请求数每页 +1（5→6，live-demo 9→10）；仍有 77 个（页面×缓存×指标）条目相对基线 >10%，集中于 FCP/LCP/标题可见/load/首次操作（如首页 warm FCP 76→156ms、DataGrid 指南 warm 68→116ms），来自新增真实内容与 SSR/hydration 工作及 split 后请求增加，绝对中位数 FCP cold 为 88–352ms。逐项数据、原因与复验方法见 `PERFORMANCE.md`。
3. **live-demo CLS**：F06 冻结 `3b878ba7` 为 0.0260（状态文案就绪时 `.x-demo-status` 宽度 108→84px、`.x-demo-stage` 上移 53px）；评审修复后用 `<head>` 首绘前标记 `data-x-js` 与 `.x-demo-status` 预留 17em 宽度，复测降至 0.0000（精确值 0.0000367，5/5 轮一致），详见 `PERFORMANCE.md` 与 `/var/tmp/xui-p5-fix-9199af8e/performance/`。
4. **覆盖边界**：全量 2 语言×2 主题×3 密度×7 视口×全部 114 路由的穷举矩阵未执行；已执行覆盖为 28 个核心页面×2×2×默认密度×3 视口（336/336 截图，占 28 页满组合 2352 的 14.3%）、3 页额外视口/密度/200%（21 张）、CP05 114 张、无 JS 122 路由、axe 52×2 构建、对比度 272 样本、5 轮性能 90 导航。未覆盖清单逐项列在 `ACCEPTANCE.md`，未把未测组合写成通过。
5. **既有示例占位锚点**：`#workspace`、`#strategies` 等 26 个来自示例/展厅内部演示内容的静态占位 hash（基线即存在，不指向真实页面章节）；新 B04 的 5 个 grid 场景锚点（双语共 10 个）为懒挂载目标，导出脚本初筛因未激活时不存在而报 issue，独立浏览器验证直开与点击均存在并落在吸顶头下方（`operations/lazy-grid-anchors.json`）。
6. **未发布 npm**：仓库版本 1.0.0-rc.1 未发布；registry latest/rc 仍为 1.0.0-rc.0；`pnpm verify:release` 已验本地打包消费者。PR 未合并，#53 保留。

## 6. 三类评审与独立测试入口

### 需求验收评审
- 起点：[ACCEPTANCE.md](ACCEPTANCE.md) 的 23 行矩阵与历史问题/演示记录，随后按 `SCREENSHOTS.md` 看主页、目录、CP05、四指南、design-system、live-demo 与 404。
- 复现地址：冻结版本 `site-dist` 用 `pnpm site:preview` 在 `http://127.0.0.1:4192/xui/` 与 `/xui/en/`；不要用工作树当前 `apps/docs/dist` 根 base 代替组装站。
- 主线：`f05-selfcheck-3b878ba7/flows/` 有 4 路（mouse/keyboard × zh/en）12 步截图；可在浏览器按 `/xui/` 与 `/xui/en/` 重走首页→目录搜 Button→详情试用→复制比源→API→主题/密度→同页切语言→安装指南→Playground→终端；360/390 窄屏与 200% 证据见 `operations/`、`screenshots/`、`nojs/`。
- 计时说明：F05 自查记录的是确定性主线流程与结果，不是真人 30 秒可用性统计；未给出样本达标比例（需求稿未给统计门槛）。

### UI 与交付评审
- 同状态前后对照：`baseline/screenshots/`（906f41f7，357 张）与 `screenshots/`（冻结版本，357 张）同名同条件（28 页 ×2 语言×2 主题×3 视口 default 336 + extra 21）；新增 `/404/`、`/en/404/` 独立页无旧图，使用冻结版本 404 证据并说明原因。
- 重点质量：`cp05/` 19 组件 × zh-dark/en-light × preview/source/API 共 114 张；`operations/` 12 张窄屏关键操作（390/320 移动菜单+搜索、目录搜索、源码展开、Dialog 打开、DataGrid 样例、404 搜索、Playground 控件、Live Demo 窄屏说明等）；`f05-selfcheck-3b878ba7/visual-evidence-docs/`（22）与 `visual-evidence-terminal/`（61，含 company 主题/密度）分开。
- 偏差/限制/性能入口：本 README 第 5 节、`PERFORMANCE.md`、`ACCESSIBILITY-STATIC.md`；视觉测试 `pnpm test:visual`（公开组件期望不变）。

### 代码与回归评审
- 起点：当前冻结 `git diff 906f41f75bed6276a2c315772302c5060f478bd9..9199af8e04c067e342cc641d86d85bba49ab1085 --stat`（F06 原冻结 `3b878ba7` 区间保留为历史），重点看 `apps/docs/src/pages/brand/`、`pages/reading/`、`components/`、`styles.css`、`i18n.ts`、`scripts/docs/`、`scripts/site/` 与 `tests/browser/docs-p5-*.spec.ts`、`tests/site/*`、`tests/architecture/*`。
- 机器契约与静态差集：`exports/diff-summary.json`、`ROUTES-ANCHORS.md`、`static/*`、`contracts` 日志；所有 114 生成路由/134 示例/0 删除路由与锚点已核对；`pnpm contracts:check` 与 `frozen-css.json`/`frozen-visual.json` 未变。
- CI：评审修复冻结 `85d438e7` 的 PR run https://github.com/xunserver/xui/actions/runs/49835028231 ：`verify` pass（15m3s）、`release` pass（1m43s）、`site` pass（2m22s）。F06 原冻结 `3b878ba7` 的历史 runs 为 49779015889 / 49779021215（后者 attempt 1 在 20 分钟上限被取消、attempt 2 通过）；本地日志见第 4 节与「评审修复后 §8 复跑」。

### 独立测试入口（同 SHA 黑盒）
1. 干净 checkout 产品冻结 `9199af8e04c067e342cc641d86d85bba49ab1085`（或含 `docs/release/p5/` 索引的后续分支 head，产品树相同）；`pnpm install --frozen-lockfile`；按 §8 依次 `pnpm verify`、`pnpm docs:check`、`pnpm test:docs`、`pnpm terminal:build`、`pnpm bench:data-grid:check`、`pnpm test:browser`、`pnpm test:visual`、`pnpm contracts:check`、`pnpm verify:release`、`pnpm site:check`。
2. `pnpm site:build` 后 `pnpm site:preview` 访问 `/xui/` 与 `/xui/en/`；复走主线并核对 `/guides/ai/` 生成全文默认折叠与展开正常文档流、`/live-demo/` iframe、`/components/missing/` 与 `/en/components/missing/`（404 保址）、`/404/` 与 `/en/404/` 独立页、`/xui/demo/?static=1`；核对 `/xui/components.json`、`/xui/llms.txt`、`/xui/llms-en.txt`、`/xui/docs/components/*.md`、`/xui/docs/examples/**/*.tsx` 的 MIME/正文/点击行为。
3. 在断脚本（禁 JS）、断字体/资源、拒存储、慢脚本、无缓存与暖缓存、320/390/768/1024/1280/1920、200% 缩放与三主题条件下重测；与环境矩阵一致的证据路径见 `SCREENSHOTS.md`/`ACCESSIBILITY-STATIC.md`/`PERFORMANCE.md`。
4. 证据目录 `/var/tmp/xui-p5-f06-evidence-3b878ba7/` 中所有文件可按 `MANIFEST.sha256` 校验；独立测试如发现缺陷，按任务书流程回到对应任务修复并重新冻结，不复用旧版本的通过结果。
