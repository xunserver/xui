# P5 逐项验收记录（产品提交 `a28f4f79`）

> **当前状态（2026-12-17，最终评审修复冻结 `a28f4f79`；上一冻结 `12348271`（第五轮），更早 `c5523a9f`（第四轮）、`3ab04060`（第三轮）、`0be0c9c2`（第二轮）与 `9199af8e`（首轮），F06 冻结 `3b878ba7`，基线 `906f41f7`）**
>
> 本文件逐项记录 23 组验收、历史问题与 P4 演示的结论与证据来源；每项都注明证据对应的提交，未重新采集的旧证据不作为当前冻结的独立通过依据。
> - **当前冻结产品提交**：`a28f4f79e83f59c9f5e129cb62467ea7e74ba755`（`feat/p5-site`，2026-12-17，PR #165，未合并、未发布 npm）。第六轮代码评审 `#205`（Live Demo 迟到主脚本走 clientRender 接管时同步 `replaceChildren()` 清空 #root 造成 14–23ms 空根与整页空白帧；404 fallback 同样在 React 提交前移除）已修复：移除接管前同步清空、旧内容保持到 `createRoot` 提交新树，404 fallback 等 React 提交后再移除；逐帧回归断言 #root 每帧非空、高度稳定。第五轮 `#204` 晚到水合安全接管与预水合排查、第四轮 `#202/#203` 与 `#190` 边界、第三轮 `#201`、第二轮 `#190–#199`（`#191/#195/#196/#197` 为重复单）与首轮 `#166–#189` 保持；`#200` 属公开组件层转 P6。逐单见 [REVIEW-FIXES.md](REVIEW-FIXES.md)。
> - **当前冻结验证**：完整 §8 逐条结果见 `README.md` 的「第六轮评审修复冻结 §8 复跑」及 `/var/tmp/xui-p5-fix-a28f4f79/logs/`（01–05、07–11 串行 exit 0；06 benchmark 三次单独复跑全部通过，calibration 14.8/14.7/14.8ms，load 1.94–2.47 如实记录）；性能见 [PERFORMANCE.md](PERFORMANCE.md) 与 `/var/tmp/xui-p5-fix-0be0c9c2/performance/`（`0be0c9c2` 等价产品树）；逐单实图与观察值：`#205` 逐帧证据与 404 同类排查在 `/var/tmp/xui-p5-fix-a28f4f79/`，`#204` 与预水合排查在 `/var/tmp/xui-p5-fix-12348271/`，`#202`、`#190` 边界在 `/var/tmp/xui-p5-fix-c5523a9f/`，`#201` 在 `/var/tmp/xui-p5-fix-3ab04060/`，`#190–#200` 首轮在 `/var/tmp/xui-p5-fix-0be0c9c2/`。新增回归测试：`tests/site/demo.spec.ts` 新增 1 项逐帧 `#root`/高度稳定回归（文件 25 项，失败覆盖测试同时加入逐帧断言）；`tests/site/site.spec.ts` 新增 1 项 404 fallback 直到 React 提交才移除回归；此前 `#204` 4 项、`#202` 5 项、`#192/#197` 4 项及 `docs-p5-review-r2`/`docs-overlays`/`build-time` 回归保持。
> - **独立黑盒复验（针对 `9199af8e`，证据根 `/var/tmp/xui-p5-independent-9199af8e/`）**：`REPORT.md` 记录 23 组验收 22 通过、1 失败（SH01 英文 1024 页头重叠 `#198`），历史问题 #64/#65/#68/#69/#70 通过、#71 部分失败（示例 `align="center"` 偏移 `#200/#201`），并新建 `#198/#199/#200`。`#198/#199` 已在 `07da4f27` 修复；`#200` 经判定为公开组件 `packages/xui` 行为（基线源码一致），未改公开包，转 P6。
> - **需求验收第三轮复验（针对 `0be0c9c2`，证据根 `/var/tmp/xui-p5-review-req-0be0c9c2/`）**：`REPORT.md` 记录分派 4 单（`#191/#192/#193/#194`，含重复单）4/4 已修复；84 次直载矩阵、44 组页头几何、28 次无 JS、114 路由×3 视口 342 次加载、98 详情页 axe 均无新问题；新建应修 `#201`（Tooltip alignment Offset 示例写 `align="center"` + `alignmentOffset={24}` 实际只差 0.23px，站点示例层可修）。`#201` 已在最终冻结 `3ab04060` 修复：示例改为 `align="start"` + `alignmentOffset={24}`（触发器与提示框同宽 140px），实测相对 Center 偏移约 24.0–24.15px（zh/en×双主题×1440 与 390），相对 Start 左缘 24–24.88px；`#200` 公开组件层根因仍转 P6。
> - **首轮评审修复（`9199af8e`）**：`#166–#189` 的修复与回归见 [REVIEW-FIXES.md](REVIEW-FIXES.md)；代码/需求/UI 复验证据保留在 `/var/tmp/xui-p5-review-code-9199af8e/` 与 `/var/tmp/xui-p5-review-req-9199af8e/`；该轮确认 `#190–#197` 新单（已在本轮处理）。
> - **历史证据适用性**：`E = /var/tmp/xui-p5-f06-evidence-3b878ba7/` 的 336+21 张截图矩阵、CP05 114 张、无 JS 122 路由、静态直取、对比度 272 样本、52 页 axe 扫描均采集于 `3b878ba7`，未全部重采；它们仅用于本轮修复未改动的页面/状态作历史对照，涉及 `#179/#180/#184/#190–#205` 的页面、状态与锚点以当前冻结的新证据与回归测试为准（`#190` 两个边界、`#202` live-demo 与 `#203` 构建时间验证见 `/var/tmp/xui-p5-fix-c5523a9f/`；`#204` 水合接管与预水合排查见 `/var/tmp/xui-p5-fix-12348271/`；`#205` 接管逐帧无空白与 404 fallback 同类排查见 `/var/tmp/xui-p5-fix-a28f4f79/`）。旧 `3b878ba7` 计数（`test:browser 856 passed/975 skipped`、`site:check 41` 等）仅保留在历史语境中，当前计数见 `README.md`。

## 覆盖口径与总览

- **23 组验收**：在独立复验 `9199af8e` 时 22 通过、SH01 失败（`#198`，英文 1024 页头重叠，共 22 个矩阵点）；`#198` 已在 `07da4f27` 修复（并入 `0be0c9c2`）并由回归测试覆盖中英文×双主题×1024/1280/200%（另 980/1100 邻近宽度）。`#199`（建议）已修；第三轮需求验收在 `0be0c9c2` 复验分派 4 单 4/4 通过、冒烟无新问题（84 次直载、44 组页头、28 次无 JS、342 次全路由加载、98 详情 axe），仅新建 `#201`（Tooltip alignment Offset 示例不真实）已由 `3ab04060` 修复并由 `docs-overlays.spec.ts` 回归（真实 24px 偏移）。`#200`（公开组件 `alignmentOffset` 在 `align="center"` 下的语义）保持转 P6；其余未测组合不计通过。
- **完整组合目标**：2 语言 × 2 官方主题 × 3 密度 × 7 视口 = 84 配置/页（另 200% 与终端 company）。对截图目录的 28 个页面，完整组合为 28×84=2352 页次。
- **当前覆盖口径**：
  - 独立测试主矩阵（`9199af8e`，`/var/tmp/xui-p5-independent-9199af8e/`）：11 个代表路由 × 2 语言 × 2 主题 × 7 视口（1920/1440/1280/1024/768/390/320，default）= **308 页次**，286 通过、22 失败全部为 `#198`（已在 `07da4f27` 修复，并入 `0be0c9c2`）；另 5 页面 × 2×2×3 密度 × 1440/390、6 页面 × 2×2 的 200% 缩放，以及全部 114 路由静态/禁 JS 读取、98 详情页、98 Markdown/134 TSX 直取比对。
  - 历史 F06 截图矩阵（`3b878ba7`，`E(3b878ba7)/screenshots/`）：28 页面 × 2 语言 × 2 主题 × 3 视口（1440/390/320，default）= **336/2352 = 14.3%**；额外视口/密度/200% **21 张**；CP05 **114 张**；窄屏操作 **12 张**；无 JS **122 路由** + 22 张；对比度 **272 样本**；主流程 **48 张**。这些数据保留为未改版页面与视觉回归的历史基线，采集提交为 `3b878ba7`。
  - 当前冻结 `a28f4f79` 自动化（原样结果见 `README.md`）：`pnpm verify` 988 tests passed；`pnpm test:docs` 202 passed；`pnpm test:browser` 882 passed / 988 skipped（8.4m）；`pnpm test:visual` 19 passed / 16 skipped（0 图差异）；`pnpm site:check` 59 passed（1.1m）；`pnpm verify:release` 12 passed（34.1s）；`pnpm bench:data-grid:check` 三次单独复跑均通过（calibration 14.8/14.7/14.8ms，mounted rows 41，load 1.94–2.47）。测试日志在 `/var/tmp/xui-p5-fix-a28f4f79/logs/`。
  - 性能（`0be0c9c2` 等价产品树，空闲负载，冷暖各 5 轮共 90 次导航；`3ab04060` 仅改 Tooltip 示例/测试，`c5523a9f`、`12348271` 与 `a28f4f79` 仅增加路由样式失败/超时、live-demo 引导/水合接管/根替换顺序与构建时间断言，未重跑 5 轮）：9 页传输体积全部低于基线（-1.2%～-6.7%），请求数每页 +1（路由 CSS 拆分）；81 项时延/请求指标相对基线 >10%，逐项影响、原因与复验见 `PERFORMANCE.md`；CLS 全部 ≤0.000276。
- **未覆盖清单与残余风险（未验证，不计通过）**：
  1. 28 个截图页面的其余 67 个组合/页（768×1024、1024×768、1280×800、1920×1080 × 全部密度×语言×主题；以及 390/320/1440 下的 compact/comfortable 全组合）未逐页穷举；`a28f4f79` 未重跑独立测试的 308 页次主矩阵或需求验收 84 次直载矩阵，仅对 `#205`、`#204`、`#202/#203`、`#190` 边界、`#201` 与相关既有规格复跑。
  2. 非 CP05 的其余 30 个详情页未逐页保存 7 视口×3 密度全页截图；其路由/SSR/示例运行/静态内容由 `docs-p5-r02.spec.ts`、`docs.spec.ts`、独立测试 98 详情页与 `exports/`/`nojs/` 覆盖。
  3. 200% 缩放未对全部页面截图（历史证据仅首页、DataGrid 详情、installation 3 页；当前 `#198` 回归覆盖 720×450@DPR2 的页头；R02/R04/F03 自动化断言补充）；非 Chrome 浏览器/真机移动端/触摸设备未实测（本环境仅 Chromium desktop headless）。
  4. 真实托管/CDN MIME、真实用户 30 秒任务计时与用途复述统计未做（本地 `site:preview` 已测；无统计门槛，不虚构达标率）。
  5. 终端 `company` 皮肤只在 terminal 视觉证据/测试中验证，文档站主题只有两官方主题。
  6. 并行负载下失败、单独复跑通过的项记为遗留，留上线前干净环境复核：独立测试曾记录 `pnpm bench:data-grid:check` 的 `framePublishMs` 超阈值（`0.0418 > 0.0252 × 1.5`）与终端视觉 `order-entry` 的 `default/submitting` 截图哈希碰撞（单测复跑通过）；第四轮在 `c5523a9f` 上 `pnpm bench:data-grid:check` 首次在全量运行并行负载（load average ~5.34）下 `sortMs: 4.2297 > 2.0237 × 1.5` 失败，低负载（load average 1.26–1.36）单独复跑三次全部通过（calibration 14.6/14.6/14.7ms，mounted rows 41），原样日志保留在 `/var/tmp/xui-p5-fix-c5523a9f/logs/`；第五轮 `12348271` 按任务要求在低负载（load average 1.14–1.17）单独复跑三次全部通过（calibration 15.5/14.6/14.6ms，mounted rows 41，日志 `/var/tmp/xui-p5-fix-12348271/logs/06-bench-data-grid-check-rerun{1,2,3}.log`）；第六轮 `a28f4f79` 三次单独复跑全部通过（calibration 14.8/14.7/14.8ms，mounted rows 41；期间另有本地评审/测试会话并行，load average 1.94–2.47，如实记录，日志 `/var/tmp/xui-p5-fix-a28f4f79/logs/06-bench-data-grid-check-rerun{1,2,3}.log`）；本文件与 `PERFORMANCE.md` 的最终冻结复测均在低负载下完成。

## 23 组逐项记录

> 每条「判定」= 已测配置通过；「未验证」列出未测组合；N/A 仅在合同不适用时给出依据。

### H01 首页首屏
- URL：`/xui/`、`/xui/en/`；配置：zh/en × dark/light × default × 1440×900、1280×800、390×844（另 320/768/1024/1920/200% 截图与 overflow 断言）。
- 步骤/实际：检查无全量侧树、品牌导航（组件/文档/Playground/实例/GitHub）、语言/主题/密度/AI/manifest；H1「为精密交互而设计 / Built for precision.」、副标题、3 个同语言真实 CTA；1440/1280 首屏同见标题/说明/CTA/工作台预览核心且 CTA 不裁切；390 单列 CTA 完整；键盘与新标签可操作；禁 JS 仍有文案/链接。
- 证据：`tests/browser/docs-p5-b01.spec.ts`（1440/1280、390、CTA、noJS/断载/字体阻断测试）；`E(3b878ba7)/screenshots/{zh,en}/{trading-dark,trading-light}/home--1440x900.png` 等；`E(3b878ba7)/f05-selfcheck-3b878ba7/flows/`；`E(3b878ba7)/nojs/zh-home.png`、`en-home.png`。
- 判定：**通过**（已测配置）。未验证：完整 84 组合×首页（尤其非 1440 的其余视口×compact/comfortable×双语双主题）。

### H02 首页交互预览与 HomeForm
- URL：`/xui/`、`/xui/en/`；配置：zh/en × dark/light × default × 1440/1280/390（+ 关键操作截图）。
- 步骤/实际：工作台可选行、切 Tabs、开关/合法菜单；预览随页面主题/密度变化；DataGrid 预览默认暂停、应用自管更新；HomeForm 空/非法邮箱显示错误并聚焦输入，合法仅在示例中保存且无外部请求。
- 证据：`tests/browser/docs-p5-b01.spec.ts`（workbench、HomeForm、DataGrid preview、theme/density）；`E(3b878ba7)/screenshots/.../home--*.png`；`E(3b878ba7)/operations/narrow-*.png`。
- 判定：**通过**。未验证：所有语言×主题×密度×视口的完整交互组合手动矩阵。

### H03 首页摘要至页脚
- URL：`/xui/`、`/xui/en/`；配置：zh/en × dark/light × default × 1440/390 及响应式截图。
- 步骤/实际：摘要数字与 manifest 动态一致（Core 48、官方主题 2、密度 3、DataGrid 1.0.0-rc.1 beta、版本/阶段、npm latest 1.0.0-rc.0、未发布说明、构建时间/来源/源哈希/更新日期）；五组精选真实控件与文档链接；Grid 预览与终止入口；局部双主题/三密度对照；AI 产物链接与可复制指令；快速开始与 G01 同源（共享 `site-facts`，无 `theme.css` 安装残留）；页脚含全部主入口/GitHub/AI/JSON/llms/Markdown。
- 证据：`docs-p5-b01.spec.ts`（summary facts、quick start、theming、highlights、AI、noJS、overflow 320–1920）；`E(3b878ba7)/operations/install-facts.json`；`E(3b878ba7)/screenshots/.../home--*.png`；F01 `tests/docs/{facts,install-snippets,build-time}.test.ts`；`#203` 更新后 `tests/docs/build-time.test.ts` 在跨 UTC 日/跨时区构建 `2026-12-18T00:05:00.000Z` 上 4 passed（中英文首页 `home-fact-build` 一致、client bundle 一致、机器文件无构建时间戳），证据 `/var/tmp/xui-p5-fix-c5523a9f/cross-day/`；`#205` 同类 404 fallback 修复后 `tests/site/site.spec.ts` 新增回归确认 fallback 在 React 提交前保持可见（无空根空白帧），证据 `/var/tmp/xui-p5-fix-a28f4f79/issue205-client-render-frames.json`。
- 判定：**通过**。未验证：三密度×全视口首页全页矩阵（仅 zh/dark 1440 compact/comfortable 额外截图 + 主题样板块三密度断言）。

### H04 首页冷启动、禁 JS、阻断字体/图片与 hydration
- URL：`/xui/`、`/xui/en/`；配置：zh/en × dark × 1440（noJS/断载/慢脚本/禁存储）。
- 步骤/实际：核心文案与链接在禁 JS、阻断主 bundle、阻断字体时仍可见可点；无大块空白/强制动画；reduced-motion 无运行动画；慢脚本/存储拒绝无 hydration 错误；本地 `site:preview` 与同版本消费者 CSS 对照通过。
- 证据：`docs-p5-b01.spec.ts`（blocked client bundle、blocked webfonts、noJS、reduced motion）；`E(3b878ba7)/nojs/`（122 路由）；`E(3b878ba7)/contracts`/`tests/architecture/no-xui-prefix.test.ts`；F05 `docs-p5-f03.spec.ts` 首绘/主题标签；`#202` 补充 Live Demo 主脚本已下载但未启动（空 200/语法错误/运行时抛错/永不完成 top-level await）时的回退说明/终端入口与轮询清理回归（`tests/site/demo.spec.ts` 5 项，证据 `/var/tmp/xui-p5-fix-c5523a9f/issue202-*`）；`#204` 补充主脚本延迟超过 3s 看门狗后 4s/8s 到达仍无水合 #418 且最终就绪、延迟期无关错误不误判、内联失败覆盖后迟到主脚本安全替换（`tests/site/demo.spec.ts` 4 项，证据 `/var/tmp/xui-p5-fix-12348271/issue204-live-demo-late-hydration.json` 与 `issue204-hydration-audit.json`）。
- 判定：**通过**（独立复验 `9199af8e` 复核阻断主脚本下首页/详情/AI/Playground/404 静态正文可读；`c5523a9f` 的同类阻断与 `#202` 主脚本未启动失败态、`12348271` 的 `#204` 晚到水合安全接管由 `tests/site/demo.spec.ts` 与 §8 回归覆盖）。未验证：真实慢网/离线 CDN 与图片拦截（首页关键内容无远端图片依赖；字体/脚本拦截已测）。

### SH01 全站导航顶栏
- URL：全站模板（首页、目录、详情、指南、design-system/live-demo、404）；配置：zh/en × dark/light × default × 1440/1280/1024/768/390/320 + 200% 缩放。
- 步骤/实际：品牌与主导航入口一致；偏好控件可发现；`aria-current`、hover/focus 焦点可见；窄屏菜单按钮可键盘开关、Escape 关闭还焦、无重叠横滚；每个路由 title/lang 更新；Ctrl/Cmd 等原生修饰键链接保留；`--docs-header` 实时同步；`#198` 修复英文页头在 1024×768 下 GitHub 与 AI guide 重叠 19.6px 的问题：961–1100px 使用紧凑间距/内边距保持单行不重叠、无页面横滚。
- 证据：`tests/browser/docs-p5-review-r2.spec.ts`（`#198` 中英文×双主题×1024×768/1280×800/200% 与 980/1100 邻近宽度页头不重叠回归）；`docs-p5-f03.spec.ts`（layout/title/aria-current/header/footer/mobile/320-390/200%）；`docs-p5-b01.spec.ts`；独立测试报告 `/var/tmp/xui-p5-independent-9199af8e/REPORT.md`（`9199af8e` 上唯一失败即 `#198`，已在本轮修复）；`/var/tmp/xui-p5-fix-0be0c9c2/issue198-header.json` 与实图；历史截图 `E(3b878ba7)/screenshots/`、`E(3b878ba7)/operations/`。
- 判定：**通过**（`#198` 修复后回归覆盖中英文、双主题、1024/1280/200% 及 980/1100 邻近宽度；独立测试 `9199af8e` 的 308 页次主矩阵中 22 个失败已由该回归关闭，未在 `0be0c9c2` 重跑整张 308 页次矩阵）。未验证：全部 114 路由 × 7 视口×3 密度视觉矩阵。

### SH02 文档侧栏直开 Tooltip、VisuallyHidden、DataGrid 与独立滚动
- URL：`/xui/components/tooltip/`、`visually-hidden/`、`data-grid/`、`/xui/guides/*/`；配置：zh/en × dark/light × default × 1280/1440/390。
- 步骤/实际：概览/实例/目录/Playground/搜索/指南/分类/AI 链接可达；当前项滚动可见且不移动页面；侧栏独立滚动不重置；长名与 beta 徽标不挤压；移动选择后收起；无 JS 有原生导航/入口；DataGrid 详情侧栏仅一个当前组件链接和一个指南链接。
- 证据：`docs-p5-f03.spec.ts`（deep links、DataGrid sidebar、mobile menu、narrow menu/footer/search）；`docs-p5-b02.spec.ts` 无 JS 目录；`docs-p5-r04.spec.ts` 指南无 JS；`E(3b878ba7)/operations/lazy-grid-anchors.json`。
- 判定：**通过**。未验证：非列出的 Deep link 长侧栏滚动在全部 49 详情页的逐页手测（F03 测试覆盖代表性 slug；Nav 数据驱动一致）。

### SH03 Nav 与目录搜索
- URL：任意阅读页侧栏 `docs-nav-search` 与 `/components/`、`/en/components/` 的 `catalog-search`，404 搜索；配置：zh/en × dark/light × default × 1440/390/320 及键盘。
- 步骤/实际：可访问名称存在；Button/按钮/DataGrid/表格/tooltip/大小写/首尾空格/无匹配/清除/计数/分组保持；精确子路径 `@xunserver/xui/data-grid` 匹配且不误配截短/多余后缀；方向键/Enter/Escape 还焦；Nav 与页面搜索独立；路由/语言/关闭移动菜单清空 Nav 搜索。
- 证据：`tests/browser/docs-p5-b02.spec.ts`；`docs-p5-f03.spec.ts`（search、narrow menu search independence）；`tests/docs/search.test.ts`；`tests/site/site.spec.ts`（missing search）；`E(3b878ba7)/operations/narrow-390-zh-catalog-search-button.png`、`E(3b878ba7)/operations/narrow-390-zh-home-mobile-menu-search.png`。
- 判定：**通过**。未验证：完整 7 视口×3 密度搜索交互组合（键盘/清除/无结果主要在 1440/390/320 测）。

### SH04 详情锚点、TOC、前后退、语言切换与收纳
- URL：`/xui/components/<slug>/`、`/xui/guides/<slug>/`、`#examples/#when-to-use/#notes/#api/#theming/#accessibility/#related`、R02/R04 新锚点；配置：zh/en × dark/light × default × 1440/1280/1024/390/320/200%，目标 hash 直开。
- 步骤/实际：单 H1；旧锚点与新锚点均存在；吸顶头下方留白计算正确（`--docs-header + --x-space-4`）；TOC 活动段随滚动/hash 更新，末段高亮；后退/前进/语言切换后定位正确；空间不足时目录收为页内入口；懒挂载 grid 场景锚点直开与点击均挂载并落在 header 下。
- 步骤/实际（补充 #199）：组件示例与展厅 Breadcrumb 的占位片段链接已指向真实 `#main` 目标；Playground 懒挂载 Grid 场景在无 JS/挂载前也保留 `#grid-basic`…`#grid-manual` 静态锚点目标，直开与无 JS 子导航均可达。
- 证据：`tests/browser/docs-p5-review-r2.spec.ts`（`#199` 片段链接与无 JS 子导航目标）；`docs-p5-f03.spec.ts`；`docs-p5-r02.spec.ts`；`docs-p5-r04.spec.ts`；`docs-p5-b03.spec.ts`；独立测试 `9199af8e`（SH04 通过，并指出示例占位片段问题 `#199`，已在 `07da4f27` 修复，并入 `0be0c9c2`/最终冻结 `3ab04060`）；历史证据 `E(3b878ba7)/operations/lazy-grid-anchors.json`、`E(3b878ba7)/exports/anchors.json`；新证据 `/var/tmp/xui-p5-fix-0be0c9c2/issue199-anchors.json`。
- 判定：**通过**（`#199` 已修并回归）。未验证：全部 114 路由的每一条 hash 在全部 84 组合下逐一视觉测量（当前覆盖测试列出的代表性/新增/旧锚点与全部 SSR 存在性）。

### SH05 偏好、刷新、存储异常、首绘、局部 scope、输入/滚动保留与地标
- URL：`/xui/`、`/components/field/`、`/guides/theming/`、`/design-system/` 等；配置：zh/en × dark/light × default/compact/comfortable × 1440/390。
- 步骤/实际：切主题不重挂示例（输入/展开 details 保留）；密度真实影响控件高度；局部 scope 独立且不写全局偏好；刷新恢复偏好；存储被拒回退默认、慢脚本不改错色；主题静态标签与 `html[data-x-theme]` 一致；skip link、landmarks、原生链接、焦点样式完整；axe 无新增违规（见 ACCESSIBILITY-STATIC）。
- 步骤/实际（补充 #190/#191/#192、第四轮 #190 边界/#202 与第五轮 #204）：站内跨布局类型/同布局路由跳转在目标路由 CSS 延迟 1200ms 时保持旧页可见、目标首帧即带样式，直开/刷新同样样式就绪；路由样式表请求 abort 时先带 cache-busting 参数重试一次，仍失败则保持当前已样式化页面与 URL 并显示 `role="alert"` 提示与重试按钮，不渲染未样式化目标页；路由样式请求挂起时单次 2500ms 客户端超时，两次尝试后进入相同提示且导航不永久挂起，恢复后重试成功进入目标页；主脚本失败/阻断/延迟/下载后未启动时 live-demo 保留说明与终端入口，终端 iframe 失败时显示失败原因与直达链接并允许迟到成功替换，首绘布局稳定（CLS ≤0.000276），失败/就绪后清理轮询 interval 与 watchdog；`#204` 修复主脚本延迟超过 3s 看门狗后内联状态/覆盖改写与迟到水合冲突：4s/8s 延迟、无关错误事件、失败覆盖后主脚本迟到均无 React #418/pageerror 且最终就绪；主题/密度内联恢复在长延迟、只读存储、拒存储、非法偏好、偏好非默认与主脚本阻断组合下水合一致（新增 `tests/site/site.spec.ts` 2 项）。
- 步骤/实际（补充第六轮 #205）：clientRender 接管全过程逐帧采样 `#root.childElementCount` 与文档高度，任何一帧 `#root` 均非空且高度不塌落；旧内容保持到 `createRoot` 提交新树，失败覆盖迟到主脚本路径同样无空白帧；404 fallback 在 React 提交前保持可见。
- 证据：`tests/browser/docs-p5-review-r2.spec.ts`（路由样式首帧与直载，第四轮新增 `#190` abort 重试/回退提示与超时回退）；`tests/site/demo.spec.ts`（live-demo 失败/延迟/首绘、`#202`、`#204` 与 `#205` 逐帧回归）；`tests/site/site.spec.ts`（`#204` 预水合偏好长延迟与只读存储 2 项回归、`#205` 404 fallback 回归）；`docs-p5-f03.spec.ts`；`docs-p5-b03.spec.ts`；`docs-p5-r03.spec.ts`；`docs-p5-f05.spec.ts`；`tests/browser/docs-a11y.spec.ts`；独立测试 `9199af8e` 存储/首绘通过；新证据 `/var/tmp/xui-p5-fix-a28f4f79/issue205-client-render-frames.json`、`screenshots/issue205-*.png`；第五轮 `/var/tmp/xui-p5-fix-12348271/issue204-live-demo-late-hydration.json`、`issue204-hydration-audit.json`、`screenshots/issue204-*.png`；第四轮 `/var/tmp/xui-p5-fix-c5523a9f/issue190-route-style-resilience.json`、`issue190-route-style-*.png`、`issue202-*`；首轮 `/var/tmp/xui-p5-fix-0be0c9c2/issue190-*`、`issue192-*`。
- 判定：**通过**（含 `#190/#191/#192`、第四轮 `#190` 边界/`#202`、第五轮 `#204` 与第六轮 `#205` 回归）。未验证：全部主题/密度/视口/语言下逐页手测（自动断言覆盖关键代表与契约）。

### CI01 组件目录结构、统计、分类与真实轻预览
- URL：`/xui/components/`、`/xui/en/components/`；配置：zh/en × dark/light × default × 1440/1280/1024/768/390/320 + 200%。
- 步骤/实际：单行统计 Core/条目/主题/token 与 manifest 一致；10 个分类顺序稳定、18–20px 标题、说明与计数、跳转锚点 `#category-*`；卡片真实轻预览、名称/摘要/状态/例数/导入路径完整，无嵌套交互控件、无批量 timer/portal；Utility 语义正确；3/2/1 列响应式无溢出；StatusBadge 与详情一致。
- 证据：`docs-p5-b02.spec.ts`（全量 manifest 唯一链接、分类、布局、无 timer/portal、noJS）；`docs-p5-f05.spec.ts`（StatusBadge 一致性、面包屑与目录标签映射）；`E(3b878ba7)/screenshots/.../components--*.png`；`E(3b878ba7)/nojs/`；`E(3b878ba7)/cp05`。
- 判定：**通过**。未验证：全 3 密度×7 视口×双语的目录手动矩阵（已测三视口 default、两关键额外密度与自动布局）。

### CI02 目录搜索、遍历、状态、长名与空态恢复
- URL：`/xui/components/`、`/xui/en/components/`；配置：zh/en × dark/light × default × 1440/390/320/200% + 键盘。
- 步骤/实际：Button 实配项、中文/无结果/清除/计数正确；两语言每条唯一详情链接且状态/例数源一致；长名/路径/摘要不撑宽；Tab 顺视觉次序；方向键/Enter/Escape 路径正确；空态可清除并恢复全部。
- 证据：`docs-p5-b02.spec.ts`；`docs-p5-f05.spec.ts`；`E(3b878ba7)/operations/narrow-320-zh-catalog.png`、`narrow-390-zh-catalog-search-button.png`；`E(3b878ba7)/screenshots/`。
- 判定：**通过**。未验证：全 84 组合下逐条卡片交互手测。

### CP01 全部详情页头、面包屑、本地化、缺译与速达
- URL：全部 49 个 `/xui/components/<slug>/`、`/xui/en/components/<slug>/`；配置：zh/en × dark/light × default（SSR + 浏览器 1440；全部 manifest 遍历）；代表详情额外 390/320/200%（R02）。
- 步骤/实际：面包屑、H1、摘要、稳定性、since、包、真实 import 紧凑可换行；导入可复制；分类回链标签与目录一致且到 `design-system/#anchor` 可达；缺译中文页有准确提示与英文入口；所有 49 条 SSR HTML 与 manifest 一致；章节与 R02/旧锚点保留。
- 步骤/实际（补充 #190 边界）：SPA 进入目录/详情/指南等跨路由组时，目标路由样式表 abort 或挂起超时不提交目标页、不渲染未样式化页面，保持当前样式化页面并显示失败/超时提示与重试；重试恢复后目标页带样式。
- 证据：`docs-p5-r02.spec.ts`（all manifest header/sections/imports/hooks、SSR HTML）；`docs-p5-f05.spec.ts`（面包屑/StatusBadge）；`docs-p5-review-r2.spec.ts`（路由样式首帧/abort 重试/超时回退）；`E(3b878ba7)/exports/routes.json`；`E(3b878ba7)/screenshots/.../component-*--1440x900.png`；`E(3b878ba7)/cp05/`；新证据 `/var/tmp/xui-p5-fix-c5523a9f/issue190-route-style-resilience.json` 与 `issue190-route-style-*.png`。
- 判定：**通过**。未验证：全部详情页的 3 密度×7 视口整页截图矩阵（R02 已测 320/390/200% 长类型 + F06 抽查矩阵）。

### CP02 全部详情示例、源码、复制、Reset、隔离与无 JS
- URL：全部 `/xui/components/<slug>/` 示例；配置：zh/en × dark/light × default × 1440（R01 浏览器 + 全部示例渲染）；320/390 长行/浮层/源码；noJS 1440。
- 步骤/实际：示例 ID/标题/说明/默认真预览/原链；源码逐字等于 published TSX；展开/复制不丢输入和选择；有状态示例 Reset 只重建自身；复制拒权打开源码手动选择且不假成功；Toast/Provider/ID 跨例隔离；浮层不裁切、定位/外点/Escape/还焦正确；无 JS 有说明/代码/原链；唯一地标名。
- 步骤/实际（补充 #201）：Tooltip `alignment` 示例的 `Offset` 项已改为 `align="start"` + `alignmentOffset={24}`（触发器/提示框同宽 140px），Tooltip 文案「Aligned start with a 24px offset.」，与预览实际偏移一致（中英文、双主题、1440/390 相对 `Center` 偏移约 24px，声明值与实测一致）；中英文组件页示例说明同步。
- 证据：`tests/browser/docs-overlays.spec.ts`（`#201`：Tooltip alignment Offset 真实 24px 偏移、Start/Center/End 位置与箭头/贴边/键盘回归）；`tests/browser/docs-p5-review-r2.spec.ts`（`#199`：Breadcrumb/Card/DescriptionList/Toolbar 示例片段链接均有真实目标）；`docs-p5-r01.spec.ts`；`docs.spec.ts`；`docs-p5-f05.spec.ts`；独立测试 `9199af8e`（CP02 通过，附 `#199` 建议已修）；需求验收第三轮 `0be0c9c2`（`/var/tmp/xui-p5-review-req-0be0c9c2/REPORT.md` 指出 Tooltip 示例 `#201`，已在 `3ab04060` 修复）；历史证据 `E(3b878ba7)/nojs/`、`E(3b878ba7)/cp05/`、`E(3b878ba7)/f05-selfcheck-3b878ba7/flows/`；新证据 `/var/tmp/xui-p5-fix-0be0c9c2/issue199-*`、`/var/tmp/xui-p5-fix-3ab04060/issue201-tooltip-offset.json` 与 `issue201-tooltip-{center,offset}-{zh,en}-dark-default--1440x900.png`。
- 判定：**通过**（`#199` 示例占位锚点已修）。未验证：全部 134 个示例 × 全部语言×主题×密度×视口逐一截图（交互断言覆盖全部示例浏览器渲染和代表操作）。

### CP03 Playground / 展厅九类与真实控件
- URL：`/xui/design-system/`、`/xui/en/design-system/`；配置：zh/en × dark/light × default × 1440/1280/1024/390/320 + 局部主题/三密度。
- 步骤/实际：九类入口（Actions/Forms/Overlays/Feedback/Navigation/Desktop/Display/Table/DataGrid）锚点与旧锚点可达；局部主题/密度/宽度控制与 Reset 生效且不写全局偏好；Button variant/size/loading/disabled、Input/Field/Select/Combobox/Tabs/Calendar/DatePicker/Table/DataGrid/Progress/Toast/浮层/Resizable 真实 props 与状态可操作；table/grid 确定性数据、固定行高在密度下保持；样板链接到文档与真实源码；无 JS 保留原内容与锚点；350/320/390 无溢出。
- 步骤/实际（补充 #199）：无 JS 的 `/design-system/`、`/en/design-system/` Grid 子导航 6 个锚点（含 `#grid-basic`…`#grid-manual` 静态目标）均可解析；示例 Breadcrumb 占位链接改为真实 `#main`。
- 证据：`tests/browser/docs-p5-review-r2.spec.ts`（`#199` 片段链接与无 JS 子导航目标）；`docs-p5-b03.spec.ts`（12 tests）、`docs-p5-b04.spec.ts`、`docs-showcase.spec.ts`、`docs-p3-*`/`docs-p4-*`/`docs-p2-*`；独立测试 `9199af8e`（CP03 通过，附无 JS 锚点 `#199` 建议已修）；历史证据 `E(3b878ba7)/screenshots`、`visual-evidence-terminal`、`cp05`；新证据 `/var/tmp/xui-p5-fix-0be0c9c2/issue199-*`。
- 判定：**通过**（`#199` 无 JS 锚点已修）。未验证：三密度×全视口下所有 showcase 控件的手动全组合（自动测试覆盖每种控件状态与代表性密度/主题/窄屏；三密度全页截图仅 zh/dark 1440 与英文/浅色断言）。

### CP04 详情 API、类型结构、Props、Kbd、主题钩子与 Related
- URL：`/xui/components/<slug>/#api`、`#theming`、`#accessibility`、`#related`；配置：zh/en × dark/light × default × 1440/390/320/200%，SSR 全量。
- 步骤/实际：按公开 part 呈现名称/说明/类型/默认值/必填与 native props；DataGridState/Column/Handle 及 Popover/Tooltip/Tabs 契约无空默认值；type shapes 完整、长类型可键盘滚动与复制；public classes/data/CSS variables、键盘表、Kbd、Related 与 manifest/Markdown 一致；静态 API 完整。
- 证据：`docs-p5-r02.spec.ts`（DataGrid/Popover/Tooltip/Tabs complete contracts、320/390/200%、SSR content、noJS）；`docs-p5-r03.spec.ts`（theming tokens）；`E(3b878ba7)/cp05/*--api.png`；`E(3b878ba7)/nojs/results.json`；`E(3b878ba7)/exports/`。
- 判定：**通过**。未验证：所有详情页 API 在全部 84 组合中的视觉矩阵（全量 SSR 断言 + 19 CP05 API 截图 + 长类型窄屏测试）。

### CP05 全量路由/示例清点、重点 19 组件与实操状态
- URL：全部 114 路由 + 缺页/404；重点样本 Button、Input、Field、Select、Combobox、DatePicker、Dialog、DropdownMenu、Tooltip、Progress、Toast、Tabs、Resizable、Table、DataGrid、Locale、VisuallyHidden、Drawer、ContextMenu；配置：全路由爬取 123 项（双语言）、SSR all manifest 双语、noJS 122 路由、19 样本 zh-dark 与 en-light 三类截图、代表主题/密度/视口操作。
- 步骤/实际：所有生成路由 200（6 个缺页探针预期 404 保址）；134 示例文件/manifest 一致且全部浏览器渲染通过；19 样本逐个取得 preview/source/API 图并演练 loading/focus/invalid/选中/模态滚动/贴边长菜单/提示碰撞/进度对比/固定行高/分栏拖动/复制；无删除示例或细节路由；窄屏/放大仅内容区局部滚动。
- 证据：需求验收第三轮 `0be0c9c2`（98 详情 axe 0 违规、19 CP05 样本存在；指出 Tooltip alignment Offset 示例 `#201`，已在 `3ab04060` 修复并实测真实 24px 偏移）；独立测试 `9199af8e`（98 详情路由全覆盖、19 样本三类图；`#200` 公开组件中心偏移语义转 P6）；当前回归 `tests/browser/docs-overlays.spec.ts`（`#201`）、`tests/browser/docs-p5-review-r2.spec.ts`、`docs-p5-r01/r02/r04`、`docs.spec.ts`、`docs-p5-b03/b04`；历史证据 `E(3b878ba7)/exports/*`、`E(3b878ba7)/nojs/*`、`E(3b878ba7)/cp05/*`（114 张 + manifest）、`E(3b878ba7)/operations/*`、`E(3b878ba7)/screenshots/*`、`E(3b878ba7)/logs/xui-p5-f05-seq-08-test-browser.log`；新证据 `/var/tmp/xui-p5-fix-0be0c9c2/`、`/var/tmp/xui-p5-fix-3ab04060/`。
- 判定：**通过（已测样本；Tooltip 示例 Offset 偏移 `#201` 已修复，公开组件 `align="center"` 语义转 P6 `#200`）**。未验证：全部 49 详情页 × 全部状态 × 全部 84 组合逐一手工截图（本次按 CP05 重点样本 19 个三图 + 全量自动化清点；剩余 30 详情无独立三类截图）。

### G01 安装指南
- URL：`/xui/guides/installation/`、`/xui/en/guides/installation/`；配置：zh/en × dark/light × default × 1440/1280/1024/390/320/200%，并测 compact/comfortable 局部？安装代码三密度不适用（只验证阅读）；键盘逐个 Tab/方向键/复制/拒权。
- 步骤/实际：共享 `site-facts` 版本事实、安装命令 `pnpm add @xunserver/xui`、样式顺序 theme/trading-dark|light.css → styles.css → 可选 data-grid/styles.css → 可选 tailwind，最小 Button，可选 Tailwind/框架注意点分步；全部代码块可聚焦/滚动/复制/播报，拒权手选不假成功；与首页快速开始同源；无 `@xunserver/xui/theme.css` 安装写法；320/390/200% 无页面横滚、axe 无 scrollable-region-focusable。
- 证据：`docs-p5-r03.spec.ts`（shared facts/order、all installation blocks 320/390、copy denial、noJS）；`docs-p5-b01.spec.ts`（quick start matches guide）；`E(3b878ba7)/operations/install-facts.json`；`E(3b878ba7)/cp05/`；`E(3b878ba7)/screenshots/guide-installation`；`E(3b878ba7)/nojs/installation`。
- 判定：**通过**。未验证：四语言/主题/视口组合下的手工逐块交互（自动化覆盖双语言与 320/390 关键块，截图覆盖 3 视口 × 2×2）。

### G02 主题指南
- URL：`/xui/guides/theming/`、`/xui/en/guides/theming/`；配置：zh/en × dark/light × default/compact/comfortable × 1440/390/320/200%。
- 步骤/实际：同尺寸同内容表单双主题并列、三密度并列，测量高度/默认值、区分 size；token 表与生成契约同步、颜色样卡按实绘 token、非颜色 token 无样卡；局部自定义主题独立作用域；Tailwind 可选桥与 CSS-only 保留；long labels/contrast 说明可读可复制；拒权提示。
- 证据：`docs-p5-r03.spec.ts`（compare forms、3 densities、token table、custom theme、narrow/contrast、copy denial）；`E(3b878ba7)/screenshots/.../guide-theming--*.png`；`E(3b878ba7)/contrast/results.json`；`E(3b878ba7)/cp05/`。
- 判定：**通过**。未验证：所有 84 组合的手工 token/密度截图（自动断言覆盖双主题、三密度、320/390/200%）。

### G03 AI 指南
- URL：`/xui/guides/ai/`、`/xui/en/guides/ai/`；配置：zh/en × dark/light × default × 1440/390/320/200%，noJS，禁用后端。
- 步骤/实际：解释公开类型/索引/Markdown/TSX 同源与三步指令；3 条指令可复制逐字比对；artifact 表与 5 类链接点击/直取响应类型正确（JSON/llms/MD/TSX/html）；不承诺自动正确；禁 JS 可读；生成全文 `details` 默认折叠、展开后进入正常文档流，无嵌套滚动且说明文案与实际一致（`#180/#184/#193` 已修）；1440×900 中英文/双主题首屏内完整可见第一条可复制指令与复制按钮（`#194` 已修，未缩小字号）；320/390 仅代码局部滚动，页面无横向溢出。
- 证据：`tests/browser/docs-p5-review-r2.spec.ts`（AI 指南文案与首屏位置，中英/双主题/1440×900；`#193/#194/#195`）；`docs-p5-r04.spec.ts`；独立测试 `9199af8e`（G03 顺序/复制/链接通过，并指出 `#193/#194` 建议已修）；历史证据 `E(3b878ba7)/nojs/guides-ai.png`、`E(3b878ba7)/static/*`、`E(3b878ba7)/logs/xui-p5-f05-ai-scroll.txt`、`E(3b878ba7)/screenshots/.../guide-ai--*.png`；新证据 `/var/tmp/xui-p5-fix-0be0c9c2/issue193-*`、`issue194-*`。
- 判定：**通过**（`#193/#194` 已修并回归）。未验证：AI 生成全文在全部视口/密度下的手读体验（正确性、链接、折叠展开与无 JS 已测）。

### G04 DataGrid 指南
- URL：`/xui/guides/data-grid/`、`/xui/en/guides/data-grid/`；配置：zh/en × dark/light × default × 1440/390/320/200%（+ 5 真实示例）。
- 步骤/实际：说明 beta 子路径、Table 边界、稳定行 ID、固定行高、受控/应用自管实时；5 个真实示例（basic/columns/controlled/realtime/manual-sorting）均渲染；限制（过滤/分组/编辑/动态行高等）明示；链接 Playground `#grid`/`#grid-stress`、DataGrid API/类型、Markdown/manifest/llms、模拟终端可达；示例复制等于 published TSX；无 JS/窄屏局部滚动。
- 证据：`docs-p5-r04.spec.ts`（DataGrid guide 2 tests）；`docs-p5-b04.spec.ts`；`E(3b878ba7)/cp05`（data-grid preview/source/API）；`E(3b878ba7)/screenshots/guide-data-grid`；`E(3b878ba7)/nojs`；`E(3b878ba7)/f05-selfcheck-3b878ba7/visual-evidence-terminal/`。
- 判定：**通过**。未验证：全部 84 组合下逐示例手测（自动化覆盖关键状态与响应式，截图覆盖 3 视口）。

### G05 四指南与 Markdown、代码区
- URL：四个指南 `/{guides/installation,theming,ai,data-grid}/` 中英文；配置：zh/en × dark/light × default × 1440/390/320/200%，旧锚点直开。
- 步骤/实际：单 H1、h1 32–36 / h2 20–26 / h3 14–19、正文 14–16、行高比 1.45–1.75；标题/段落/列表/引用/表格/链接/行内代码统一；链接 focus-visible 下划线/轮廓；源码区同语言文件标识、焦点、局部横滚、复制/失败反馈、转义原文一致；双语事实/关联导航/旧 URL/旧锚点可达；唯一代码/表格地标名。
- 证据：`tests/browser/docs-p5-review-r2.spec.ts`（`#193/#194` 文案与首屏、`#199` 无 JS Playground 子导航锚点）；`docs-p5-r01.spec.ts`；`docs-p5-r03.spec.ts`；`docs-p5-r04.spec.ts`；`docs-p5-f05.spec.ts`；独立测试 `9199af8e`（四指南阅读与旧锚点通过）；历史证据 `E(3b878ba7)/screenshots/guide-*`、`E(3b878ba7)/nojs/`；新证据 `/var/tmp/xui-p5-fix-0be0c9c2/issue193-*`、`issue194-*`、`issue199-*`。
- 判定：**通过**（`#180/#184/#193/#194/#199` 已修并回归）。未验证：全部四指南×3 密度×7 视口人工版式检查（自动断言覆盖比例、窄屏/200%、锚点与代表性主题；F06 矩阵覆盖 3 视口默认）。

### DM01 Live Demo 与 /xui/demo/
- URL：`/xui/live-demo/`、`/xui/en/live-demo/`、`/xui/demo/`、`/xui/demo/?static=1`；配置：zh/en × dark/light × default × 1440/1280/390/320；终端三皮肤（dark/light/company）×三密度。
- 步骤/实际：宽工作区有模拟说明、具名 iframe、加载/失败状态与独立全窗口入口；1440/1280 终端工具/面板/底栏均在视口内且无双滚动陷阱；390/320 明示桌面优先并隐藏 stage 保留入口；站点主题与终端皮肤独立；iframe 空文档/脚本阻断/超时失败恢复与迟到成功；主脚本失败/阻断/延迟时保留说明与终端入口、静态失败覆盖与迟到成功替换（`#192/#197` 已修），首绘回退隐藏且 CLS 0.0000367；键盘可进出 iframe；动态换标的/暂停/Tick/恢复/取消零单/确认一单/Toast/列表/日志一致；company 皮肤视觉证据。
- 证据：`tests/site/demo.spec.ts`（25 tests，含 `#192/#197` 4 项、`#202` 5 项、`#204` 4 项与 `#205` 1 项逐帧回归）、`tests/site/site.spec.ts`（含 `#205` 404 fallback 回归）、独立测试 `9199af8e`（DM01 通过，新增 `#192` 由第二轮需求复验发现并已修复）；历史证据 `E(3b878ba7)/f05-selfcheck-3b878ba7/visual-evidence-terminal/`、`E(3b878ba7)/screenshots/.../live-demo--*.png`、`E(3b878ba7)/operations/narrow-390-zh-live-demo-mobile-note.png`、`E(3b878ba7)/operations/live-demo-cls-sources.json`；新证据 `/var/tmp/xui-p5-fix-a28f4f79/issue205-client-render-frames.json`、`screenshots/issue205-*.png`；第五轮 `/var/tmp/xui-p5-fix-12348271/issue204-live-demo-late-hydration.json`、`issue204-hydration-audit.json`、`screenshots/issue204-*.png`；第四轮证据 `/var/tmp/xui-p5-fix-c5523a9f/issue202-live-demo-main-failure.json` 与 `issue202-live-demo-main-*.png`；首轮证据 `/var/tmp/xui-p5-fix-0be0c9c2/issue192-*`、`/var/tmp/xui-p5-fix-0be0c9c2/performance/`。
- 判定：**通过**（`#192/#197/#202/#204/#205` 已修并回归；`#202` 覆盖主脚本空 200/语法错误/运行时抛错/永不完成 top-level await；`#204` 覆盖 4000/8000ms 延迟后到达无 React #418 与零错误、延迟期无关错误不误判、内联失败覆盖后迟到主脚本安全替换为就绪；`#205` 覆盖接管期间逐帧 `#root` 非空与高度稳定，delayedMain 34 帧/zeroFrameCount 0、failureOverlayLateMain 25 帧/zeroFrameCount 0，404 fallback 空白采样 0）。未验证：终端 company 在 1920/1280/390/320 全部视口组合的逐一手工截图（company 视觉证据在 1440/900 多状态 + 自动测试）；真实外网终端托管延迟未测（本机 localhost）。

### NF01 缺页与异常路径
- URL：`/xui/components/missing/`、`/xui/guides/missing/`、`/xui/unknown/`、`/xui/en/...`、`/xui/404/`、`/xui/en/404/`、未知静态文件；配置：zh/en × dark/light/default × 1440/390/320，noJS 与 JS。
- 步骤/实际：未知路由 HTTP 404 且保留地址（基线曾重定向首页；当前保址）；JS 启用时按语言显示「页面不存在 / Page not found」标题/H1/摘要/首页/目录/搜索；已知 114 合法深链零误判（117 个 200 响应，含 /404/、/en/404/）；`/xui/404/`、`/en/404/` 已独立预渲染 200；无 JS 未知地址返回通用双语 `404.html`（单静态文件不能按 path 选语言，保留双语恢复入口与 404 状态），合法路由无 JS 仍可读；缺失 JSON/MD 返回 404、不返回假数据；搜索可用。
- 证据：`tests/site/site.spec.ts`（unknown routes/404/noJS/language/no redirect loop）；独立测试 `9199af8e`（全部 114 路由静态/禁 JS、6 缺页探针 404 保址通过）；历史证据 `E(3b878ba7)/exports/routes.json`、`E(3b878ba7)/static/requests.json`、`E(3b878ba7)/static/bodies/not-found-*.html`、`E(3b878ba7)/nojs/results.json`、`E(3b878ba7)/operations/narrow-320-zh-404-search.png`；`docs-p5-b02` / `docs-p5-f03`。
- 判定：**通过**（已测配置）。未验证：真实第三方静态托管的 MIME/404 fallback 行为（本地 script 仅模拟）；无 JS 下 `/en/unknown/` 的单语言静态行为受单文件 `404.html` 限制（已说明为已知限制）。

## 历史问题回归

- **#64 Select 键盘与焦点**：覆盖 `/xui/design-system/`、`/xui/components/select/`（及现有 vite-react 消费者测试）；配置 zh/en × dark/light × default × 1440/390；实际：Enter 打开、ArrowDown 移动高亮而不改当前选中值、Enter 确认、Escape 退出并把焦点还回触发器、受控值正确；证据 `tests/browser/docs-p5-b03.spec.ts`（`Select, Tabs manual/auto, and the Select Enter keyboard path use real props`）、`docs-p3-navigation`/`docs-forms` 既有测试；日志 `E(3b878ba7)/logs/xui-p5-f05-seq-08-test-browser.log`。判定：**通过**。
- **#65 安装代码窄屏与复制**：`/xui/guides/installation/` zh/en × dark/light × 320/390/1440；实际：四步及可选块逐个 Tab 焦点可见、方向键滚至行末、Enter 复制原文并播报成功/拒权不假成功；页面无横滚；axe 无 `scrollable-region-focusable`。证据 `docs-p5-r03.spec.ts`（`all installation code blocks scroll, focus, copy, and announce at 320/390 in both languages`、`copy denial ...`）；`E(3b878ba7)/screenshots/.../guide-installation--390x844.png`；`E(3b878ba7)/operations/narrow-390-zh-install-code.png`。判定：**通过**（320/390 自动测试；未做所有 3 密度逐屏手测）。
- **#68 Progress 实绘对比度与 reduced-motion**：`/xui/design-system/`、`/xui/components/progress/`；实际：60% 与低百分比轨道/填充/渐变有效区实绘计算清除抗锯齿后 ≥3:1（docs-p2-overlays 的 `progress painted fill clears 3:1...`、docs-p3-display 等）；`reduced-motion` 不确定态仍可识别；证据 `tests/browser/docs-p2-overlays.spec.ts`、`docs-p3-display.spec.ts`、`docs-p5-b03.spec.ts`；`E(3b878ba7)/contrast/results.json`；日志。判定：**通过**（已测主题/密度/窄屏代表组合）。
- **#69 DatePicker 三密度/焦点/禁用/Popover 对比**：`/xui/components/date-picker/`、`/xui/design-system/`；实际：输入组开关日历、焦点/禁用、三密度边框/圆角/内距/字号/前景独立且不被共享触发器覆盖；与普通 Popover 对照；证据 `tests/browser/docs-forms.spec.ts`（DatePicker/Popover 717+ 断言相关测试）、`docs-p5-r03.spec.ts`、`docs-p5-b03.spec.ts`；日志。判定：**通过**（自动断言覆盖三密度/主题/320/390/200%）。
- **#70 ContextMenu 390 右击/长 Volume/边缘子菜单/键盘还焦**：`/xui/design-system/`、`/xui/components/context-menu/`；实际：390 relative (145,20) 右击 selection、延长 Volume 译文、320/390 左右边缘根/子菜单换行/碰撞/不越界/键盘/Escape 还焦；证据 `tests/browser/docs-p2-overlays.spec.ts`（`context menu long labels and submenus stay inside 320 and 390 viewports`、`right-click ...`、`narrow right-edge submenus ...`）、`docs-p5-b03.spec.ts`；`E(3b878ba7)/operations/narrow-*`；`E(3b878ba7)/cp05/context-menu--preview.png`。判定：**通过**。
- **#71 Tooltip Four sides/长文/偏移/shift/flip/箭头/悬停键盘减动**：`/xui/design-system/`、`/xui/components/tooltip/`；配置 zh/en × dark/light × default × 1440/390/320。实际：四向×三对齐、贴边 shift/flip、箭头连接边缘/无法定位隐藏、悬停内容、键盘开关与 reduced-motion 保持；示例 `alignment` 的 `Start`/`Center`/`End`/`Offset` 位置与偏移已验证（`#201`，`3ab04060`）：`Offset` 改为 `align="start"` + `alignmentOffset={24}`，文案「Aligned start with a 24px offset.」，实测相对 `Center` 偏移约 24.0–24.15px、相对 `Start` 左缘约 24–24.88px（声明 24px；zh/en×双主题×1440 与 390，`/var/tmp/xui-p5-fix-3ab04060/issue201-tooltip-offset.json`）。公开组件 `alignmentOffset` 在 `align="center"` 下被 Radix/floating-ui 忽略的根因（基线 `906f41f7` 源码一致）仍按 `#200` 转 P6，未改公开包。证据：`tests/browser/docs-overlays.spec.ts`（`#201` 回归与既有 arrow/alignment 测试）、`docs-p2-overlays`、独立测试 `/var/tmp/xui-p5-independent-9199af8e/logs/qa-detail.log`、需求验收 `/var/tmp/xui-p5-review-req-0be0c9c2/logs/r3-tooltip.json`。判定：**通过（示例层偏移已由 #201 修复；公开组件中心偏移限制转 P6 #200）**。

## P4 演示 A–D

- 独立测试在 `9199af8e` 上执行 A–D（中英文）全部通过（`/var/tmp/xui-p5-independent-9199af8e/REPORT.md`）；本轮 `#190–#199` 未改动终端业务状态机，相关 terminal/P4 测试在最终 §8 通过。下列历史截图路径均来自 `3b878ba7`（`E(3b878ba7)/...`）。

- **A 首页/展厅 #grid → DataGrid 详情五例**：URL `/xui/`、`/xui/en/design-system/#grid`、`/xui/components/data-grid/`；配置 zh/en × dark/light × default × 1440/1280/390/320 + 三密度固定行高。实际：basic/columns/controlled/realtime/manual-sorting 排序、选择、固定、拖宽、重排、显隐、空态、长标题、键盘、固定行高均通过；证据 `tests/browser/docs-p5-b04.spec.ts`、`docs-p4-grid.spec.ts`、`docs-p4-stress.spec.ts`、`E(3b878ba7)/screenshots/.../component-data-grid--*.png`、`E(3b878ba7)/cp05/data-grid--*`、`E(3b878ba7)/operations/narrow-320-zh-data-grid-examples.png`。判定：**通过**（互动自动断言在 1440/390/320 及密度状态，未做全部 84 组合人工截图）。
- **B #grid-stress 100000×12 压力场景**：URL `/xui/design-system/#grid-stress`；实际：数据/定时器仅在挂载 stress 后创建，100000×12 总行数/范围/末行、双边固定、拖宽排序选行、handle 可见范围、暂停/步进/恢复身份稳定、三密度 28px 行高保持；证据 `tests/browser/docs-p5-b04.spec.ts`（5 tests）、`docs-p4-stress.spec.ts`；`E(3b878ba7)/screenshots/.../design-system--*.png`（全页压力场景为懒挂载需交互，见 B04 测试与操作证据）。判定：**通过**（自动断言；压力场景未在全部 84 组合手动截图）。
- **C /xui/demo/?static=1 静态模式**：URL `/xui/demo/?static=1`、`/xui/live-demo/`、`/xui/en/live-demo/`；实际：清偏好看 AAPL 默认/布局、Positions/Orders/Log、订单详情/确认、策略、View、选股、空持仓、非法表单、分栏调整与 P4 九探针稳定；证据 `tests/site/demo.spec.ts` / `tests/browser/trading-terminal-p4.spec.ts` / P4 terminal tests（当前 `pnpm test:browser` 全部通过，原样计数见 `README.md`）；`E(3b878ba7)/f05-selfcheck-3b878ba7/visual-evidence-terminal/` 61 张含 company/密度/状态；`E(3b878ba7)/screenshots/.../live-demo--*.png`。判定：**通过**（区域/状态由测试与视觉证据覆盖；未逐状态全视口人工复拍）。
- **D 动态模式/换标的/暂停-Tick-恢复/取消零单确认一单/Toast/分栏**：URL `/xui/live-demo/` iframe `/xui/demo/` 与独立 `/xui/demo/`；实际：换标的（AAPL→MSFT）报价/盘口/Mark 更新，暂停稳定、Tick 一步、恢复连续、cancel 不增单、confirm 恰增一单，Toast/详情/列表/日志一致，分栏 resizable 刷新保持、重置默认；证据 `tests/site/demo.spec.ts`（`runs the embedded dynamic demo flow...`、`keeps inner panel scrolling...`、`keeps shell reachable...`、`supports keyboard entry...`）；`E(3b878ba7)/f05-selfcheck-3b878ba7/visual-evidence-terminal/`；`E(3b878ba7)/operations/live-demo-cls-sources.json`。判定：**通过**（1440/1280/390/320 自动与视觉；未在全部 84 组合手工）。
