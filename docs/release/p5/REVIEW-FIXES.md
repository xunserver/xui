# P5 评审问题修复记录（产品提交 `0be0c9c2`）

本文件记录 2026-12-16 评审与复验在 `feat/p5-site` 上提出的问题处理结果。首轮三类评审（需求验收、UI/交付、代码/回归）基于产品提交 `3b878ba7` 提出 24 单 `#166–#189`；第二轮代码/需求/UI 复验基于 `9199af8e` 新增 `#190–#197`（其中 `#191/#195/#196/#197` 为重复单）；独立测试基于 `9199af8e` 新增 `#198–#200`。当前产品版本冻结于 **`0be0c9c2a30a5adb4dd3f3cb95f1552d0a037167`**（`feat/p5-site`；`07da4f27` 为最后的产品代码提交，`0be0c9c2` 仅迁移 Toolbar 示例锚点测试预期，产品树相同）；上一冻结为 `9199af8e04c067e342cc641d86d85bba49ab1085`，F06 冻结为 `3b878ba76f46a02558e7db1f101c4f7a8934b519`，基线为 `906f41f7`。PR：https://github.com/xunserver/xui/pull/165（未合并、未发布 npm）。35 张问题单中 29 单已修/已优化/已查明，6 单不修或转 P6（`#170/#171/#183/#200` 公开组件问题转 P6，`#173` 跨 iframe 地标误报不修并写明依据，`#181` 查明公开组件自包含问题并转 P6）。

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

## 2. 第二轮与独立测试问题处理（#190–#200）

| Issue | 结论 | 修复提交 | 改动摘要 | 回归验证与证据 |
| --- | --- | --- | --- | --- |
| #190 | 已修 | `d8531481` | SPA 站内跳转在提交新路由前调用 `ensureRouteStyles` 等待目标路由样式表加载，旧页保持可见；覆盖全部路由组与直载/刷新，1200ms 延迟下目标首帧即带样式 | `tests/browser/docs-p5-review-r2.spec.ts` 两项通过；`/var/tmp/xui-p5-fix-0be0c9c2/issue190-route-style.json`、`issue190-route-style-delay-*.png` |
| #191 | 已修（重复 #190） | `d8531481` | 同 #190 | 同 #190 |
| #192 | 已修 | `d8531481`、`42fcb062`、`c00f0cf5` | 主脚本失败/阻断/延迟时保留 live-demo 说明与终端入口；主脚本失败时提供静态失败覆盖与直达链接并允许迟到成功替换；引导脚本与 watchdog 仅注入 live-demo 页面，其他页面无新增定时器/字节 | `tests/site/demo.spec.ts` 4 项新回归 + 15 项全套通过；`/var/tmp/xui-p5-fix-0be0c9c2/issue192-live-demo-fallback.json`、`issue192-*.png` |
| #193 | 已修 | `d8531481` | AI 指南完整生成指南说明改为「展开后在页面正常文档流显示，无内部滚动面板」（中英文） | `docs-p5-review-r2.spec.ts` 文案/展开测试通过；`/var/tmp/xui-p5-fix-0be0c9c2/issue193-*.json/png` |
| #194 | 已修 | `d8531481` | 收窄 AI 指南页头、事实摘要、工作流标题与步骤间距（不缩小字号），每语言/主题 1440×900 首屏完整显示第一条可复制指令与复制按钮 | `docs-p5-review-r2.spec.ts` 首屏位置测试通过；`/var/tmp/xui-p5-fix-0be0c9c2/issue194-*.json/png` |
| #195 | 已修（重复 #193） | `d8531481` | 同 #193 | 同 #193 |
| #196 | 已修（重复 #190/#191） | `d8531481` | 同 #190 | 同 #190 |
| #197 | 已修（重复 #192） | `d8531481`、`42fcb062`、`c00f0cf5` | 同 #192 | 同 #192 |
| #198 | 已修 | `07da4f27` | 961–1100px 紧凑页头间距/内边距，英文 1024×768 及邻近宽度主导航与工具/偏好控件不再重叠且无横滚；1280 与 200% 保持 | `docs-p5-review-r2.spec.ts` 中英文×双主题×1024/1280/200%/980/1100 回归通过；`/var/tmp/xui-p5-fix-0be0c9c2/issue198-*.json/png` |
| #199 | 已修 | `07da4f27` | 组件示例与展厅 Breadcrumb 占位片段改为真实目标 `#main`；P4 Grid 场景在懒挂载前/无 JS 时保留静态锚点目标，直开与无 JS 子导航均有目标；重生成 docs 产物并更新 sourceHash | `docs-p5-review-r2.spec.ts` 片段链接与无 JS 子导航回归、`docs-p5-b04`/`docs-p4-stress`/`docs-p3-navigation` 62 项通过；`/var/tmp/xui-p5-fix-0be0c9c2/issue199-*.json/png` |
| #200 | 不修，转 P6 | — | 属公开组件 `packages/xui` Tooltip 层：`alignmentOffset` 透传 Radix `alignOffset`，floating-ui `alignmentAxis` 仅对 `align="start"`/`"end"` 生效，`align="center"` 被忽略；基线 `906f41f7` 的组件源码与示例完全相同、表现一致；未改公开包 | 独立证据 `/var/tmp/xui-p5-independent-9199af8e/logs/qa-detail.log`；当前冻结复测 `/var/tmp/xui-p5-fix-0be0c9c2/issue200-tooltip-alignment.json`（Offset−Center 0.23px，期望 24px）；issue 评论写明最小复现与 P6 建议 |

## 3. 修复后构建与验证

- 产品修复冻结提交：`0be0c9c2a30a5adb4dd3f3cb95f1552d0a037167`（`feat/p5-site`；最后产品代码提交 `07da4f27`，`0be0c9c2` 仅测试预期迁移）；上一轮冻结：`9199af8e04c067e342cc641d86d85bba49ab1085`；F06 冻结：`3b878ba76f46a02558e7db1f101c4f7a8934b519`；基线：`906f41f7`。
- 提交范围：`3b878ba7..0be0c9c2` 共 31 个提交，其中 3 个仅改 `docs/release/p5/` 的文档提交（`632cc8de`、`85d438e7`、`afdc9f05`），28 个产品/测试提交（首轮 23 个 + 本轮 `d8531481`、`42fcb062`、`c00f0cf5`、`07da4f27`、`0be0c9c2`）。
- 代码改动范围：站点应用层 `apps/docs/src/**`、`apps/docs/index.html`、`apps/docs/public/**`、`apps/docs/src/generated/**`、脚本 `scripts/docs/prerender.mjs`、示例源码 `docs/components/examples/**` 及其生成的 docs 产物、测试 `tests/site/demo.spec.ts`、`tests/browser/docs-p5-review-r2.spec.ts` 与 `tests/browser/docs.spec.ts`（仅迁移 `#199` 后 Toolbar 链接断言 `#components`→`#main`）；未修改 `packages/xui` 公开组件/公开类型/DataGrid 引擎/公开 CSS；未删除组件、示例、Props、旧路由/锚点、英文版或测试；未放宽阈值/跳过测试。
- §8 复跑结果与日志：2026-12-16 在 `0be0c9c2` 上按 §8 逐条独立串行执行并要求全部 exit 0，日志见 `/var/tmp/xui-p5-fix-0be0c9c2/logs/`；逐条原样结果见 `README.md` 的「最终评审修复冻结 §8 复跑」章节。
- 性能复测与 >10% 逐项说明：见 `PERFORMANCE.md` 与 `/var/tmp/xui-p5-fix-0be0c9c2/performance/`（`summary.json/md`、`raw/*.json`、`comparison.json`）。
- 新回归测试文件：
  - `tests/browser/docs-p5-review-r2.spec.ts`（#190/#191 路由样式首帧与直载、#193 AI 指南文案、#194 AI 指南首屏、#198 页头重叠矩阵、#199 片段锚点与无 JS Playground 锚点）
  - `tests/site/demo.spec.ts` 新增 4 项（#192/#197 主脚本阻断/主脚本+iframe 阻断并迟到成功/主脚本延迟/首绘布局稳定）

## 4. 证据与旧冻结 `3b878ba7` 适用性

- 本轮修复实图与状态记录按最终冻结提交归档于 `/var/tmp/xui-p5-fix-0be0c9c2/`（`issue190-*`、`issue192-*`、`issue193-*`、`issue194-*`、`issue198-*`、`issue199-*`、`issue200-*` 的 JSON 与 PNG，均记录提交号、页面、语言、主题、视口与操作场景）；首轮逐单实图保留在 `/var/tmp/xui-p5-fix-<提交号>/`；性能复测归档于 `/var/tmp/xui-p5-fix-0be0c9c2/performance/` 与 `/var/tmp/xui-p5-fix-9199af8e/performance/`；评审与独立测试证据分别保留在 `/var/tmp/xui-p5-review-code-9199af8e/`、`/var/tmp/xui-p5-review-req-9199af8e/`、`/var/tmp/xui-p5-independent-9199af8e/`。
- F06 冻结记录（证据根 `/var/tmp/xui-p5-f06-evidence-3b878ba7/` 与旧 `README.md`、`ACCEPTANCE.md`、`ACCESSIBILITY-STATIC.md`、`SCREENSHOTS.md`、`PERFORMANCE.md` 的 `3b878ba7` 数据）保留为历史基线；未重新采集的全量截图矩阵/静态扫描证据仍来自 `3b878ba7`，其适用边界如下：
  - 路由/锚点/49 组件/134 示例/30 tokens 清单与旧矩阵一致，路由与章节锚点未删改；`#199` 仅把示例与展厅 Breadcrumb 占位片段链接改为真实 `#main` 目标，并为 P4 Grid 懒挂载场景补充静态锚点目标，未增删路由/示例/旧锚点；示例源码变更后 `sourceHash` 与机器清单/llms/Markdown 生成物随源更新（新 hash 见 `README.md`）。
  - 受本轮视觉影响的页面（AI 指南文案与首屏排版、路由样式首帧、live-demo 回退/失败提示、英文 1024 页头、示例链接）已附每单新版实图（`/var/tmp/xui-p5-fix-0be0c9c2/`）；其余页面仅语义/数据属性/构建拆分变更，不改变外观，旧矩阵可继续作为回归参照；`ACCEPTANCE.md` 已逐项注明新冻结复核结果与旧证据适用提交。
  - axe 修复项已由新回归与独立测试全量扫描验证；未修改的既有公开组件/跨 iframe 项 `#170/#171/#173/#181/#183/#200` 仍在 issue 中记录，未加测试豁免。
  - 性能数据已在最终冻结 `0be0c9c2` 上以同脚本同条件（冷暖各 5 轮、空闲负载）重新采集；旧 `3b878ba7`/`9199af8e` 性能表仅作历史对比。
