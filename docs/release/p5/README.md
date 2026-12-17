# XUI 2.0 P5 冻结版本证据索引（最终评审修复冻结 a28f4f79）

本目录记录 P5 最终验收证据与复验入口。**当前产品版本冻结于 `a28f4f79e83f59c9f5e129cb62467ea7e74ba755`（2026-12-17 第六轮评审修复后冻结）**；上一轮冻结为 `12348271259916fb5c11bdfec4e43cebb9a5443a`（第五轮评审修复冻结），更早为 `c5523a9fd0bb6ea2a03551f6623020161f4f0ae1`（第四轮）、`3ab0406089a5ce6278c906c90d6d587d7ea2e073`（第三轮）、`0be0c9c2a30a5adb4dd3f3cb95f1552d0a037167`（第二轮）与 `9199af8e04c067e342cc641d86d85bba49ab1085`（首轮），F06 产品冻结为 `3b878ba76f46a02558e7db1f101c4f7a8934b519`，其证据保留为历史/未重采基准。首轮 24 单 `#166–#189`、第二轮 `#190–#197`（含重复单）、独立测试 `#198–#200`、第三轮 `#201`、第四轮 `#202/#203`、第五轮 `#204` 与第六轮 `#205` 共 40 张问题单（含 `#190` 两个边界的第四轮加固）的逐单处理、测试、截图与适用性说明见 [REVIEW-FIXES.md](REVIEW-FIXES.md)。

> **最终评审修复摘要（当前冻结 `a28f4f79`）**：首轮 `#166–#169`、`#172`、`#174–#180`、`#182`、`#184–#189` 19 单已修/已优化；第二轮 `#190–#197` 全部修复（`#191/#195/#196/#197` 为重复单：路由样式首帧等待、live-demo 主脚本/iframe 失败回退、AI 指南文案与首屏排版）；独立测试 `#198` 英文 1024 页头重叠与 `#199` 死锚点/无 JS Grid 子导航已修；第三轮需求验收 `#201` Tooltip alignment `Offset` 示例改为 `align="start"` + `alignmentOffset={24}` 并真实演示 24px 偏移（中英文说明同步、未改公开包）；第四轮代码评审 `#202` Live Demo 主脚本下载成功但未启动时进入失败回退并清理轮询 interval，`#203` build-time 测试改为比较首页 `home-fact-build` 与 bundle 的构建时间并跨 UTC 日/跨时区验证，`#190` 补充路由样式 abort 重试与 2500ms 超时回退提示；第五轮代码评审 `#204` 修复主脚本延迟超过 3s 看门狗后内联脚本改写 SSR 状态文本导致主脚本迟到水合 React #418：错误仅归因主脚本资源/主脚本运行时与语法错误，内联脚本改写 demo status/覆盖时改为 `data-x-client-render` 安全客户端接管，并完成主题/密度/回退等全部预水合 DOM 改写排查；第六轮代码评审 `#205` 修复 clientRender 接管时先 `replaceChildren()` 清空 #root 再异步 `createRoot().render()` 造成的 14–23ms 空根空白帧：移除接管前同步清空（旧内容保持到 React 提交），并将 404 静态 fallback 改为等 React 提交后再移除，逐帧回归断言 #root 每帧非空、高度稳定；`#200` Tooltip `alignmentOffset` 在 `align="center"` 不生效经核对属公开组件 `packages/xui` 行为（基线 `906f41f7` 源码与示例一致），转 P6；`#170/#171/#183` 公开组件问题转 P6，`#173` 跨 iframe 地标误报不修并说明，`#181` 查明公开组件自包含问题并转 P6。详细提交、命令结果与证据见 [REVIEW-FIXES.md](REVIEW-FIXES.md)、[PERFORMANCE.md](PERFORMANCE.md)、[ACCEPTANCE.md](ACCEPTANCE.md) 与本文件末节。

## 0. 当前最终评审修复冻结（`a28f4f79`）

| 项目 | 值 |
| --- | --- |
| 产品提交 | `a28f4f79e83f59c9f5e129cb62467ea7e74ba755`（`feat/p5-site`，2026-12-17；`#205` clientRender 接管无空白帧与 404 fallback 提交后移除；此前 `12348271`/`5bbac825` 为第五轮，`c5523a9f`/`3977a688` 为第四轮，`3ab04060`/`18e51da8` 为第三轮，`d8531481`/`42fcb062`/`c00f0cf5`/`07da4f27`/`0be0c9c2` 为第二/三轮修复；`packages/xui` 未改动） |
| 上一轮冻结 | `12348271259916fb5c11bdfec4e43cebb9a5443a`（第五轮评审修复冻结，历史）；更早 `c5523a9fd0bb6ea2a03551f6623020161f4f0ae1`（第四轮，历史）、`3ab0406089a5ce6278c906c90d6d587d7ea2e073`（第三轮，历史）、`0be0c9c2a30a5adb4dd3f3cb95f1552d0a037167`（第二轮，历史）、`9199af8e04c067e342cc641d86d85bba49ab1085`（首轮，历史） |
| F06 冻结 | `3b878ba76f46a02558e7db1f101c4f7a8934b519`（全量旧截图/扫描证据来源，历史） |
| 基线 | `906f41f75bed6276a2c315772302c5060f478bd9` |
| PR | https://github.com/xunserver/xui/pull/165（未合并、未发布 npm） |
| manifest `sourceHash` | `sha256:92b284aff74a864f764699950ee3466cee993bf1389a8826fccb50352ab97025`（本轮未改示例/组件文档源，随 §8 `pnpm docs:check` 与 `pnpm test:docs` 确认一致） |
| 清单/路由 | 49 组件（48 Core + 1 DataGrid beta）、134 示例、30 token、双语；114 generated routes、116 prerender 页面；`site-dist` 118 HTML、369 文件、15,984,130 字节；最终 `site:check` 构建时间 2026-12-17T06:46:03.272Z（`index.html` 104,958B `0967e9f1e6dee8c4ff3a898a8fff264e6ebc97c5f934e1d324bdcc2e6be55b26`；`404.html` 3,148B `0015ac13dc4d74f4041210bc749db28cd2ba805ff4b458b7df735ad84fc8dc07`；`main-DD0IzBhF.js` 2,233,466B `88d9a84ba707ed0356af93c9a0712f26d476c2590bc1c58986bae0774ae4d805`；`route-base-BrNdw04n.css` 145,954B `5642f239a9cb61a530de055de58b58c3dc84b6914b8abe08424c890119f5dd35`；完整资产见 `/var/tmp/xui-p5-fix-a28f4f79/site-stats.json`，构建时间注入使 `index.html`/`404.html`/`main-*.js` 哈希随重建变化而字节数不变） |
| 关键产物 | `assets/main-*.js` 2,233,466B（较 `12348271` +123B：移除接管前清空与 404 fallback 提交后移除）；`assets/route-base-*.css` 145,954B（不变）；页面路由样式 `route-home` 20,052B、`route-catalog` 28,192B、`route-detail` 23,482B、`route-guides` 38,781B、`route-design-system` 70,354B、`route-live-demo` 4,237B；字体 592,556B + 603,844B |
| 新证据根 | `/var/tmp/xui-p5-fix-a28f4f79/`：`#205` 逐帧 JSON（`issue205-client-render-frames.json`）、`screenshots/issue205-*.png`、`scripts/capture-p5-r6.mjs`、`site-stats.json`、`logs/`（§8 日志、benchmark 三次复跑、修复前失败原样日志 `pre-fix-205-frame-test-failed.log` 与 `pre-fix-404-fallback-test-failed.log`）；第五轮 `/var/tmp/xui-p5-fix-12348271/`、第四轮 `/var/tmp/xui-p5-fix-c5523a9f/`、第三轮 `/var/tmp/xui-p5-fix-3ab04060/` 与第二轮 `/var/tmp/xui-p5-fix-0be0c9c2/`（`performance/`、`scripts/`、`logs/`）继续适用 |
| 复验日志 | 最终 §8 各命令独立日志 `/var/tmp/xui-p5-fix-a28f4f79/logs/01-install.log` … `11-site-check.log`；06 `pnpm bench:data-grid:check` 三次单独复跑日志 `06-bench-data-grid-check-rerun{1,2,3}.log`（load 1.94–2.47，calibration 14.8/14.7/14.8ms）；上一冻结 `12348271`/`c5523a9f`/`3ab04060`/`0be0c9c2` 日志保留在原证据根；性能 5 轮数据 `/var/tmp/xui-p5-fix-0be0c9c2/performance/`（`0be0c9c2` 等价产品树） |
| 代表性验证 | 最终冻结 §8 全量逐条结果见本文件「第六轮评审修复冻结 §8 复跑」；逐帧接管证据见 `REVIEW-FIXES.md` 与 `/var/tmp/xui-p5-fix-a28f4f79/issue205-client-render-frames.json`；独立测试对 `9199af8e` 的报告见 `/var/tmp/xui-p5-independent-9199af8e/REPORT.md`（`#198` 已在后续冻结修复；`#200` 转 P6）；[ACCEPTANCE.md](ACCEPTANCE.md) 已逐项标注证据对应提交 |

## 0.1 更早评审修复冻结（`9199af8e`，历史）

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

证据根目录（历史 F06 全量矩阵）：**`/var/tmp/xui-p5-f06-evidence-3b878ba7/`**（大体积截图、日志、原始数据均不入库，对应 `3b878ba7`）。

当前最终冻结 `a28f4f79` 的证据根：**`/var/tmp/xui-p5-fix-a28f4f79/`**——`#205` 逐帧接管 JSON 与截图、`scripts/`、`site-stats.json`、`logs/`（§8 各命令原样日志、benchmark 三次复跑、修复前失败日志）。第五轮 `#204` 证据根 **`/var/tmp/xui-p5-fix-12348271/`**——`issue204-*`、`scripts/`、`site-stats.json`、`logs/`；第四轮 `#202/#203` 与 `#190` 边界证据根 **`/var/tmp/xui-p5-fix-c5523a9f/`**——`issue202-*`、`issue190-*`、`cross-day/`、`site-stats.json`、`logs/`；第三轮 `#201` 证据根 **`/var/tmp/xui-p5-fix-3ab04060/`**——`issue201-*` 实图与 JSON、`site-stats.json`、`logs/`；第二轮 `#190–#200` 证据根 **`/var/tmp/xui-p5-fix-0be0c9c2/`**——`issue190-*`…`issue200-*`、`performance/`（`summary.json/md`、`raw/*.json`、`comparison.json`）、`scripts/`；首轮 `9199af8e` 逐单实图保留在 `/var/tmp/xui-p5-fix-<提交号>/` 与 `/var/tmp/xui-p5-fix-9199af8e/performance/`；需求验收第三轮报告 `/var/tmp/xui-p5-review-req-0be0c9c2/REPORT.md`，代码评审第六轮/第五轮/第四轮报告 `/var/tmp/xui-p5-review-code-12348271/REPORT.md`、`/var/tmp/xui-p5-review-code-c5523a9f/REPORT.md`、`/var/tmp/xui-p5-review-code-3ab04060/REPORT.md`，独立测试报告 `/var/tmp/xui-p5-independent-9199af8e/REPORT.md`。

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
- [EVIDENCE-MANIFEST.md](EVIDENCE-MANIFEST.md) — 证据文件分类计数、关键文件清单与完整 SHA-256 清单入口（历史 F06 清单）
- **最终冻结新证据**：`/var/tmp/xui-p5-fix-a28f4f79/`（当前冻结）、`/var/tmp/xui-p5-fix-12348271/`（第五轮）、`/var/tmp/xui-p5-fix-c5523a9f/`（第四轮）、`/var/tmp/xui-p5-fix-3ab04060/`（第三轮）与 `/var/tmp/xui-p5-fix-0be0c9c2/`（第二轮）（见上）；需求验收第三轮 `/var/tmp/xui-p5-review-req-0be0c9c2/REPORT.md`、代码评审第六轮/第五轮/第四轮 `/var/tmp/xui-p5-review-code-12348271/REPORT.md`、`/var/tmp/xui-p5-review-code-c5523a9f/REPORT.md`、`/var/tmp/xui-p5-review-code-3ab04060/REPORT.md`、独立复验 `/var/tmp/xui-p5-independent-9199af8e/REPORT.md`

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

### 第一轮评审修复后 §8 复跑（产品提交 `9199af8e`，2026-12-16，历史）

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

### 第二轮评审修复冻结 §8 复跑（产品提交 `0be0c9c2`，2026-12-16，历史）

在最终分支头 `0be0c9c2a30a5adb4dd3f3cb95f1552d0a037167`（产品树同 `07da4f27`，仅 Toolbar 测试预期迁移）上按 §8 顺序逐条独立串行执行，全部 **exit 0**、0 失败：

| 命令 | 退出码 | 原样通过 / 失败 / 跳过数量 | 日志（`/var/tmp/xui-p5-fix-0be0c9c2/logs/`） |
| --- | ---: | --- | --- |
| `pnpm install --frozen-lockfile` | 0 | `Scope: all 9 workspace projects`、`Already up to date`（pnpm 11.25.0，81ms） | `01-install.log` |
| `pnpm verify` | 0 | Vitest `Test Files 107 passed (107)`、`Tests 988 passed (988)`；`npm pack --dry-run` 成功（`total files: 859`）；`contracts are up to date`；`test:tz` 4 个时区各 `Test Files 2 passed (2)`、`Tests 150 passed (150)`；0 失败 | `02-verify.log` |
| `pnpm docs:check` | 0 | `docs artifacts are up to date` | `03-docs-check.log` |
| `pnpm test:docs` | 0 | `Test Files 10 passed (10)`、`Tests 202 passed (202)`；0 失败 | `04-test-docs.log` |
| `pnpm terminal:build` | 0 | `tsc -b` + `vite build` 成功 | `05-terminal-build.log` |
| `pnpm bench:data-grid:check` | 0 | `DataGrid benchmark check passed (tolerance 50%, calibration 14.6ms, mounted rows 41)` | `06-bench-data-grid-check.log` |
| `pnpm test:browser` | 0 | `879 passed (9.2m)`、`988 skipped`；0 失败 | `07-test-browser.log` |
| `pnpm test:visual` | 0 | `19 passed (1.2m)`、`16 skipped`；0 失败、0 图差异 | `08-test-visual.log` |
| `pnpm contracts:check` | 0 | `contracts are up to date` | `09-contracts-check.log` |
| `pnpm verify:release` | 0 | `12 passed (35.9s)`、`verify:release passed` | `10-verify-release.log` |
| `pnpm site:check` | 0 | `46 passed (1.0m)`；同时按 `/xui/` 重组站点并写入 `site-dist` | `11-site-check.log` |

- 结论：本轮（含 `#190–#199`、`#191/#195/#196/#197` 重复单）全部修复完成，`#200` 属公开组件行为转 P6；无新增公开包改动，无删除/跳过测试或放宽阈值。
- 最终 `site:check` 重建的 `site-dist`：118 HTML、369 文件、15,967,891 字节；`sourceHash` 与 `index.html`/`404.html`/`main-*.js` 等最终构建哈希见 `/var/tmp/xui-p5-fix-0be0c9c2/site-stats.json`（构建时间 `2026-12-16T19:48:53.638Z`，构建时间注入使 HTML/主 JS 哈希随重建变化而字节数不变）。
- 性能：`PERFORMANCE.md` 与 `/var/tmp/xui-p5-fix-0be0c9c2/performance/`（`07da4f27` 产品树与 `0be0c9c2` 相同；冷暖各 5 轮，9 页传输体积全部低于基线，81 项 >10% 已逐项说明）。

### 第三轮评审修复冻结 §8 复跑（产品提交 `3ab04060`，2026-12-16，历史）

在最终冻结 `3ab0406089a5ce6278c906c90d6d587d7ea2e073`（`feat/p5-site`）上按 §8 顺序逐条独立串行执行，全部 **exit 0**、0 失败：

| 命令 | 退出码 | 原样通过 / 失败 / 跳过数量 | 日志（`/var/tmp/xui-p5-fix-3ab04060/logs/`） |
| --- | ---: | --- | --- |
| `pnpm install --frozen-lockfile` | 0 | `Scope: all 9 workspace projects`、`Already up to date`（pnpm 11.25.0，75ms） | `01-install.log` |
| `pnpm verify` | 0 | Vitest `Test Files 107 passed (107)`、`Tests 988 passed (988)`；`npm pack --dry-run` 成功（`total files: 859`）；`contracts are up to date`；`test:tz` 4 个时区各 `Test Files 2 passed (2)`、`Tests 150 passed (150)`；0 失败 | `02-verify.log` |
| `pnpm docs:check` | 0 | `docs artifacts are up to date` | `03-docs-check.log` |
| `pnpm test:docs` | 0 | `Test Files 10 passed (10)`、`Tests 202 passed (202)`；0 失败 | `04-test-docs.log` |
| `pnpm terminal:build` | 0 | `tsc -b` + `vite build` 成功 | `05-terminal-build.log` |
| `pnpm bench:data-grid:check` | 0 | `DataGrid benchmark check passed (tolerance 50%, calibration 14.7ms, mounted rows 41)` | `06-bench-data-grid-check.log` |
| `pnpm test:browser` | 0 | `880 passed (9.2m)`、`988 skipped`；0 失败 | `07-test-browser.log` |
| `pnpm test:visual` | 0 | `19 passed (1.2m)`、`16 skipped`；0 失败、0 图差异 | `08-test-visual.log` |
| `pnpm contracts:check` | 0 | `contracts are up to date` | `09-contracts-check.log` |
| `pnpm verify:release` | 0 | `12 passed (35.2s)`、`verify:release passed` | `10-verify-release.log` |
| `pnpm site:check` | 0 | `46 passed (1.0m)`；同时按 `/xui/` 重组站点并写入 `site-dist` | `11-site-check.log` |

- 结论：`#201` 已修复，`#190–#199` 保持，`#200` 属公开组件行为转 P6；未改 `packages/xui`，未删除/跳过测试或放宽阈值。
- 最终 `site:check` 重建的 `site-dist`：118 HTML、369 文件、15,970,998 字节；构建时间 `2026-12-16T21:49:48.266Z`；完整资产哈希见 `/var/tmp/xui-p5-fix-3ab04060/site-stats.json`。
- 性能：`PERFORMANCE.md` 与 `/var/tmp/xui-p5-fix-0be0c9c2/performance/`（采集于 `0be0c9c2` 等价产品树；`3ab04060` 仅改 Tooltip 示例/测试，`c5523a9f` 仅增加路由样式失败/超时与 live-demo 引导状态机及构建时间断言，未重跑 5 轮）。

### 第四轮评审修复冻结 §8 复跑（产品提交 `c5523a9f`，2026-12-17）

在第四轮冻结 `c5523a9fd0bb6ea2a03551f6623020161f4f0ae1`（`feat/p5-site`）上按 §8 顺序逐条独立串行执行，01–05、07–11 全部 **exit 0**、0 失败；06 首次在并行独立测试负载下失败，随后低负载三次单独复跑全部通过（详见下行与说明）：

| 命令 | 退出码 | 原样通过 / 失败 / 跳过数量 | 日志（`/var/tmp/xui-p5-fix-c5523a9f/logs/`） |
| --- | ---: | --- | --- |
| `pnpm install --frozen-lockfile` | 0 | `Scope: all 9 workspace projects`、`Already up to date`（pnpm 11.25.0，115ms） | `01-install.log` |
| `pnpm verify` | 0 | Vitest `Test Files 107 passed (107)`、`Tests 988 passed (988)`；`npm pack --dry-run` 成功（`total files: 859`）；`contracts are up to date`；`test:tz` 4 个时区各 `Test Files 2 passed (2)`、`Tests 150 passed (150)`；0 失败；在跨 UTC 日构建产物（2026-12-18T00:05:00.000Z）上执行 | `02-verify.log` |
| `pnpm docs:check` | 0 | `docs artifacts are up to date` | `03-docs-check.log` |
| `pnpm test:docs` | 0 | `docs build time 2026-12-17T02:45:14.403Z`；`Test Files 10 passed (10)`、`Tests 202 passed (202)`；0 失败 | `04-test-docs.log` |
| `pnpm terminal:build` | 0 | `tsc -b` + `vite build` 成功 | `05-terminal-build.log` |
| `pnpm bench:data-grid:check` | 1（首次）→ 0（低负载三次复跑） | 首次并行负载（load average ~5.34）失败：`sortMs: 4.2297 > 2.0237 × 1.5 (tolerance 50%)`；低负载三次单独复跑全部通过：`calibration 14.6ms / 14.6ms / 14.7ms`，`mounted rows 41`，load average 1.26–1.36 | `06-bench-data-grid-check.log`（首次失败原样保留）、`06-bench-data-grid-check-rerun{1,2,3}.log` |
| `pnpm test:browser` | 0 | `882 passed (10.1m)`、`988 skipped`；0 失败 | `07-test-browser.log` |
| `pnpm test:visual` | 0 | `19 passed (1.4m)`、`16 skipped`；0 失败、0 图差异 | `08-test-visual.log` |
| `pnpm contracts:check` | 0 | `contracts are up to date` | `09-contracts-check.log` |
| `pnpm verify:release` | 0 | `12 passed (34.4s)`、`verify:release passed` | `10-verify-release.log` |
| `pnpm site:check` | 0 | `51 passed (1.1m)`；同时按 `/xui/` 重组站点并写入 `site-dist` | `11-site-check.log` |

- 结论：`#202/#203` 已修复，`#190` 两个边界已加固，`#201` 与更早修复保持；未改 `packages/xui`，未删除/跳过测试或放宽阈值。`site:check` 的 51 项含 `tests/site/demo.spec.ts` 新增 5 项（#202），`pnpm test:browser` 的 882 项含 `docs-p5-review-r2.spec.ts` 新增 2 项（#190 边界）。
- 跨 UTC 日验证：以固定时间 `2026-12-18T00:05:00.000Z`、`TZ=America/Los_Angeles`（本地 2026-12-17）重建 docs，中英文首页 `home-fact-build` 均为 `2026-12-18T00:05:00.000Z`，`tests/docs/build-time.test.ts` 4 passed；随后 `pnpm verify`（988）与 `pnpm test:docs`（202）通过；日志 `/var/tmp/xui-p5-fix-c5523a9f/cross-day/{build,build-time-test}.log` 与 `observed.json`。
- 最终 `site:check` 重建的 `site-dist`：118 HTML、369 文件、15,982,843 字节；构建时间 `2026-12-17T02:59:12.558Z`；完整资产哈希见 `/var/tmp/xui-p5-fix-c5523a9f/site-stats.json`。
- 性能：`PERFORMANCE.md` 与 `/var/tmp/xui-p5-fix-0be0c9c2/performance/`（采集于 `0be0c9c2` 等价产品树；`c5523a9f` 未重跑 5 轮，变更仅增加主 JS +1,840B、base CSS +785B，不改变测量页面首屏结构）。
- CI（产品提交 `c5523a9f`）：PR run https://github.com/xunserver/xui/actions/runs/49964450784 `verify` pass（14m41s）、`release` pass（2m24s）、`site` pass（2m31s）；push run https://github.com/xunserver/xui/actions/runs/49964441265 `verify` pass（15m28s）、`release` pass（2m2s）、`site` pass（2m10s）；两条运行的原始元数据见 `/var/tmp/xui-p5-fix-c5523a9f/logs/ci-run-product-{pr,push}.json`。随后文档索引提交的 CI 结果见 PR #165 检查页。

### 第五轮评审修复冻结 §8 复跑（产品提交 `12348271`，2026-12-17）

在最终冻结 `12348271259916fb5c11bdfec4e43cebb9a5443a`（`feat/p5-site`）上按 §8 顺序逐条独立执行，01–05、07–11 全部 **exit 0**、0 失败；06 按任务要求在低负载下单独复跑三次全部通过：

| 命令 | 退出码 | 原样通过 / 失败 / 跳过数量 | 日志（`/var/tmp/xui-p5-fix-12348271/logs/`） |
| --- | ---: | --- | --- |
| `pnpm install --frozen-lockfile` | 0 | `Scope: all 9 workspace projects`、`Already up to date`（pnpm 11.25.0，82ms） | `01-install.log` |
| `pnpm verify` | 0 | Vitest `Test Files 107 passed (107)`、`Tests 988 passed (988)`；`npm pack --dry-run` 成功（`total files: 859`）；`contracts are up to date`；`test:tz` 4 个时区各 `Test Files 2 passed (2)`、`Tests 150 passed (150)`；0 失败 | `02-verify.log` |
| `pnpm docs:check` | 0 | `docs artifacts are up to date` | `03-docs-check.log` |
| `pnpm test:docs` | 0 | `docs build time 2026-12-17T04:34:34.690Z`；`Test Files 10 passed (10)`、`Tests 202 passed (202)`；0 失败 | `04-test-docs.log` |
| `pnpm terminal:build` | 0 | `tsc -b` + `vite build` 成功 | `05-terminal-build.log` |
| `pnpm bench:data-grid:check` | 0（三次低负载复跑） | 三次均 `DataGrid benchmark check passed (tolerance 50%, mounted rows 41)`：calibration `15.5ms / 14.6ms / 14.6ms`，load_before `1.17 / 1.16 / 1.14` | `06-bench-data-grid-check-rerun{1,2,3}.log`、`06-bench-notes.md`、`benchmark-status.tsv` |
| `pnpm test:browser` | 0 | `882 passed (9.4m)`、`988 skipped`；0 失败 | `07-test-browser.log` |
| `pnpm test:visual` | 0 | `19 passed (1.2m)`、`16 skipped`；0 失败、0 图差异 | `08-test-visual.log` |
| `pnpm contracts:check` | 0 | `contracts are up to date` | `09-contracts-check.log` |
| `pnpm verify:release` | 0 | `12 passed (35.0s)`、`verify:release passed` | `10-verify-release.log` |
| `pnpm site:check` | 0 | `57 passed (1.2m)`；同时按 `/xui/` 重组站点并写入 `site-dist` | `11-site-check.log` |

- 结论：`#204` 已修复，`#202/#203` 与 `#190` 边界保持；`site:check` 的 57 项含 `tests/site/demo.spec.ts` 新增 4 项（#204，文件共 24 项）与 `tests/site/site.spec.ts` 新增 2 项（预水合偏好一致性排查）；未改 `packages/xui`，未删除/跳过测试或放宽阈值。
- 同类问题排查：`apps/docs/index.html` 全部预水合 DOM 改写逐项核对（html 属性与 CSS 回退、主题/密度标签、Live Demo 状态/覆盖、404 路径），组合验证与结果见 `REVIEW-FIXES.md` 与 `/var/tmp/xui-p5-fix-12348271/issue204-hydration-audit.json`；新增的 2 项 site 回归覆盖长延迟偏好与只读存储。
- 最终 `site:check` 重建的 `site-dist`：118 HTML、369 文件、15,984,007 字节；构建时间 `2026-12-17T04:47:15.480Z`；完整资产哈希见 `/var/tmp/xui-p5-fix-12348271/site-stats.json`。
- 性能：`PERFORMANCE.md` 与 `/var/tmp/xui-p5-fix-0be0c9c2/performance/`（采集于 `0be0c9c2` 等价产品树；`c5523a9f` 与 `12348271` 未重跑 5 轮，变更仅增加主 JS +266B、base CSS 不变，不改变测量页面首屏结构）。
- CI（产品提交 `12348271` / 文档索引头 `5bbac825`）：PR run https://github.com/xunserver/xui/actions/runs/49979174201 `verify` pass（15m21s）、`release` pass（1m58s）、`site` pass（1m49s）；push run https://github.com/xunserver/xui/actions/runs/49979164658 `verify` pass（15m7s）、`release` pass（2m12s）、`site` pass（2m57s）；两条运行均 `success`，原始元数据见 `/var/tmp/xui-p5-fix-12348271/logs/ci-run-{pr,push}.json`。

### 第六轮评审修复冻结 §8 复跑（产品提交 `a28f4f79`，2026-12-17）

在最终冻结 `a28f4f79e83f59c9f5e129cb62467ea7e74ba755` 上按 §8 顺序逐条独立执行，01–05、07–11 全部 **exit 0**、0 失败；06 单独复跑三次全部通过：

| 命令 | 退出码 | 原样通过 / 失败 / 跳过数量 | 日志（`/var/tmp/xui-p5-fix-a28f4f79/logs/`） |
| --- | ---: | --- | --- |
| `pnpm install --frozen-lockfile` | 0 | `Scope: all 9 workspace projects`、`Already up to date`（pnpm 11.25.0，117ms） | `01-install.log` |
| `pnpm verify` | 0 | Vitest `Test Files 107 passed (107)`、`Tests 988 passed (988)`；`npm pack --dry-run` 成功（`total files: 859`）；`contracts are up to date`；`test:tz` 4 个时区各 `Test Files 2 passed (2)`、`Tests 150 passed (150)`；0 失败 | `02-verify.log` |
| `pnpm docs:check` | 0 | `docs artifacts are up to date` | `03-docs-check.log` |
| `pnpm test:docs` | 0 | `docs build time 2026-12-17T06:34:31.095Z`；`Test Files 10 passed (10)`、`Tests 202 passed (202)`；0 失败 | `04-test-docs.log` |
| `pnpm terminal:build` | 0 | `tsc -b` + `vite build` 成功 | `05-terminal-build.log` |
| `pnpm bench:data-grid:check` | 0（三次复跑） | 三次均 `DataGrid benchmark check passed (tolerance 50%, mounted rows 41)`：calibration `14.8ms / 14.7ms / 14.8ms`，load_before `1.94 / 2.43 / 2.47`（另有本地评审/测试会话并行负载，如实记录） | `06-bench-data-grid-check-rerun{1,2,3}.log`、`06-bench-notes.md`、`benchmark-status.tsv` |
| `pnpm test:browser` | 0 | `882 passed (8.4m)`、`988 skipped`；0 失败 | `07-test-browser.log` |
| `pnpm test:visual` | 0 | `19 passed (1.1m)`、`16 skipped`；0 失败、0 图差异 | `08-test-visual.log` |
| `pnpm contracts:check` | 0 | `contracts are up to date` | `09-contracts-check.log` |
| `pnpm verify:release` | 0 | `12 passed (34.1s)`、`verify:release passed` | `10-verify-release.log` |
| `pnpm site:check` | 0 | `59 passed (1.1m)`；同时按 `/xui/` 重组站点并写入 `site-dist` | `11-site-check.log` |

- 结论：`#205` 已修复，`#204/#204 同类排查` 与 `#202/#203/#190` 保持；`site:check` 的 59 项含 `tests/site/demo.spec.ts` 新增 1 项逐帧回归（文件共 25 项）与 `tests/site/site.spec.ts` 新增 1 项 404 fallback 同类回归；未改 `packages/xui`，未删除/跳过测试或放宽阈值。
- 同类位置排查：`main.tsx` 的 `replaceChildren()` 与 `notFoundShell` 同步 fallback 移除均已修复；其他 `createRoot` 容器为空、`overlay.removeChild`/`link.remove()` 为局部清理、探针清理不涉及整页替换，详见 `REVIEW-FIXES.md`。
- 最终 `site:check` 重建的 `site-dist`：118 HTML、369 文件、15,984,130 字节；构建时间 `2026-12-17T06:46:03.272Z`；完整资产哈希见 `/var/tmp/xui-p5-fix-a28f4f79/site-stats.json`。
- 性能：`PERFORMANCE.md` 与 `/var/tmp/xui-p5-fix-0be0c9c2/performance/`（采集于 `0be0c9c2` 等价产品树；`a28f4f79` 未重跑 5 轮，刷新主 JS +123B、base CSS 不变，不改变测量页面首屏结构）。
- CI：推送后运行结果见 PR #165 检查页与提交状态（最终分支头含产品提交 `a28f4f79` 与本轮文档索引提交）。

## 5. 设计偏差、已知限制与剩余风险

### 设计偏差（相对需求稿）
- 未发现新增 Core API、DataGrid 引擎/公开类型、单包边界、`x-` 前缀或公开组件外观被站点覆盖的越界改动；`frozen-css.json`/`frozen-visual.json` 与基线无 diff。首页/文档/展厅按需求分布局：首页外宽 1240（内容约 1144，符合 1120–1200 目标）、阅读侧栏 248、TOC 200、正文 900、宽工作区 max 1500、header 实测约 60px（56–64 范围），由 F03 测试与 `screenshots/` 证据确认。
- AI 指南生成全文默认折叠在 `details` 内，展开后进入正常文档流，无 608px 限高面板与嵌套滚动（评审 #180/#184 已修）；说明文案已同步为正常文档流（`#193/#195`），1440×900 中英文/双主题首屏内完整显示第一条可复制指令与复制按钮（`#194`，未缩小字号）；全文仍静态 SSR、无 JS 原生展开可读，原始 Markdown/llms 链接保留，见 `REVIEW-FIXES.md`。
- 单文件 `404.html` 无 JS 时只能提供双语恢复入口（`lang=zh-CN`、约 158 文字，保留 `/components/missing/`、`/guides/missing/`、`/unknown/` 等原 URL 返回 404，不再跳首页）；有 JS 时按 path 本地化标题/内容；这是静态托管单文件限制，已实测记录（`nojs/summary.json`、`static/requests.json`、`exports/routes.json`）。`/404/` 与 `/en/404/` 另已预渲染为独立页面（200）。
- 详情页面包屑分类回链指向 `design-system/#<anchor>`（F01 映射），而非目录内分类锚点；与 B02 目录标题/标签一致并经 F05 回归验证（`tests/browser/docs-p5-f05.spec.ts`）。
- 视觉基线未重生：公开组件 `visual.spec` 基线（386 张 PNG / frozen-visual 382 条）零差异、未删图/跳测/放宽阈值；`pnpm docs:visual:evidence` 与 `pnpm terminal:visual:evidence` 分开归档。

### 已知限制与剩余风险
1. **axe 既有违规与评审处理**：F06 冻结 `3b878ba7` 的 52 页全规则扫描曾剩 8 页/12 条既有违规；评审修复后站点层可修项已消除——`design-system` 的 `landmark-unique` 已归零（#174/#175），Breadcrumb/Pagination/Toast/Skeleton 详情页全规则 axe 0 违规（#175/#176/#177/#185/#187/#188/#189），终端 `order-entry` form 移除不允许的 `role=region`（#172）。仍保留的既有项：`live-demo` 跨 iframe 同名地标（#173，axe 跨文档误报，不修并已写明依据）；公开组件问题 #170/#171/#181/#183 与 #200（Tooltip `alignmentOffset` 在 `align="center"` 下被忽略，基线一致）转 P6（未修改公开包、未加测试豁免）。
2. **性能**：`0be0c9c2` 等价产品树（`3ab04060` 仅改 Tooltip 示例/测试；`c5523a9f` 增加路由样式失败/超时与 live-demo 引导状态机及构建时间断言，`12348271` 增加水合安全接管与错误归因收窄，`a28f4f79` 移除接管前清空并延后 404 fallback 移除，均未重跑 5 轮，累计主 JS +2,229B、base CSS +785B）在空闲负载下用同脚本同条件冷暖各 5 轮复测：9 页传输体积全部低于基线（-1.2%～-6.7%），主 JS 2.23MB 低于基线 2.52MB，站点 CSS 拆为 base 145KB + 20–70KB 路由样式，请求数每页 +1（5→6，live-demo 9→10）；CLS 全部 ≤0.000276（live-demo 0.0000367）；仍有 81 个（页面×缓存×指标）条目相对基线 >10%，包括 FCP/LCP/标题可见/load 13×4 项、请求数 18 项、首次操作 5 项、TTFB 6 项（绝对差 0.1–0.3ms），集中于新增真实内容与 SSR/hydration 工作及路由拆分请求，绝对中位数 FCP cold 96–360ms。按 #82 §9 的逐项影响、原因与复验结果见 `PERFORMANCE.md` 与 `/var/tmp/xui-p5-fix-0be0c9c2/performance/`。
3. **live-demo CLS 与韧性**：F06 冻结 `3b878ba7` 为 0.0260；评审修复后用首绘前 `data-x-js` 标记与 `.x-demo-status` 预留 17em 宽度，复测 0.0000367（5/5 轮一致）；主脚本失败/阻断/延迟与 iframe 失败/空文档时显示说明、失败原因与终端直达入口并允许迟到成功替换（`#192/#197`）；第四轮 `#202` 覆盖主脚本已下载但未启动（空 200、语法错误、运行时抛错、永不完成 top-level await），失败/就绪/启动后清理 150ms 轮询 interval 与 watchdog；第五轮 `#204` 修复主脚本延迟超过 3s 看门狗后内联脚本改写 SSR 状态/失败覆盖导致迟到水合 React #418：运行时错误仅归因于主脚本 URL，内联改写标记 `data-x-client-render` 并保留 `data-x-demo-pre-status` 供客户端接管控件，`main.tsx` 不再先清空容器，而是保留旧内容直到 `createRoot` 提交新树；4s/8s 延迟、无关错误、失败覆盖后迟到主脚本均无 #418/pageerror 且最终就绪，详见 `REVIEW-FIXES.md` 与 `/var/tmp/xui-p5-fix-12348271/issue204-*`。第六轮 `#205` 修复 clientRender 接管前同步 `replaceChildren()` 导致的 14–23ms 空根空白帧（文档高度 1119→900→1119）：逐帧证据 `zeroFrameCount=0`（delayedMain 34 帧、failureOverlayLateMain 25 帧）、高度稳定（1171→1119 与 1189→1137，最小高度等于最终高度），404 fallback 改为 React 提交后再移除（blankFrames=0），详见 `/var/tmp/xui-p5-fix-a28f4f79/issue205-client-render-frames.json` 与 `REVIEW-FIXES.md`。同类排查确认主题/密度标签、html 属性、CSS 回退与 404 路径在长延迟/失败/拒存储/只读存储/偏好非默认组合下水合一致（`issue204-hydration-audit.json`）。路由样式加载失败（abort/超时）时 `#190` 边界保持当前已样式化页面并显示 `role="alert"` 提示与重试，重试成功后再进入目标页，不渲染未样式化目标页。
4. **覆盖边界**：全量 2 语言×2 主题×3 密度×7 视口×全部 114 路由的穷举矩阵未执行；需求验收第三轮在 `0be0c9c2` 复验 4/4 分派单已修、84 次直载矩阵、44 组页头几何、28 次无 JS、114 路由×3 视口 342 次加载、98 详情 axe 全部通过并新建 `#201`（已在 `3ab04060` 修复）；代码评审第四轮在 `3ab04060` 新建 `#202/#203`（已在 `c5523a9f` 修复），并在 `c5523a9f` 上以跨时区固定时钟复验构建时间断言、以站点与 docs 预览采集 `#202` 与 `#190` 边界实图；第五轮代码评审在 `c5523a9f` 新建 `#204`（已在 `12348271` 修复），并在 `12348271` 上采集 4s/8s 延迟、无关错误、内联失败覆盖后迟到主脚本实图/JSON 与预水合同类问题排查 JSON；第六轮代码评审在 `12348271` 新建 `#205`（已在 `a28f4f79` 修复），并在 `a28f4f79` 上采集 clientRender 接管逐帧 `#root`/高度数据、失败覆盖迟到主路径与 404 fallback 同类排查 JSON/截图；独立测试在 `9199af8e` 执行 11 代表路由×2 语言×2 主题×7 视口=308 页次主矩阵（22 个 `#198` 失败已在 `07da4f27` 修复并回归）+ 全部 114 路由静态/禁 JS、98 详情、98 Markdown/134 TSX 比对；历史 F06 证据（`3b878ba7`）为 28 页×2×2×3 视口 336 张（14.3%）、额外 21 张、CP05 114 张、无 JS 122 路由、axe 52×2、对比度 272 样本；性能复测为 90 次导航。未覆盖清单与并行负载遗留（benchmark `framePublishMs`、终端视觉 `order-entry` 哈希碰撞各一次，以及第四轮 DataGrid 基准在并行负载下首次超阈值、低负载三次复跑通过；第五轮 benchmark 低负载三次复跑均通过；第六轮 benchmark 三次复跑均通过但 load average 1.94–2.47）列在 `ACCEPTANCE.md` 与 `logs/`，未把未测组合写成通过。
5. **示例占位锚点与懒挂载场景锚点（#199 已处理）与 Tooltip 示例（#201 已处理）**：历史 `3b878ba7` 导出中的 `#workspace`/`#strategies`/`#components`/`#risk`/`#audit` 等示例与展厅 Breadcrumb 占位片段已改为指向真实 `#main` 目标；P4 Grid 的 5 个懒挂载场景锚点（`#grid-basic`…`#grid-manual`）在挂载前/无 JS 时提供静态锚点目标，当前静态扫描无缺失片段目标；Tooltip alignment 示例 `Offset` 已改为 `align="start"` + `alignmentOffset={24}`（触发器/提示框同宽 140px），并同步中英文说明，实际相对 `Center` 偏移约 24.0–24.15px（声明 24px）；公开组件 `align="center"` 下 `alignmentOffset` 不生效的根因仍按 `#200` 转 P6。
6. **未发布 npm**：仓库版本 1.0.0-rc.1 未发布；registry latest/rc 仍为 1.0.0-rc.0；`pnpm verify:release` 已验本地打包消费者。PR 未合并，#53 保留。

## 6. 三类评审与独立测试入口

### 需求验收评审
- 起点：[ACCEPTANCE.md](ACCEPTANCE.md) 的 23 行矩阵与历史问题/演示记录，随后按 `SCREENSHOTS.md` 看主页、目录、CP05、四指南、design-system、live-demo 与 404。
- 复现地址：冻结版本 `site-dist` 用 `pnpm site:preview` 在 `http://127.0.0.1:4192/xui/` 与 `/xui/en/`；不要用工作树当前 `apps/docs/dist` 根 base 代替组装站。
- 主线：`f05-selfcheck-3b878ba7/flows/` 有 4 路（mouse/keyboard × zh/en）12 步截图；可在浏览器按 `/xui/` 与 `/xui/en/` 重走首页→目录搜 Button→详情试用→复制比源→API→主题/密度→同页切语言→安装指南→Playground→终端；360/390 窄屏与 200% 证据见 `operations/`、`screenshots/`、`nojs/`。
- 计时说明：F05 自查记录的是确定性主线流程与结果，不是真人 30 秒可用性统计；未给出样本达标比例（需求稿未给统计门槛）。
- 独立黑盒复验（`9199af8e`）：`/var/tmp/xui-p5-independent-9199af8e/REPORT.md` 含 23 组验收、历史问题、P4 A–D、308 页次矩阵与干净检查结果；`#198/#199` 已在 `07da4f27` 修复并由 `tests/browser/docs-p5-review-r2.spec.ts` 回归，`#200` 转 P6。需求验收第三轮复验（`0be0c9c2`）：`/var/tmp/xui-p5-review-req-0be0c9c2/REPORT.md` 分派 4 单（`#191–#194`）全部已修复，冒烟无新问题，仅新建 `#201`（已在 `3ab04060` 修复并由 `tests/browser/docs-overlays.spec.ts` 回归）。

### UI 与交付评审
- 同状态前后对照：`baseline/screenshots/`（906f41f7，357 张）与 `screenshots/`（冻结版本，357 张）同名同条件（28 页 ×2 语言×2 主题×3 视口 default 336 + extra 21）；新增 `/404/`、`/en/404/` 独立页无旧图，使用冻结版本 404 证据并说明原因。
- 重点质量：`cp05/` 19 组件 × zh-dark/en-light × preview/source/API 共 114 张；`operations/` 12 张窄屏关键操作（390/320 移动菜单+搜索、目录搜索、源码展开、Dialog 打开、DataGrid 样例、404 搜索、Playground 控件、Live Demo 窄屏说明等）；`f05-selfcheck-3b878ba7/visual-evidence-docs/`（22）与 `visual-evidence-terminal/`（61，含 company 主题/密度）分开。
- 偏差/限制/性能入口：本 README 第 5 节、`PERFORMANCE.md`、`ACCESSIBILITY-STATIC.md`；视觉测试 `pnpm test:visual`（公开组件期望不变）。

### 代码与回归评审
- 起点：当前冻结 `git diff 906f41f75bed6276a2c315772302c5060f478bd9..a28f4f79e83f59c9f5e129cb62467ea7e74ba755 --stat`（`3b878ba7`/`9199af8e`/`0be0c9c2`/`3ab04060`/`c5523a9f`/`12348271` 区间保留为历史），重点看 `apps/docs/src/`（含 `routeStyles.ts`、`App.tsx`、`main.tsx`、`styles.css`、`pages/DemoPage.tsx`、`pages/reading/`、`showcase/`、`index.html`）、`scripts/docs/prerender.mjs`、`docs/components/examples/`（含 `tooltip/alignment.tsx`）及其生成物与 `tests/docs/build-time.test.ts`、`tests/browser/docs-p5-*.spec.ts`、`tests/browser/docs-overlays.spec.ts`、`tests/site/*`。
- 机器契约与静态差集：`exports/diff-summary.json`、`ROUTES-ANCHORS.md`、`static/*`、`contracts` 日志；所有 114 生成路由/134 示例/0 删除路由与锚点已核对；`pnpm contracts:check` 与 `frozen-css.json`/`frozen-visual.json` 未变。
- CI：此前 `0be0c9c2`/文档提交 `2944abfe` 的 PR run https://github.com/xunserver/xui/actions/runs/49889556943 与 push run 49889544385、`3ab04060`/`18e51da8` 的 PR run https://github.com/xunserver/xui/actions/runs/49914464068 与 push run 49914450947 的 `verify`/`release`/`site` 全部通过；第四轮冻结 `c5523a9f` 的 PR run https://github.com/xunserver/xui/actions/runs/49964450784（`verify` 14m41s、`release` 2m24s、`site` 2m31s）与 push run https://github.com/xunserver/xui/actions/runs/49964441265（`verify` 15m28s、`release` 2m2s、`site` 2m10s）全部通过；第五轮冻结 `12348271`（文档索引头 `5bbac825`）的 PR run https://github.com/xunserver/xui/actions/runs/49979174201（`verify` 15m21s、`release` 1m58s、`site` 1m49s）与 push run https://github.com/xunserver/xui/actions/runs/49979164658（`verify` 15m7s、`release` 2m12s、`site` 2m57s）全部通过；其后文档索引更新的 CI 结果见 PR #165 检查页与提交状态。F06 原冻结 `3b878ba7` 的历史 runs 为 49779015889 / 49779021215；本地日志见第 4 节与最终复跑章节。

### 独立测试入口（同 SHA 黑盒）
1. 干净 checkout 产品冻结 `a28f4f79e83f59c9f5e129cb62467ea7e74ba755`（或含 `docs/release/p5/` 索引的后续分支 head，产品树相同）；`pnpm install --frozen-lockfile`；按 §8 依次 `pnpm verify`、`pnpm docs:check`、`pnpm test:docs`、`pnpm terminal:build`、`pnpm bench:data-grid:check`、`pnpm test:browser`、`pnpm test:visual`、`pnpm contracts:check`、`pnpm verify:release`、`pnpm site:check`（benchmark 在低负载下单独复跑三次）。
2. `pnpm site:build` 后 `pnpm site:preview` 访问 `/xui/` 与 `/xui/en/`；复走主线并核对 `/guides/ai/` 文案/首屏指令与展开正常文档流、站内跨布局跳转首帧样式（延迟路由 CSS 1200ms）与 abort/超时失败提示与重试（`#190` 边界）、`/live-demo/` iframe 与主脚本/iframe 失败回退（含主脚本空 200/语法错误/运行时抛错/永不完成 top-level await 的 `data-x-js=failed`、回退可见、轮询清理）、主脚本延迟 4s/8s 越过看门狗后到达（无 React #418/pageerror，最终就绪；延迟期无关错误不误判；内联失败覆盖后迟到主脚本安全替换，`#204`）、`/components/missing/` 与 `/en/components/missing/`（404 保址）、`/404/` 与 `/en/404/` 独立页、`/xui/demo/?static=1`；核对 `/xui/components.json`、`/xui/llms.txt`、`/xui/llms-en.txt`、`/xui/docs/components/*.md`、`/xui/docs/examples/**/*.tsx` 的 MIME/正文/点击行为；另可在跨 UTC 日/跨时区固定时钟下验证 `tests/docs/build-time.test.ts`（`#203`）。
3. 在断脚本（禁 JS）、断字体/资源、拒存储、慢脚本、无缓存与暖缓存、320/390/768/1024/1280/1920、200% 缩放与三主题条件下重测；与环境矩阵一致的证据路径见 `SCREENSHOTS.md`/`ACCESSIBILITY-STATIC.md`/`PERFORMANCE.md`。
4. 证据目录 `/var/tmp/xui-p5-f06-evidence-3b878ba7/` 中所有文件可按 `MANIFEST.sha256` 校验；独立测试如发现缺陷，按任务书流程回到对应任务修复并重新冻结，不复用旧版本的通过结果。
