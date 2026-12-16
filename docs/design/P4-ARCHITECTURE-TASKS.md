# XUI 2.0 P4 — DataGrid 与模拟交易终端架构任务书

**Issue:** [#81](https://github.com/xunserver/xui/issues/81) · **Umbrella:** [#53](https://github.com/xunserver/xui/issues/53)（保持开放）
**需求依据:** [`P4-REQUIREMENTS.md`](./P4-REQUIREMENTS.md)、[#77 设计语言](./DESIGN.md)/[令牌](./TOKENS.md)/[动效](./MOTION.md)、[#78 表单](./P1-FORMS.md)、[#79 浮层反馈](./P2-OVERLAYS.md)、[#80 桌面布局](./P3-DESKTOP.md)、[`GRID-001`](../adr/GRID-001-data-grid-engine.md)、[P3 验收](../release/xui-2.0-p3/acceptance.md)
**基线:** `5d2ce999990d53d77396937b6df602fb64682de9`（`origin/main`，与当前工作区 HEAD 一致）
**分支:** `feat/p4-grid-terminal`
**文档日期:** 2026-12-15
**状态:** 仅架构规划；本文件不包含实现、提交、PR 或 npm 发布。实施前由项目经理确认本文件第 2 节的兼容性冲突与第 9 节的待确认项。

---

## 1. 目标、范围与不可变契约

P4 只做两件事：把 `@xunserver/xui/data-grid` 的既有 beta 能力升级为高密度、可定制、可读可访问的产品视觉；把现有模拟交易终端升级为统一的产品界面，并补齐 `trading-light` 应用层演示入口与验收必需的交互、偏好和日志行为。不增加新组件、不改造引擎、不发布包。

### 1.1 必须保留

- **单包与子路径**：`@xunserver/xui` 单一公开包；保留 `./data-grid`、`./data-grid/styles.css`、`./theme.css`、`./theme/tokens.css`、`./theme/trading-dark.css`、`./theme/trading-light.css`、`./styles.css`、`./tailwind`、`./tailwind.css` 等全部现有 exports。禁止新增内部包或拆分 DataGrid 包。
- **命名与前缀**：保留 `x-` / `.x-*` / `data-x-*` / `--x-*`；DataGrid 保留 `.x-data-grid-*`、`data-x-theme`、`data-selected`、`data-focused`、`data-pinned` 和既有 `--data-grid-*` 钩子；不引入 `xui-` 旧前缀（由 `tests/architecture/no-xui-prefix.test.ts` 锁定）。
- **公开 API 冻结**：DataGrid 的 `DataGridProps`、`DataGridColumn<T>`、`DataGridState`（六项：`sorting` / `rowSelection` / `columnOrder` / `columnVisibility` / `columnSizing` / `columnPinning`）、`DataGridHandle`、`DataGridRealtimeStore` / `DataGridRealtimeOptions` 及其他现有类型/导出不变。不增加过滤、分组、聚合、编辑、range selection、clipboard、TreeGrid、列虚拟化、动态行高、加载 API、列配置面板 API 或新的公开 flash API。
- **DataGrid 即 DataGrid**：不把 DataGrid 改造成高级 Table；Table 保持原生表格语义。引擎依赖只在 `packages/xui/src/data-grid/engine/adapter.ts`，公开声明闭包不得泄露 `@tanstack/*` 或引擎类型。
- **Core 业务隔离**：`packages/xui/src` 不出现 BUY/SELL、行情涨跌、交易状态、币种、金融格式等交易语义；不读取 `--x-market-*` / `--x-profit` / `--x-loss` / `--x-buy` / `--x-sell` / `--x-bid` / `--x-ask`。涨跌色、格式、盘口深度、模拟交互全部留在 `examples/trading-terminal/` 或文档演示夹具。
- **主题契约**：所有核心样式只消费语义 token（`--x-surface*`、`--x-border`、`--x-divider`、`--x-foreground`、`--x-muted-foreground`、`--x-primary`、`--x-focus-ring` 等）及既有组件变量；不另造全局色板/密度/动效系统。`company` 主题必须继续作为独立完整主题工作，不得引用 `trading-dark`/`trading-light`，保留现有 `examples/trading-terminal/src/styles/company.css` 的独立覆盖。
- **终端信息架构**：保留 TopToolbar、AppShell、StatusBar、PanelFrame、Watchlist、Chart、OrderBook、OrderEntry、Activity（Orders/Positions/Log）、Log、Strategy Drawer、View 菜单和 9 个 domain widget；保留 AppShell 初始布局 `main 22/53/25`、`center 62/38`、`right 52/48`、最小宽度 `200/420/280px`、上下分栏最低 `180/180` 与 `180/220px`，布局默认比例不变。
- **兼容性基线**：复用 P3 #125 / #143 / #146 教训；视觉改造不得导致功能退化、对比度下降、焦点/选中态被遮挡、表格语义变化或性能回退。所有截图基线逐张评审，禁止机械全量更新。
- **流程约束**：保留 `#53` 开放；不发 npm、不发布 release、不改部署权限、不做真实行情/券商/OMS/认证/图表引擎/Dock；不干扰并行基线测试（基线采集使用独立临时 worktree、独立端口和独立输出目录）。

### 1.2 允许改动范围

- `packages/xui/src/data-grid/**`：按验收需要调整 CSS 与内部渲染细节（例如表头 DOM/无障碍名称、排序/拖拽/缩放命中目标、固定列边界与选中/focus 层级、滚动与焦点行为）；不改公开导出与引擎边界，不改变已有行为契约。
- `docs/components/data-grid.md`、`docs/components/en/data-grid.md`、`docs/components/examples/data-grid/*.tsx`：修正 Space 文档、升级五个现有示例的演示数据与可操作性。
- 新增 `apps/docs/src/showcase/P4GridShowcase.{tsx,css}`（及夹具模块）：A/B 两个可运行场景；只做布局/演示，不覆盖组件内部样式。
- `examples/trading-terminal/**`：应用层皮肤/偏好、Refresh、日志、空数据夹具、键盘/焦点、9 个 widget 探针与视觉；不改 Core API。
- 测试、证据、生成物与契约快照：由 fixer 按第 4、6、8 节流程更新；不在开发分支各自提交共享生成物。

---

## 2. 兼容性核实与冲突回报

以下为阅读当前仓库后确认的冲突/缺口。**阻塞实施的仅有 C-01 的计数口径，但本规划按最合理口径给出完整 58 项映射，不编造不存在的准则编号；项目经理如认为另有 4 条漏列准则，须补充后追加映射。**

| ID | 现象与证据 | 冲突/风险 | 本规划决议 | 负责/回报 |
| --- | --- | --- | --- | --- |
| C-01 | `P4-REQUIREMENTS.md` 第 49 行写“以下共 58 项”，但逐项矩阵实际为 42 条 DG + 12 条 T = 54 条；另有 A/B/C/D 4 个演示入口 | 数量口径不一致（54 准则 + 4 演示 = 58） | 将 A/B/C/D 作为 4 个独立验收项，与 42 DG + 12 T 合计 58 行逐条映射；不虚构缺失准则。若 PM 原意为 58 条编号准则，需补 4 条后追加映射。 | 本文件已记录；回报协调者/PM |
| C-02 | 组件页 `docs/components/data-grid.md` 与 `en/data-grid.md` 的 keyboard 表写 “Enter / Space” 激活；`interaction/keyboard.ts` 与测试实际为 Enter 激活、Space 切换选择，`selectionMode='none'` 时 Space 无动作 | 文档与实现冲突 | **保持原行为**：不改 `keyboard.ts` 的 Space/Enter 分支；修正中英文文档与说明，明确 Space 选择（启用选择时）、Enter 激活、none 无动作；同步生成文档产物。 | D1 修正；F 复核/生成 |
| C-03 | `App.tsx` 的 `readSkin()` 令 query `company` 或已存 `company` 都选中 company，且无 `trading-light` skin；挂载 `useEffect` 每次都把当前 skin/density 写回 localStorage | 新旧 skin 冲突、显式 dark 无法覆盖已存 company、query 覆盖会污染旧偏好 | 按任务决议实现：合法 `?skin=` **本次优先**（含显式 `trading-dark` 覆盖已存 `company`）；无参数或非法参数恢复合法已存偏好（`trading-dark`/`company`/`trading-light`）；否则 `trading-dark`。query 是本次加载覆盖，不自动写入 localStorage；只有用户在 UI 主动切换 Skin/Density 才持久化。保持 `company` 为完整合法 skin 与 select 选项。 | D2 实现；F 复验；F 在证据/README 记录口径 |
| C-04 | `TopToolbar.tsx` 的 Refresh 无 onClick；View 菜单的 “Refresh quotes” 只调用 `marketData.tick()`；`market-data-store.ts` 无手动刷新日志；自动定时器与 Tick 调用同一 `tick()` | T01/T09 刷新行为与日志不一致 | 新增应用层共享入口：`MarketDataStore.refresh()` 推进一次模拟行情并追加 **恰好一条** refresh 日志；TopToolbar Refresh 与 View 菜单两项均调用同一 `refreshQuotes` 处理。`tick()`/自动 250ms 流不写 refresh 日志。暂停与 static 下手动 Refresh/Tick 仍可用（仅停止自动流）。日志最多保留 100 条，id 唯一，长消息可读。 | D2 实现；T09/T01 验收 |
| C-05 | T07 要求 Orders 空表显示 `No orders yet`，但 seed 固定生成 200 条订单；现有 `?empty=1` 只作用于持仓（`BlotterPanel`/`PositionPanel`/`T08`） | 零订单无既有入口 | 保留 `?empty=1` 只影响持仓（T08）；增加**应用层**空订单夹具参数（建议 `?fixture=empty-orders` 或 `?empty=orders`，由 D2 固定一个并在 README/测试注明；不得新增 Core API）。T07 的 Orders 空态用该夹具；不改变默认 200 单数据。 | D2 实现；F 在验收记录注明边界 |
| C-06 | `WidgetProbe.tsx` 根节点只有 `terminal-root`，没有 `data-x-theme` / `data-x-density`；`App` 与 probe 不共享解析逻辑 | 独立 widget 无法反映 skin/density 与整机一致（T12） | 抽出应用层共享偏好解析模块（见 5.3），整机与 `WidgetProbe` 都使用同一 `resolveSkin` / `resolveDensity`；probe 根节点加上 `data-x-theme`、`data-x-density`；9 个 widget 全部支持 `state`/`skin`/`density` 参数组合。 | D2 实现；T12 验收 |
| C-07 | `examples/trading-terminal/README.md` 写 “`trading-light` ... is not a terminal skin”；当前 `index.css` 已导入 `trading-light.css`；`trading-terminal-visual.spec.ts` 的 `SKINS` 只有两种 | 文档/测试与新第三 skin 冲突 | 更新 README 与视觉测试为三 skin 应用层；`trading-light` 只作为应用层 skin，不加 Core API；旧两 skin before 图保留，light 仅新增 after 图；`company.css` 不改。 | D2 + F |
| C-08 | 现有终端 `WatchlistPanel` 行仅 `onClick`，无键盘选中/焦点语义；`ChartPanel` SVG 仅 `aria-label`；`OrderEntry` 依赖 AlertDialog 遮罩行为且 `confirm()` 仅靠延迟；`StrategyEditor` 无业务校验错误态 | T03/T04/T06/T10 的键盘、校验与失败分支缺口 | D2 在应用层补齐：Watchlist 行可聚焦、键盘选择与选中语义（不新增 Core API）；Chart 同步文本/可访问名；OrderEntry 加强有限数/步长/一次确认与遮罩不关闭验证；策略错误态按既有业务无错误规则记录为限制，不补造 API。 | D2；F 在 T10 验收注明边界 |
| C-09 | `styles.css` 中 `data-grid/styles.css` 目前 header 强制 uppercase/宽字距、每格右边框、每 sticky cell 淡阴影、selected row `box-shadow`、marker track `z-index:6`；与 P4 视觉目标（轻分隔、无每格重阴影、header 仅略高）冲突 | 视觉改造会改变现有 382 个视觉基线中的 DataGrid/workbench/design-system 相关图 | 在保持 `.x-data-grid-*` / `--data-grid-*` 契约下重写视觉规则；修复层级（marker 不得盖 sticky header）、边框、焦点/选中/固定列边界；由 fixer 逐张评审并更新受影响的 `tests/visual/__screenshots__` 与 `frozen-visual.json`。 | D1 实现；F 更新/评审基线 |
| C-10 | `GRID-001` 与 P3 文档引用 `docs/architecture.md`，当前树缺失 | 文档引用缺口 | 不重建 `docs/architecture.md`；沿用 ADR、设计文档、架构测试作为依据，在 P4 证据 README/验收注明。 | F 记录 |
| C-11 | `tests/architecture/p3-shared-recipe.test.ts` 与 `phase-11-contract.test.ts` 锁定 `frozen-css` / `frozen-tokens` / `frozen-visual` / 49 个 manifest 条目；DataGrid CSS 新增任何 class/data/var 都会触发契约差异 | 契约与生成物易漂移 | 尽量只复用既有 DataGrid 钩子与语义 token；如确需新增 `--data-grid-*` 内部变量，必须同步 `docs/components/data-grid.md` / `en` theming、生成 docs、`frozen-css` 与 company 回退验证；不新增公开 prop/export。 | D1 提交前核查；F 统一更新 |
| C-12 | T12 需要 `?static=1&widget=...` 9 个探针，当前 `WidgetProbe` 已覆盖 9 个名称但缺主题/密度、部分状态与交互探针 | 验收探针不足 | D2 扩展 `WidgetProbe` 与 `trading-terminal-visual.spec.ts` 状态矩阵；不新增 Core 组件；每个 widget 的 `state` 覆盖既有可实现状态（含 hover/focus-visible，独立与整机同 skin/density 对比）。 | D2 + F |
| C-13 | P4 证据需 before 与 after；当前 `docs/release` 只有 P3 及更早证据目录 | 证据需独立且不能污染并行基线测试 | 新建 `docs/release/xui-2.0-p4/`；before 在干净 `5d2ce99` 临时 worktree 采集（独立端口，如 `X_PW_PORT_OFFSET=9000`）；after 在最终集成 SHA 采集；记录 manifest/pairs/contrast/perf/acceptance；不修改 P3 证据。 | F |

---

## 3. 任务指定决策落点（必须按此实现）

1. **沿用 P3 智谱配置**：三个实施会话统一使用 P3 的模型配置 `agent=claude`、`model=ccs-claude-zhipu--glm-5.4[1m]`（structured 模式；不再更换模型/agent）。由协调者按此配置派发 D1、D2、F。
2. **两个 Refresh 共用模拟刷新、每次一条日志**：见 C-04。要求：
   - `TopToolbar` 的 Refresh 与 View 菜单中的 “Refresh quotes” 调用同一应用层处理函数；
   - 每次调用推进一次模拟行情并只新增一条 `kind: 'refresh'` 的活动日志（应用层可扩展 `ActivityKind` 为 `'order' | 'strategy' | 'system' | 'refresh'`；不进入 Core）；
   - 自动 250ms 流与 Tick 不写 refresh 日志；日志仍最多 100 条；事件 `id` 唯一；
   - T01/T09 以事件条数与报价变化复验；T11 的静态/暂停/恢复标签继续正确。
3. **Space 保持原行为并校正文档**：`keyboard.ts`、`data-grid.tsx` 的键盘语义不变；Space 在 `selectionMode != 'none'` 时切换当前行选择、`none` 时无动作；Enter 触发 `onRowActivate`；中英文组件片段、无障碍说明与生成文档同步改为正确描述。DG-C03 按此验证，不按错误文档改实现。
4. **skin 参数冲突口径**：
   - 合法集合：`trading-dark`、`company`、`trading-light`；
   - `resolveSkin(queryValue, storedValue)`：合法 query > 合法 stored > `'trading-dark'`；
   - 合法 `?skin=trading-dark` 覆盖已存 `company`（显式优先）；无参数或非法参数恢复合法已存偏好；`company` 始终可恢复、可选、可独立覆盖；
   - query 只作本次加载覆盖，不在初始化时写回 localStorage；用户在 toolbar 主动切换 Skin 才写入 `xui.trading-terminal.skin`；
   - Density 采用同样优先级（合法 query > 合法 stored > `'compact'`；stored 仅接受 `compact/default/comfortable`），query 不覆盖持久化偏好，用户选择才写 `xui.trading-terminal.density`；
   - `WidgetProbe` 与整机共用该解析器；切换 skin 不重载、不丢布局。
5. **保留单包、`x-`、#53、不发 npm**：所有计划项均在单包和现有子路径内完成；#53 保持开放；不运行发布命令、不改 publish metadata；可添加仓库 changeset（patch）作为版本记录，但不执行 `changeset version/publish`。
6. **仅本架构文档落盘**：本会话不提交代码、不运行构建/浏览器/基准、不修改并行基线测试或生成物。

---

## 4. 会话、文件所有权与分支规则

### 4.1 会话配置

| 会话 | 角色 | 配置（沿用 P3 智谱） | 主所有权 |
| --- | --- | --- | --- |
| D1 | 开发一：DataGrid + 文档 A/B | `agent=claude`, `model=ccs-claude-zhipu--glm-5.4[1m]` | `packages/xui/src/data-grid/**`、DataGrid 文档片段/五个示例、`apps/docs/src/showcase/P4GridShowcase.*`、DataGrid 相关测试 |
| D2 | 开发二：模拟交易终端 C/D/T01–T12 | 同上 | `examples/trading-terminal/**`、终端相关测试 |
| F | 专职修复/集成/取证 | 同上 | 基线与 after 证据、共享 Playwright 路由、文档页接线、生成物、契约快照、视觉基线、最终验收与兼容性报告 |

> 三个会话均在 `feat/p4-grid-terminal` 集成线或其隔离 worktree 上工作；D1/D2 不直接提交到集成线，由 F 按第 6 节顺序集成。若需要开发分支，建议从 F 的 T0 提交切出 `xunserver/xui-2-p4-d1`、`xunserver/xui-2-p4-d2`，与 P3 相同。

### 4.2 文件所有权边界（禁止越界）

| 所有者 | 可编辑文件 | 禁止编辑（除协调确认） |
| --- | --- | --- |
| D1 | `packages/xui/src/data-grid/styles.css`、`packages/xui/src/data-grid/renderer/**`、`data-grid.tsx`（仅行为保真所需修复）、`interaction/**`（仅测试需要且不改契约，优先只加测试）、`packages/xui/src/data-grid/**` 内新增内部测试辅助不新增公开导出；`docs/components/data-grid.md`、`docs/components/en/data-grid.md`、`docs/components/examples/data-grid/{basic,columns,controlled,realtime,manual-sorting}.tsx`；新建 `apps/docs/src/showcase/P4GridShowcase.tsx`、`P4GridShowcase.css`、`p4-grid-data.ts`；`tests/components/data-grid.test.tsx`、`tests/data-grid/**`、`tests/browser/data-grid.spec.ts`、新建 `tests/browser/docs-p4-grid.spec.ts`、`docs-p4-stress.spec.ts` | `packages/xui/src/index.ts`、`packages/xui/package.json`、`data-grid/types.ts` 的公开签名、`engine/adapter.ts`、`styles.css` 核心样式（非 DataGrid）、`apps/docs/src/generated/*`、`apps/docs/public/*`、`tests/contracts/*`、`tests/visual/__screenshots__/*`、`playwright.config.ts`、`examples/trading-terminal/**`、`docs/release/**`、`apps/docs/src/pages/DesignSystemPage.tsx` |
| D2 | `examples/trading-terminal/src/**`（含 `App.tsx`、`main.tsx`、`index.css`、`shell/**`、`panels/**`、`domain/**`、`store/**`、`widgets/**`、`styles/terminal.css`；**不修改 `styles/company.css`**）、`examples/trading-terminal/README.md`、`tests/browser/trading-terminal*.spec.ts`、`tests/components/trading-terminal-store.test.tsx`、`tests/components/trading-terminal-layout.test.ts`、新建 `tests/browser/trading-terminal-p4.spec.ts` | `packages/xui/**`、`apps/docs/**`、`tests/contracts/*`、`tests/visual/__screenshots__/*`、`playwright.config.ts`、`docs/release/**`、根 `package.json` |
| F | 全部集成级文件的最终整合、冲突解决、`playwright.config.ts`、`apps/docs/src/pages/DesignSystemPage.tsx`（接线 `P4GridShowcase` 与 section nav）、`tests/architecture/p4-grid-terminal.test.ts`（新建）、`.changeset/xui-2-p4-grid-terminal.md`（新建）、`apps/docs/src/generated/*`、`apps/docs/public/*`、`tests/contracts/frozen-*`、`tests/visual/__screenshots__/*`、`tests/contracts/frozen-visual.json`、`docs/release/xui-2.0-p4/**`、`docs/design/P4-ARCHITECTURE-TASKS.md` | 不改业务实现来掩盖 D1/D2 缺陷；不删除另一分支区段；不改变公开 API/单包/前缀；不改 `packages/xui/bench/scenario.json` 或 `baseline.json` 规避回归 |

### 4.3 共享文件与冲突规则

- `packages/xui/src/data-grid/styles.css` 由 D1 单独拥有，D2 不碰；F 只处理合并冲突并确保两方意图完整。
- `apps/docs/src/generated/*`、`apps/docs/public/*`、`docs/release/**`、`tests/contracts/frozen-*`、`tests/visual/__screenshots__/*` 仅 F 生成/更新并在集成时提交；D1/D2 不提交这些文件（避免并行覆盖基线）。
- 新浏览器 spec 分域：D1 的 `docs-p4-grid.spec.ts` / `docs-p4-stress.spec.ts`、D2 的 `trading-terminal-p4.spec.ts`；F 在 T0 统一把 `docsSpecPattern` 扩展为匹配 `docs-p4-[a-z-]+` 并把终端 `testMatch` 扩展为 `/trading-terminal(-p4|-visual|-axe)?\.spec\.ts/`，避免两个开发分支改同一配置。
- 所有新增验收断言以准则 ID 开头（如 `DG-A01`、`T06`），便于 `acceptance.md` 与证据 manifest 追踪。
- `.changeset` 与发布脚本不做实际发布；F 添加 patch changeset 并在最终报告注明未发布 npm。

---

## 5. 模块、接口与依赖架构

### 5.1 DataGrid Core（D1）

| 模块 ID | 文件 | 职责与允许调整 | 关键接口/钩子（不得破坏） |
| --- | --- | --- | --- |
| `G-CSS` | `packages/xui/src/data-grid/styles.css` | 视觉核心：header 12px/medium 普通句式（取消强制 uppercase/宽字距）；header 约 32px 默认，保留 `--data-grid-header-height` 可定制；body 12–13px/tabular-nums；cell padding 8px；低对比 1px 水平分隔、克制垂直分隔；resize handle 视觉 1px/命中 6–8px；selected 低饱和 accent 混合 + 非仅颜色标记；pin 边界仅细线/极轻阴影（非每 cell 阴影）；focus ring 内侧且不被裁切；hover/selected/focused 层级与选中/focus 独立；状态优先级与固定列背景一致；滚动条低噪声可发现；无逐 cell 常驻动效；支持 reduced-motion | `.x-data-grid*`、`--data-grid-*`、`data-selected`、`data-focused`、`data-pinned`、`data-row-parity`、`data-align`、`data-selection-mode`；只读语义 `var(--x-*)` |
| `G-MAIN` | `packages/xui/src/data-grid/data-grid.tsx` | 状态/排序/选择/虚拟化/键盘/缩放/handle 编排；仅在验收缺陷需要时做保真修复（如焦点滚动、列可见性/排序后焦点清理、resize 与拖拽区分），不新增 props/state | `DataGridProps<T>`、`DataGridHandle`、`DataGridState`、`DataGridRealtimeOptions`、`onStateChange`、`onRowActivate`；Tab 停靠点规则、行 id 稳定 |
| `G-HDR` | `renderer/grid-header.tsx` | 表头标题文本/自定义 ReactNode、排序按钮、aria-sort、拖拽 reorder、resize handle；长标题省略不遮箭头/手柄；排序/拖拽/resize 为独立目标与键盘路径；header 可访问名称完整 | `DataGridHeaderContext<T>`、`header`、`sortable`、`resizable`、`width/minWidth/maxWidth`、`data-column-id`、`role=columnheader/separator`、`.x-data-grid-sort*`、`.x-data-grid-resize-handle` |
| `G-ROW` | `renderer/grid-row.tsx`、`grid-cell.tsx`、`cell-style.ts`、`event-target.ts` | 行/单元格 DOM、pinned sticky offsets、行选择/激活、内联控件豁免、焦点/选中标记渲染与层级；保持 row id 与保存的值渲染；实时 cell snapshot 只按 key 更新 | `DataGridCellContext<T>`、`getRowId`、`getRowLabel`、`getColumnValue`、`isInteractiveTarget`、`data-no-row-select`、`data-row-id`、`data-column-id`、`data-focused`、`data-pinned` |
| `G-MODEL` | `model/{columns,state,sorting,selection,values}.ts` | 列解析/夹取、状态规范化、多列 additive 排序稳定且 null/undefined/NaN 置后、选择三模式、稳定 ID 业务键；默认不改行为，只补测试/必要 bug | `resolveColumns`、`normalizeState`、`useGridState`、`nextSorting`、`sortRows`、`compareValues`、`toggleRowSelection`、六个 `DataGridState` 键 |
| `G-KEY` | `interaction/{keyboard,resize}.ts` | 键盘：Arrow/Home/End/Page、Space=选择、Enter=激活；resize clamp；**Space 行为不动**（DG-C03 文档修正） | `nextGridCell`、`clampColumnWidth`；不新增快捷键/选择 API |
| `G-VIRT` | `grid/{use-grid-state,use-grid-virtualizer,use-raf-throttle}.ts`、`engine/adapter.ts` | 虚拟滚动、可见范围、overscan、scrollToIndex/Row、resize rAF 节流；引擎适配边界不动；不渲染全量、不改固定行高定位 | `useGridVirtualizer`、`DataGridHandle.scrollToIndex/scrollToRow/getVisibleRange/focusCell`、`rowHeight`、`overscan`、`height` |
| `G-RT` | `realtime/{frame-scheduler,use-cell-snapshot,use-document-active}.ts` | 每 cell key 订阅、每帧合并发布、active/realtime.active/document active 优先级、卸载清理；不增加行情缓存/订阅服务 | `DataGridRealtimeStore.subscribe/getSnapshot/getServerSnapshot`、`GridFrameScheduler`、`useCellSnapshot`、`useDocumentActive` |
| `G-DOCS` | `docs/components/data-grid.md`、`en/data-grid.md`、`docs/components/examples/data-grid/*.tsx` | 五个既有示例升级为 A 可操作样板（基础 8 列 10 行确定性数据、列定义长标题/60px、全状态受控、实时 250ms/静态/tick、手动排序）；Space/Enter 文档校正；theming frontmatter 与实际 CSS 一致 | 保持 example id `basic/columns/controlled/realtime/manual-sorting` 与 `data-testid="example-data-grid-<id>"`，不改公开 props |
| `G-SHOW` | `apps/docs/src/showcase/P4GridShowcase.tsx/.css`、`p4-grid-data.ts`（新建，D1） | 场景 A（`#grid`）：独立 vs Panel 内 Grid、rowHeight 24/28/32/40、容器宽度/高度、空态 0/1/10/10000/100000、稳定 ID/ARIA、自定义主题/company/官方双主题、选择/排序/固定/隐藏/重排/缩放/长标题/键盘焦点、实时局部提示；场景 B（`#grid-stress`）：100000×12 确定性大表、固定左右、拖宽/排序/选行/启停模拟更新（250ms/20Hz）、逻辑总量与可见范围/末行可达/身份与暂停稳定 | 只使用公开 `@xunserver/xui/data-grid` 与 Core 组件；夹具 seed 固定（B 建议 seed 81；终端沿用 20261207/424242）；不写官网私有样式覆盖组件内部 |

**依赖顺序（DataGrid）：** `G-CSS` 只依赖 P0 语义 token/P3 度量；`G-HDR/G-ROW` 依赖 `G-MODEL/G-KEY/G-RT` 类型与 `G-CSS`；`G-MAIN` 组合 `G-VIRT/G-MODEL/G-KEY/G-HDR/G-ROW`；`G-DOCS/G-SHOW` 依赖公开入口与 `G-CSS`；测试依赖构建产物/公开入口。D1 内顺序：先 CSS/渲染契约测试与单测锁行为（TDD），再改 `G-CSS`/必要 renderer，最后升级示例与 showcase。

### 5.2 文档页与测试路由（D1 + F）

- `P4GridShowcase` 由 D1 导出；F 在 `apps/docs/src/pages/DesignSystemPage.tsx` 引入并添加 `#grid` / `#grid-stress` 导航锚点与双语标题/引导，不改其他 P3 区块。A 入口：`/components/data-grid/`（五个示例）及 `/design-system/#grid`；B 入口：`/design-system/#grid-stress`（从 `#grid` 链入）。
- F 更新 `playwright.config.ts` `docsSpecPattern` 为包含 `docs-p4-[a-z-]+`；`trading-terminal` 项目 `testMatch` 包含 `trading-terminal-p4.spec.ts`。D1/D2 的新 spec 必须使用这些文件名，避免编辑共享配置。
- 文档生成：`pnpm docs:build` 产出 `apps/docs/public/{components.json,llms*.txt,docs/components/**}` 与 `apps/docs/src/generated/*`；F 在集成时重新生成并运行 `pnpm docs:check`。

### 5.3 模拟交易终端应用层（D2）

| 模块 ID | 文件 | 职责与允许调整 | 关键接口/钩子（应用层，不导出到 Core） |
| --- | --- | --- | --- |
| `T-APP` | `examples/trading-terminal/src/App.tsx`、新建 `src/preferences.ts`、`src/main.tsx`、`src/index.css`、`src/shell/layout.ts` | 统一解析 query/storage：`skin`（三值）、`density`（二/三档）、`static`、`empty`、`widget`、`state`、空订单夹具；合法 query 本次优先、无/非法 query 恢复合法偏好、否则 dark；query 不写回 storage，仅 UI 主动切换持久化；切换 skin 不重载、不丢布局；布局默认比例不变；保持 `trading-dark.css`、`trading-light.css`、`company.css` 导入；根节点 `data-x-theme`/`data-x-density` | `type Skin = 'trading-dark' | 'company' | 'trading-light'`；`resolveSkin(query, stored)`、`resolveDensity(query, stored)`、`isSkin/isDensity`、`readQuery`；storage keys `xui.trading-terminal.skin`、`xui.trading-terminal.density`、`xui.trading-terminal.layout.v1`；`DEFAULT_LAYOUT`/`validateLayout`/`loadLayout`/`persistGroup`/`clearLayout` |
| `T-STORE` | `store/{market-data-store,seed,stream-context,use-market-data,types}.ts` | 应用自管行情/订单/持仓/活动 store；新增 `refresh()`：推进一次模拟行情 + 一条 refresh 日志；`tick()`/自动流不记 refresh 日志；日志最多 100；确定性种子不变（20261207 / 424242）；订单只确认一次由调用方与 store 一起保证；实时 cell key 与 row id/column id 正确关联；`ActivityKind` 可加 `'refresh'`（应用层） | `MarketDataStore.tick()`、`refresh()`、`start/stop`、`placeOrder`、`addActivity`、`subscribeCell/getCellSnapshot`、`subscribeSymbol/getSnapshot`、`subscribeOrders/getOrders`、`subscribePositions/getPositions`、`subscribeActivity/getActivity`；`DataGridRealtimeStore` 兼容 |
| `T-SHELL` | `shell/{TopToolbar,AppShell,PanelFrame,StatusBar}.tsx`、`styles/terminal.css` | Toolbar 约 40px、分组明确、品牌/模拟标识；组内仅动作 roving，输入/选择器独立可达；Refresh（共享 handler）、Tick、Reset layout、Pause/Resume、View 两项、SymbolPicker、Strategy、Skin 三值、Density 三档；StatusBar 24–28px/11–12px 元数据，明确 `Static snapshot` / `Paused` / `Live · 250 ms`（暂停不显示 Live，static 始终 Static）；PanelFrame 与 #80 统一 header 36px compact、正文唯一滚动区；分栏 1px 装饰线、命中范围符合 #80；`company.css` 不改 | Core `Toolbar/DropdownMenu/NativeSelect/Tooltip/Panel/Resizable` 公开组件；应用状态回调 `onSkinChange/onDensityChange/onResetLayout/onToggleRunning/onSelectSymbol`；`refreshQuotes`；`data-testid` 保留并补充必要测试锚点 |
| `T-PANELS` | `panels/{WatchlistPanel,ChartPanel,OrderBookPanel,OrderEntryPanel,BlotterPanel,LogPanel}.tsx` | Watchlist 8 标的鼠标/键盘选择、焦点/悬停/选中/正负零、长数值右齐、Details Popover（symbol/name/Last/Bid/Ask、靠边不截断、关闭归焦）；Chart 同步标的价格/变化文本、可访问名称、三肤可辨、无虚构轴标、reduced-motion；OrderBook 深度/价差/精度/末档可达/company 方向色；OrderEntry 现金字校验、遮罩不关闭、取消不下单、确认只增一单、Toast/列表/详情/日志一致；Blotter 默认 Positions、三页切换、空订单夹具、七列 32px、实时 Mark、详情 Drawer、关闭归焦；Log Time/Kind/Event、等宽时间、最多 100 条、长消息不挤列、不抢焦点 | Core `Table/Popover/Tabs/Drawer/AlertDialog/DataGrid` 等；应用 `empty` 持仓参数与空订单夹具；实时列 `columnIds`：Orders `mark`，Positions `market`/`pnl` |
| `T-DOMAIN` | `domain/{BuyButton,SellButton,PriceInput,PnLCell,OrderBook,OrderEntry,PositionPanel,StrategyEditor,SymbolPicker}.tsx` | 9 个 domain widget 的完整产品视觉与交互；使用 Core props/vars，不形成第二套组件库；Buy/Sell 28–32px compact 目标、方向不靠颜色单独表达；PriceInput/OrderEntry 数量有限且 >0、限价价格有限且 >0、数量步长 1/价格步长 0.01；PnL 正负零符号/company 色/等宽；OrderBook 深度不遮字；PositionPanel 实时模型/空态；Strategy Drawer 标题/操作/Advanced 菜单/取消保存日志；SymbolPicker 查询/无匹配/高亮/选中/长名称 | 全部使用公开 Core 组件与 `@xunserver/xui/data-grid`；`marketData` 来自 `T-STORE`；`StreamContext`；不读写 Core 内部路径 |
| `T-PROBE` | `widgets/WidgetProbe.tsx` | 9 个独立探针（`buy-button`、`sell-button`、`price-input`、`pnl-cell`、`symbol-picker`、`order-book`、`order-entry`、`position-panel`、`strategy-editor`）；根节点继承 `data-x-theme`/`data-x-density`；复用 `resolveSkin/resolveDensity`；`state` 涵盖 hover/focus-visible/active/disabled/loading/invalid/positive/negative/zero/muted/empty/selected/closed/open/dirty/saved/filter 等既有可触发状态；与整机同一 skin/density 外观一致 | query `widget`、`state`、`skin`、`density`、`static`；测试 `data-testid="widget-<name>-probe"` 与部件锚点 |
| `T-DOC` | `examples/trading-terminal/README.md` | 说明三 skin（含应用层 `trading-light`）、`company` 独立覆盖、刷新与日志决策、空订单夹具、无真实券商的模拟声明、入口 URL 与验证命令 | 文档同步真实行为；不宣称新增 Core API |
| `T-TEST` | `tests/browser/trading-terminal*.spec.ts`、`trading-terminal-p4.spec.ts`、`tests/components/trading-terminal-*.test.*` | 覆盖 T01–T12 与 A/C/D 场景；保留既有回归并新增；不提交视觉截图基线（仅输出 test-results 证据或由 F 采集） | 使用已有 `data-testid` 与新增稳定锚点；按准则 ID 命名/注释 |

**终端依赖顺序：** `T-STORE`（refresh/日志/空订单/偏好解析）→ `T-APP` + `T-SHELL` → `T-DOMAIN` / `T-PANELS` → `T-PROBE`/`T-DOC`/`T-TEST`。终端依赖 D1 的 DataGrid 样式用于最终视觉，但开发可并行：D2 仅使用公开 DataGrid API；联调与视觉验收在 D1 合入后进行。

### 5.4 证据与集成（F）

| 模块 ID | 文件 | 职责 |
| --- | --- | --- |
| `F-ROUTE` | `playwright.config.ts`、`tests/architecture/p4-grid-terminal.test.ts` | T0 扩展 spec 路由；新架构测试锁定：单包/49 子路径/公开 props/DataGrid beta/无 xui 前缀/Core 无交易 token/`company.css` 不引用官方主题/P4 文档存在且包含 58 行映射与 D1/D2/F。 |
| `F-DOC` | `apps/docs/src/pages/DesignSystemPage.tsx`、`docs/release/xui-2.0-p4/**` | 接入 `P4GridShowcase` section/nav；`capture.mjs`、`pair-diff.mjs`、`contrast-report.mjs`、`perf-probe.mjs`、`README.md`、`manifest.json`、`SHA256SUMS`、`acceptance.md`、before/after 目录；记录环境/命令/原始输出/缺陷与限制。 |
| `F-CONTRACT` | `.changeset/xui-2-p4-grid-terminal.md`、`tests/contracts/*`、`apps/docs/**` 生成物、`tests/visual/__screenshots__/**`、`frozen-visual.json` | 仅在源码稳定后重新生成并逐张评审；不发布 npm。 |
| `F-BENCH` | `packages/xui/bench/*`（只读运行） | 保持 `scenario.json` / `baseline.json` 原值；运行 `bench:data-grid` / `check` 并保存原始样本；不改基准/减载。 |

---

## 6. 集成顺序与阶段门禁

### 6.1 阶段顺序

| 顺序 | 会话 | 任务 | 产出/门禁 |
| --- | --- | --- | --- |
| **0 / P4-00** | F | 在干净 `5d2ce99` 的隔离临时 worktree（独立输出、独立端口偏移如 `X_PW_PORT_OFFSET=9000`，不触碰当前并行基线测试/端口/输出）完成需求要求的 before 两套采集与清单：终端 before（旧两肤×三密度、旧域 widget、C12 旧状态、静态/动态/暂停），DataGrid before（双官方主题×三密度 + 自定义/company、场景、行高对照、窄宽），bench 基线原始样本；记录环境/命令/退出码/锁文件/字体/DPR/时区 | `docs/release/xui-2.0-p4/before-5d2ce99/{manifest.json,SHA256SUMS,counts.json}` 与 `before-bench.json`；不修改产品源码 |
| **0.5 / P4-01** | F | 从基线创建 T0 集成提交：扩展 Playwright 路由（`docs-p4-*`、`trading-terminal-p4.spec.ts`）、添加 P4 架构测试骨架与 patch changeset、证据目录/脚本骨架；不改组件视觉/终端运行时（保证基线对比有效） | D1/D2 从此 T0 提交切分支；`pnpm test tests/architecture/p4-grid-terminal.test.ts` 可运行（仅门禁，不代表全部完成） |
| **1 / P4-02** | D1 | 按 TDD 完成 DataGrid 单测/组件测试 → `G-CSS` + 必要 renderer/行为保真修复 → 升级五个示例与文档 Space 修正 → 实现 `P4GridShowcase` A/B 及 `docs-p4-grid/stress` 测试；本地验证 `U-GRID`/`B-GRID`/`D-GRID`/`D-STRESS`（docs 页面若需 F 尚未接线，可用组件级导入/临时预览，不提交生成物） | D1 分支只含 D1 所有权文件；通过 D1 测试与 docs build 自检；不提交生成物/基线 |
| **2 / P4-03** | D2 | 按 TDD 完成 `T-STORE` 偏好/refresh/日志/空订单 → `T-APP`/`T-SHELL` → `T-DOMAIN`/`T-PANELS` → `T-PROBE`/README → 终端 spec T01–T12；开发期可使用现有 DataGrid 公开 API 与临时样式联调；不提交生成物/基线 | D2 分支通过 `U-TERM`、`T-B`（在不依赖最终 DataGrid 视觉的交互检查上）、既有终端回归不新增失败；三 skin/query 优先级/refresh 日志/空订单/9 探针测试落地 |
| **3 / P4-04** | F | 先集成 D1 到 `feat/p4-grid-terminal`：解决冲突、`pnpm build`、运行 D1 单测/组件/浏览器/dock tests、检查 `frozen-css` 与公开 API 快照；再集成 D2：解决冲突、运行终端交互/axe/单元测试，并在 D1 新 DataGrid CSS 下联调所有终端视觉/交互 | D1/D2 合并后集成线代码 SHA 记录；失败项回退到对应会话修复，不以删除测试/降级视觉通过 |
| **4 / P4-05** | F | 接入 `DesignSystemPage` showcase/nav；修改 `playwright.config.ts` 最终路由；运行 `pnpm docs:build` 生成文档产物；按需新增/更新 `tests/architecture/p4-grid-terminal.test.ts`；更新 `.changeset`；检查公开 API/单包/前缀/主题/company 兼容性与 `pnpm typecheck:consumer`/`pack:check`（仅 dry run） | `docs:check`、`contracts:check`、`verify`（不发布）；生成物与接口契约稳定 |
| **5 / P4-06** | F + D1/D2 | 视觉基线评审：逐张审查 `tests/visual/__screenshots__` 因 DataGrid CSS/P4 showcase 引起的变化；仅更新有意变更并更新 `frozen-visual.json`；在最终集成 SHA 运行 after 采集（终端新三肤×三密度、1280/1440/1920、C 全套、D 操作录像/事件记录、DataGrid 双主题×三密度+自定义主题+行高矩阵+窄宽+真实包消费）；运行 bench 与浏览器 perf-probe（seed 81、前后预热 2/实测至少 5 轮、250ms 与 20Hz 各 30s、切页折返 10 次、trace/帧/长任务/订阅/DOM/卸载） | `docs/release/xui-2.0-p4/after-<sha>/` 完整证据；`pair-diff.json`、`contrast-report.json`、`perf-report.json`、`acceptance.md`（58 项逐条 PASS/FAIL/N/A + 观察/入口 URL/步骤/版本/证据路径）；已知限制单列 |
| **6 / P4-07** | F | 最终门禁：`pnpm install --frozen-lockfile`、`pnpm verify`、`pnpm test:browser`、`pnpm docs:check`、`pnpm terminal:test`、`pnpm terminal:visual:evidence`、`pnpm test:visual`（仅评审后）、`pnpm bench:data-grid` 与 `bench:data-grid:check`、`pnpm contracts:check`、`pnpm site:check`（若环境允许）；复核 T01–T12/DG-A..G/A–D；整理兼容性与冲突报告给协调者 | `acceptance.md` 与最终报告；保留 #53 开放、不发 npm、不提交生成物以外的无谓文件 |

### 6.2 失败/回退规则

- 任何阶段门禁失败：由所属会话修复并可重复运行；F 不得通过修改基线、降低覆盖、删减行为、跳过测试或关闭功能通过（对应 DG-G03）。
- D1 的 DataGrid 行为/公开契约失败时优先按现有契约修复，不新增 API；D2 的终端功能失败在应用层修复，不向 Core 添加业务语义。
- 证据采集发现持续增长、错行、锁死、事件丢失或关键耗时中位数/p95 在相同条件下回退超过 10%：单列缺陷/风险并说明复测，不以一次快跑或 bench check 通过抵消。
- 若项目经理对 C-01 的 58 项口径另有定义，或对 skin query 是否写回偏好有不同要求，先更新本任务书与受影响测试，再继续实施。

---

## 7. 58 项逐条映射

**计数口径：** 4 个演示入口（A–D，第 55–58 项）+ 42 个 DataGrid 准则（DG-A01–DG-G03）+ 12 个终端准则（T01–T12）= **58 项**。这是基于需求稿实际列出的 54 条准则 + 4 个演示入口的完整映射；若原意另有 4 条编号准则，见 C-01 待确认。
**缩写：** `U-GRID`=`pnpm exec vitest run tests/components/data-grid.test.tsx tests/data-grid`；`B-GRID`=`playwright test tests/browser/data-grid.spec.ts`；`D-GRID`=`docs-p4-grid.spec.ts`；`D-STRESS`=`docs-p4-stress.spec.ts`；`T-P4`=`trading-terminal-p4.spec.ts`；`T-EXIST`=既有 `trading-terminal*.spec.ts`；`U-TERM`=`vitest run tests/components/trading-terminal-*.test.*`；`AXE`=`trading-terminal-axe.spec.ts` + 相关 docs axe；`CAP`=`docs/release/xui-2.0-p4` 截图/配对/对比证据；`PERF`=`pnpm bench:data-grid` / `bench:data-grid:check` + `perf-probe`；`GATE`=`pnpm verify` / `docs:check` / `contracts:check` 等。所有条目最终由 F 在 I3 复验并归档证据；集成顺序中 `I0`=F 基线采集，`I1`=D1 合入，`I2`=D2 合入（可在 I1 前并行开发，联调/验收在 I1 后），`I3`=F 最终集成/证据/验收。

### 7.1 可运行演示入口（4 项）

| 项（#） | 模块/文件 | 接口/契约 | 依赖 | 负责会话 | 集成顺序 | 验证方式 |
| --- | --- | --- | --- | --- | --- | --- |
| 演示 A（55） | `G-DOCS`、`G-SHOW`（`#grid`）、`DesignSystemPage` 接线 | 五个既有示例 + P4 showcase A；主题/密度用页面头部真实切换；公开 DataGrid/Core 组件；不写入 Core 业务 | `G-CSS`、P1–P3 组件与主题、docs 构建 | D1（F 接线/取证） | I1→I3 | `D-GRID` 逐例运行 basic/columns/controlled/realtime/manual-sorting + 选择/固定/调宽/排序重排/显隐/长标题/空态/行高/键盘焦点；`CAP` 双语双主题三密度截图；无页面溢出/DOM 尺寸断言 |
| 演示 B（56） | `G-SHOW`（`#grid-stress`）、`G-MAIN/G-VIRT/G-RT` | 100000×12 确定性表；公开 `DataGridProps/Handle/realtime`；逻辑总量、可见范围、固定左右、resize/sort/select、模拟更新启停 | `G-SHOW`、`G-CSS`、bench 场景边界、seed 81 | D1（F perf 取证） | I1→I3 | `D-STRESS` 滚动/末行/身份/暂停值稳定/DOM 行数&可见格/handle 范围；截图与 trace；`CAP` + `PERF` 记录 |
| 演示 C（57） | 终端全模块；`T-APP`、`T-PANELS`、`T-DOMAIN`、`T-PROBE` | `/ ?static=1`（清偏好后 AAPL 默认布局）；打开 Positions/Orders/Log；选中订单/详情/确认/策略/View/选股/空持仓/非法表单/调整布局/9 独立探针 | D1 DataGrid、P1–P3、`T-STORE` | D2（F 取证） | I2→I3 | `T-EXIST`+`T-P4`+`U-TERM`；`CAP` C 全套静态截图（三肤/主题、探针、空态、非法表单、布局调整）；DOM 尺寸/焦点/对比度 |
| 演示 D（58） | 终端全模块；`T-STORE.refresh`、偏好解析、布局持久化 | 无 static 启动；换标的/报价/盘口/订单 Mark；暂停/Tick/恢复；合法委托取消后确认；详情/日志；拖分栏/刷新/重置 | `T-STORE`、`T-SHELL`、`T-PANELS`、`T-DOMAIN`、`T-APP` | D2（F 录像/事件取证） | I2→I3 | `T-P4` 交互流 + 事件/回调轨迹断言；`CAP` D 操作录像与事件记录；暂停/单步/恢复、取消计数不变、确认 +1、Toast/列表/详情/日志一致、刷新恢复比例/重置默认 |

### 7.2 DataGrid 逐项（42 项）

| 项（#） | 模块/文件 | 接口/契约 | 依赖 | 负责会话 | 集成顺序 | 验证方式 |
| --- | --- | --- | --- | --- | --- | --- |
| DG-A01（1） | `G-SHOW` 场景 A、`G-DOCS/basic`、`G-CSS`、`G-HDR/G-ROW` | 8 列宽 `ID100/名称160/状态100/数量90/价格100/金额130/更新时间120/操作80`；10 条确定性行；header 普通句式；`align=end/start/center`；header 排序按钮文本与正文对齐、图标不挤标题 | P0 字体/语义 token、`G-CSS` | D1 | I1→I3 | `U-GRID` + `D-GRID` 断言列宽/对齐/文本/图标不重叠/DOM 尺寸；`CAP` 双主题三密度截图 |
| DG-A02（2） | `G-SHOW` 独立 Grid vs Panel 内 Grid、`G-CSS`、`G-MAIN` | 独立 Grid 唯一滚动视口；Panel 内 Grid 无双重边框/圆角；`sticky` header 不闪烁/不混叠；末行末列可达 | P3 `Panel`、`G-CSS` | D1 | I1→I3 | `D-GRID` 检查每个区域滚动 owner/scrollHeight、Panel 内无额外滚动条、底部/右侧可达；`CAP` 截图 |
| DG-A03（3） | `G-SHOW` 行高矩阵、`G-CSS`、`G-MAIN` | 默认 `rowHeight=32`；显式 24/28/32/40；density 只改允许的视觉元素，不改行高与虚拟定位 | `rowHeight`、`data-x-density`、P0/P3 tokens | D1 | I1→I3 | `U-GRID` + `D-GRID` 双主题三档 density 切换后计算高度严格等于 rowHeight、transform/top 定位不变；`CAP` 行高对照 |
| DG-A04（4） | `G-SHOW` 宽度/高度容器、`G-CSS`、`G-ROW` | 320/390/640/960/1440 容器；`height` 数值/% 合法；固定行高内文本/Badge/小图标不裁切；合理省略；页面无横向溢出，Grid 内横滚；不引入动态行高 | `height`、`width/minWidth/maxWidth`、P0/P3 | D1 | I1→I3 | `D-GRID` 各视口下 `scrollWidth/clientWidth`、cell overflow/ellipsis、末列可达；`CAP` 窄宽/高对照截图 |
| DG-A05（5） | `G-SHOW` 数据量/空态、`G-CSS` `empty`、`G-DOCS` | 0/1/10/10000/100000 行；0 行显示 `emptyMessage`；header 保持；ReactNode 自定义；不表现为 loading；loading/error 用 #79 组件演示不新增 Grid API | `rows`、`emptyMessage`、P2 组件 | D1 | I1→I3 | `U-GRID` 空态 aria-rowcount/自定义节点；`D-GRID` 各数据量渲染/空态/非 loading 断言；`CAP` 截图 |
| DG-A06（6） | `G-SHOW` 稳定 ID/ARIA、`G-MAIN`、`G-MODEL` | 业务字符串 ID；排序/更新后身份不变；重复 id 抛错；`getRowLabel`、`aria-label/labelledby/describedby` 可用 | `getRowId`、`getRowLabel`、ARIA props | D1 | I1→I3 | `U-GRID` 重复 id 抛错/排序保留 id；`D-GRID` DOM `data-row-id`/aria 属性；`B-GRID` 既有测试不退化 |
| DG-A07（7） | `G-CSS`、`G-DOCS` theming、fixtures `company/no-tailwind`、`G-SHOW` 自定义主题 | 公开 `.x-data-grid*`、`data-selected/focused/pinned`、`--data-grid-*` 可覆盖；自定义 header/row/selected/focus/header-height；无需官网 CSS；官方主题 vs company/独立自定义主题可比 | P0 语义 token、company fixture 架构测试 | D1（F 契约/夹具） | I1→I3 | `D-GRID` 注入覆盖样式读取 computed style；`T-GATE` 的 `fixtures-company-theme`/`fixtures-no-tailwind`/`css-tokens`；`CAP` 官方/company/自定义主题截图；`docs:check` |
| DG-B01（8） | `G-SHOW` 列定义、`G-DOCS/columns`、`G-HDR`、`G-MODEL` | `DataGridColumn`：header 文本/自定义 render、accessor、cell、align、sortable、width/min/max、resizable；统一高度/基线/点击区；不强制替换自定义 ReactNode | `DataGridColumn<T>` | D1 | I1→I3 | `U-GRID` + `D-GRID` columns 示例；DOM 高度/基线/点击区域/自定义节点存在；`CAP` 截图/排序快照 |
| DG-B02（9） | `G-SHOW`、`G-DOCS/columns`、`G-HDR`、`G-MODEL/sorting` | sortable/非 sortable 可辨、无伪操作；未排/升/降与清除排序标记；多列 additive 优先级/方向；不新增排序机制/序号 API | `sortable`、`DataGridSort[]`、`aria-sort`、Shift 点击 | D1 | I1→I3 | `U-GRID` + `tests/data-grid/sorting.test.ts` + `D-GRID` 多列 Shift 排序优先级/清除；DOM aria-sort/标记；`CAP` 表头截图 |
| DG-B03（10） | `G-MODEL/values`、`G-MAIN`、`G-SHOW` | 名称/价格连续排序含相等/null/undefined/负数/小数；稳定排序与空值置后；aria-sort；排序不改固定 header/列宽/已选 row id/合法焦点 | `sortRows/compareValues/sortComparator`、`DataGridState.sorting` | D1 | I1→I3 | `tests/data-grid/sorting.test.ts` + `U-GRID` + `D-GRID` 排序前后列宽/选中/焦点/固定位置断言；`CAP` 排序快照 |
| DG-B04（11） | `G-DOCS/manual-sorting`、`G-MAIN`、`G-SHOW` | `manualSorting=true` 只发状态变化不自行重排；应用更新 rows 后显示对应结果；header 状态与数据一致；受控排序由消费者决定 | `manualSorting`、`state`、`onStateChange` | D1 | I1→I3 | `U-GRID` + `D-GRID` manual-sorting 点击后顺序不变、更新 rows 后更新；`CAP` 排序快照 |
| DG-B05（12） | `G-SHOW` 长标题/60px 列、`G-HDR`、`G-CSS` | 中英文长标题与 60px 列；文本省略不覆盖排序箭头/手柄；排序标记不消失/不重叠；可访问名称完整 | `header` ReactNode、width/minWidth、sort button、resize handle | D1 | I1→I3 | `D-GRID` 计算宽度/`scrollWidth`/箭头与手柄可见性、`aria-label`/accessible name；`CAP` 长标题截图 |
| DG-B06（13） | `G-HDR`、`G-CSS`、`G-MAIN` resize 处理 | 排序点击、列拖动、resize 是不同目标；同一 header 连续测试不误触发；focus-visible 不被 sticky/z-index 裁切 | pointer/drag/keyboard 事件、`.x-data-grid-resize-handle`、`:focus-visible` | D1 | I1→I3 | `B-GRID` + `D-GRID` 同一 header 顺序点击/拖动/resize/释放；焦点 outline 可见性像素/DOM；`CAP` 截图 |
| DG-C01（14） | `G-SHOW` 选择矩阵、`G-MAIN`、`G-MODEL/selection` | none/single/multiple；none 无伪选中；single 仅合法单行；multiple 切换多行；pointer/keyboard 语义与 `data-selected`/aria 保持 | `selectionMode`、`rowSelection`、`toggleRowSelection`、`aria-selected` | D1 | I1→I3 | `U-GRID` + `B-GRID` + `D-GRID` 三模式点击/Space 回调与 DOM；`CAP` 选择截图 |
| DG-C02（15） | `G-SHOW` 状态同屏矩阵、`G-CSS`、`G-ROW` | 同屏 default/odd/hover/selected/selected+hover/focused/focused+selected × 左固定/普通/右固定；整行背景连续；focus 仅当前 cell；selected 与未选明辨且非仅颜色 | `data-row-parity/selected/focused/pinned`、`--data-grid-*`、语义 token | D1 | I1→I3 | `D-GRID` 同屏各状态截图 + computed background/outline/前景对比（DPR1/2，按 P3 #143 注入遮挡方法）；DOM 状态断言 |
| DG-C03（16） | `G-KEY/keyboard`、`G-MAIN`、`G-DOCS` 文档校正 | Arrow 移动一格；Home/End 行首末；Space 选择、Enter/Space 按现有契约区分；`onRowActivate` 每次合法操作触发一次；不改变事件含义；文档同步修正 | `nextGridCell`、`onRowActivate`、`selectionMode` | D1 | I1→I3 | `tests/data-grid/interaction.test.ts` + `U-GRID` + `B-GRID` 键盘轨迹/`onRowActivate` 次数；Space none 无动作；文档 `docs:check` |
| DG-C04（17） | `G-SHOW` 内联控件、`G-ROW/event-target`、`G-CSS` | cell 内按钮/链接/输入或 `data-no-row-select` 可操作/获焦且不误触行选择/激活；出入网格遵循既有焦点语义；不为每虚拟行创建无意义 Tab 停靠 | `isInteractiveTarget`、`data-no-row-select`、`tabIndex` | D1 | I1→I3 | `B-GRID` 既有行内 action 用例 + `D-GRID` 内联控件操作/键盘 Tab 顺序；DOM 焦点/回调轨迹 |
| DG-C05（18） | `G-MAIN` moveFocus、`G-VIRT`、`G-ROW/G-CSS` | 焦点移至视口外行/列滚动可见；sticky header/pinned columns 不遮目标；快速方向键/Home/End/显隐/排序后保持有效焦点；虚拟卸载无幽灵 outline | `focusCell`、`scrollToIndex`、`activeFocused`、`data-focused`、virtualizer | D1 | I1→I3 | `U-GRID` + `B-GRID` 滚动/键盘焦点位置、`document.activeElement`、无 ghost `[data-focused]`；`CAP` 焦点截图 |
| DG-C06（19） | `G-MAIN`、`G-MODEL/state`、`G-SHOW` 边界场景 | 重排/替换同 id 对象/实时值变化/移除所选行或当前列按状态规范化；选择不绑定新数组索引；不显示不存在行的选择 | `rows`、`getRowId`、`rowSelection`、`columnVisibility`、`normalizeState` | D1 | I1→I3 | `U-GRID` 补充 stale selection/new column/removal 用例；`D-GRID` 实时/重排/删行场景断言；回调完整状态 |
| DG-C07（20） | `G-SHOW` 受控组合、`G-MAIN/use-grid-state` | selectionMode × 全受控/部分受控/非受控；外部 `setRowSelection`/state 与视觉一致；回调完整规范状态；无 range/全选列/复选框 API | `state`、`defaultState`、`onStateChange`、`setRowSelection` | D1 | I1→I3 | `U-GRID` 六状态受控/部分/非受控矩阵；`D-GRID` 外部 state 更新与 handle 同步；无新增公开 API 的 `frozen-props` 检查 |
| DG-D01（21） | `G-MAIN` resize、`G-HDR`、`G-KEY/resize`、`G-CSS` | 拖价格列 +60/-40；header 与所有可见 cell 同步；min/max 停止；resizable=false 无伪反馈；handle normal/hover/active 三态/指针正确/释放无残留 | `resizable`、`minWidth/maxWidth`、`clampColumnWidth`、pointer 事件 | D1 | I1→I3 | `B-GRID` + `D-GRID` 拖拽坐标/列宽同步/min/max/disabled；`CAP` 拖动录像/截图 |
| DG-D02（22） | `G-MAIN` handle/rAF、`G-HDR`、`G-CSS` | `setColumnSize` 与拖拽最终显示一致；排序箭头/文本/选中/焦点/sticky header 不错位；相邻边界不叠粗线；快速连续拖动无明显追赶动画 | `setColumnSize`、`columnSizing`、`useRafThrottle` | D1 | I1→I3 | `U-GRID` + `B-GRID` + `D-GRID` handle 改宽/快速拖动帧/样式边界检查；`CAP` 列坐标/截图 |
| DG-D03（23） | `G-MAIN` moveColumn/reorder、`G-HDR` 拖拽、`G-MODEL/columns` | 已有拖动/`moveColumn`/`setColumnOrder` 重排；header/body 同序不串值；焦点合法；拖动反馈清晰无巨型遮罩；释放稳定；不新增跨 Grid 拖拽 | `columnOrder`、`moveColumn`、`setColumnOrder`、drop `text/x-data-grid-column` | D1 | I1→I3 | `U-GRID` + `B-GRID` + `D-GRID` 拖拽/命令式重排顺序与列值一致性；`CAP` 重排后截图 |
| DG-D04（24） | `G-SHOW` 显隐菜单（应用层）、`G-MAIN` handle、`G-MODEL/columns` | `setColumnVisibility` 隐藏/恢复单/多列（全隐藏边界按现有规则）；无空白/幽灵焦点；恢复遵循已有顺序/宽度/固定规则；应用用现有菜单不新增 Grid 列面板 API | `setColumnVisibility`、`columnVisibility`、`resolveColumns` | D1 | I1→I3 | `U-GRID` 隐藏/恢复/全隐藏规范化；`D-GRID` 菜单操作 DOM 宽度与焦点；`CAP` 显隐截图 |
| DG-D05（25） | `G-SHOW` 固定列场景、`G-ROW/cell-style`、`G-CSS` | 左固定 ID/名称、右固定操作，中间 ≥12 列横滚；header/body 固定位置一致；左/中/右滚动时固定区连续不透明、移动列不透出/不遮字；边界仅必要轻线/极轻阴影 | `columnPinning`、`data-pinned`、sticky `left/right`、`--data-grid-*` | D1 | I1→I3 | `D-GRID` 多 `scrollLeft` 坐标/像素重叠检测/背景透明度；`CAP` 三滚动位置截图 |
| DG-D06（26） | `G-SHOW` 固定列组合矩阵、`G-CSS/G-ROW` | 固定列 × 选择/hover/focus/排序/resize/reorder/visibility；固定列背景随行状态一致；普通/固定不出现错色；固定边界与 focus outline 不互相覆盖 | 全部状态钩子与 `G-CSS` 层级 | D1 | I1→I3 | `D-GRID` 组合场景 computed 背景/前景/outline 与截图；`CAP` 组合状态截图；对比报告 |
| DG-D07（27） | `G-SHOW` 极端宽度、`G-MODEL/columns`、`G-MAIN`、`G-CSS` | 固定列宽接近视口/窄容器/容器 resize/极长列；遵守合法布局限制、操作可达、无 NaN/负宽/错误重叠；超契约尺寸记录边界并在样板限制合法输入，不新增 pinning 行为 | `minWidth/maxWidth`、pinning、容器宽度；`resolveColumns` clamp | D1 | I1→I3 | `D-GRID` 320/390 与窄容器 resize/宽度计算检查（无 NaN/负值/重叠）；记录限制；`CAP` 窄屏截图 |
| DG-D08（28） | `G-SHOW` 状态受控矩阵、`G-MAIN/use-grid-state`、`G-MODEL/state` | `DataGridState` 六项分别全受控/部分受控/非受控；视觉不反映未接受的受控更新；`onStateChange` 返回完整规范快照 | `state`（Partial）、`defaultState`、`onStateChange`、`setState`、六项 key | D1 | I1→I3 | `U-GRID` 六项组合矩阵；`D-GRID` 交互外部控制/不接受更新场景；DOM 与回调快照断言；`frozen-props` 不变 |
| DG-E01（29） | `G-SHOW` 场景 B、`G-MAIN/G-VIRT`、`G-CSS` | 100000×12 确定性大表，viewport ~640px；快速顶→中→底→顶；已渲染 DOM 行数=可见+overscan；固定行高总高度/末行可达；无持久白屏/重叠 | `rows`、`rowHeight`、`overscan`、`height`、虚拟器 | D1 | I1→I3 | `D-STRESS` DOM 行数/范围/总高/末行可达/无重叠 + 滚动轨迹；`CAP` 截图/trace；`PERF` 边界不退化 |
| DG-E02（30） | 场景 B、`G-MAIN/G-VIRT/G-CSS` | overscan 0/默认/较大值既有含义；连续上下/横向滚动及同时固定列/sticky header 时 header/body 列宽与滚动位置同步 | `overscan`、pinning、sticky header | D1 | I1→I3 | `D-STRESS` 多 overscan/滚动/固定组合 DOM 宽度与 scrollLeft/scrollTop 同步断言；`B-GRID` 回归 |
| DG-E03（31） | 场景 B、`G-MAIN/Handle`、`G-VIRT` | `scrollToIndex(0/50000/99999)`、`scrollToRow(真实 ID)`、align `start/center/end/auto`、`getVisibleRange`、`focusCell`；目标进入视口/对齐/焦点正确；无错行/双层滚动 | `DataGridHandle` 方法、`DataGridScrollOptions` | D1 | I1→I3 | `U-GRID` + `D-STRESS` 各目标可见范围/对齐/focus/错误行断言；`B-GRID` 回归 |
| DG-E04（32） | 场景 B/终端 Blotter、`G-MAIN/G-VIRT`、`T-PANELS` | 快速切 Tab/隐藏 Grid/调 Panel 尺寸/窗口 1920×1080↔1280×800↔恢复；可见范围/header/滚动条/末行正常；卸载无可见浮层/焦点标记 | Tabs/Panel/Resizable、`ResizeObserver`、焦点清理 | D1 + D2（F 联调） | I1（grid）→I2（terminal）→I3 | `D-STRESS` + `T-P4` 切页/resize/unmount 断言；`AXE`；`CAP` 截图/trace；无残留 `[data-focused]`/overlay |
| DG-E05（33） | 场景 A/B、`G-CSS/G-MAIN`、终端 | Grid 内键盘/指针滚动、系统滚动条、200% 浏览器缩放；焦点可辨、数据可访问；不隐藏滚动条强迫拖动；横向容器边界明确 | CSS 滚动条/焦点、浏览器缩放 DPR2 | D1（D2 覆盖终端） | I1→I3 | `D-GRID`/`D-STRESS` 200% 缩放（720×450 DPR2）与键盘/axe/滚动条可见性；`CAP` 缩放截图与对比报告 |
| DG-F01（34） | `G-RT`、`G-MAIN/ROW`、`G-SHOW`/`T-PANELS` | `DataGridRealtimeStore` subscribe/getSnapshot/getServerSnapshot（适用时）、`realtime.columnIds`、`active`；1000 行模拟行情仅 Price/Mark 两列实时；其他静态；实时值来自应用，无新增行情缓存/服务/金融语义 | `DataGridRealtimeStore/Options`、`DataGridCellContext.realtimeValue` | D1 | I1→I3 | `U-GRID` 每 cell key 订阅/SSR server snapshot；`D-GRID` 值序列与订阅计数；`B-GRID`/既有夹具回归 |
| DG-F02（35） | 场景 A/B、`G-CSS/G-ROW`、应用演示 cell renderer | 250ms 更新 + 静态快照/单步 tick；100.00→100.01→99.99、0.00、跨位数；对齐/列宽不抖；可选局部变化提示仅变动 cell、100–180ms、低噪声、不整行/全屏闪、不盖焦点/选中；不新增公开 flash API | `realtime`、`cell` renderer、CSS 过渡仅限颜色/reduced-motion；无新增 props | D1 | I1→I3 | `D-GRID`/`D-STRESS` 值序列/订阅计数/尺寸稳定/局部提示 class 与 reduced-motion；`CAP` 实时截图/录制与 `MOTION.md` 约束 |
| DG-F03（36） | `G-RT`、`G-MAIN` `realtimeActive`、场景/终端 UI | `active=false` 或 `realtime.active=false` 按现有优先级停止相应实时订阅；恢复显示当前合法快照无过期值/错误身份；静止/实时状态在应用 UI 清楚标识，不伪造 Core 状态 | `active`、`realtime.active`、`useDocumentActive`、应用标签 | D1（D2 终端标签） | I1→I3 | `U-GRID` active/realtime.active/visibility 暂停恢复与订阅计数；`D-GRID`/`T-P4` 状态标识与恢复后最新值断言 |
| DG-F04（37） | `G-VIRT/G-RT/G-ROW`、`T-PANELS/PROBE` | 滚出视口/隐藏列/切 Tab/卸载重挂载订阅生命周期与可见范围不退化；列重排/固定/排序后 `realtimeValue` 与 rowId/columnId 正确不串行情 | scheduler key/unsubscribe、virtualizer、column model、Tabs | D1 + D2 | I1→I2→I3 | `U-GRID` 订阅清理/恢复；`B-GRID`/`T-P4` 切页/重排/固定/排序后值映射与订阅峰值断言；`D-STRESS` |
| DG-F05（38） | 场景 B、`G-MAIN/G-VIRT/G-RT`、`PERF` 脚本 | 10000/100000 逻辑数据、既有 benchmark 负载/固定 seed，另展示 20Hz 应用模拟更新（明确非真实行情）；同时滚动/键盘/调宽/选行；无持续闪烁/锁死/事件丢失；高频不依赖逐 cell 长动画/自动重排 | bench 场景、realtime store、虚拟化、cell renderer | D1（F perf 取证） | I1→I3 | `D-STRESS` 20Hz + 交互组合；`PERF` 浏览器 probe（trace/帧/订阅/DOM/事件丢失）+ bench 约束；`CAP` 证据 |
| DG-F06（39） | 场景 A/B、`G-CSS`、终端 reduced-motion | `prefers-reduced-motion` 下无反复闪光/缩放/移动表达实时；价格文字/正负符号正确；焦点/选中保留；读屏遵循既有 Grid 语义，不为每 tick 创建高频全屏 live announcement | `prefers-reduced-motion`、ARIA Grid 语义、aria-live 审计 | D1 | I1→I3 | Playwright `reducedMotion:'reduce'` 断言样式/截图/`aria-live` 数量；`AXE`；`CAP` 证据 |
| DG-G01（40） | `packages/xui/bench/*`（不改）、`PERF` | 同硬件/浏览器/视口/seed/负载对比 before/after；既有 `bench:data-grid`/`check` 阈值；mount/sort/realtime/virtualization 等满足；记录实际指标/样本/环境，不编造 | `bench/scenario.json`、`baseline.json`、`U-GRID/D-STRESS` | F（D1 配合） | I0 基线；I3 复测 | `pnpm bench:data-grid` + `pnpm bench:data-grid:check` 原始输出/中位数/校准；before/after 对照报告；`PERF` |
| DG-G02（41） | `perf-probe.mjs`、`CAP`、`F-DOC` | 记录首屏、滚动帧耗时 p50/p95、实时更新耗时、可见 DOM 行/cell、订阅数、重复滚动/切页稳定性；同条件多轮关键耗时中位数/p95 回退 >10% 列风险/解释/复测；不以单次偶然值判定 | 浏览器 trace/性能 API、场景 B、seed 81、250ms/20Hz | F（D1/D2 配合） | I0→I3 | `perf-probe` 前后预热 2/实测 ≥5 轮（B 重开、同输入轨迹、250ms 与 20Hz 各 30s、切页折返 10 次），保存 trace/帧/长任务/掉帧/订阅峰值/DOM/卸载计数；对照中位数/p95 与 >10% 风险报告 |
| DG-G03（42） | 所有 Grid 模块与基准 | 不接受减少显示数据/缩小 benchmark/删减行为/降低更新频率/关闭功能换成绩；#77 微交互不牺牲密集场景响应；违反即返工 | 全部门禁 + 场景/基准冻结 | D1 + F | I1→I3 | 复核 `scenario.json`/`baseline.json` 未变、功能测试完整、`PERF`/`D-GRID`/`D-STRESS`/`GATE` 全套通过；证据在 `acceptance.md` 记录（不通过不得记为 PASS） |

### 7.3 终端逐项（12 项）

| 项（#） | 模块/文件 | 接口/契约 | 依赖 | 负责会话 | 集成顺序 | 验证方式 |
| --- | --- | --- | --- | --- | --- | --- |
| T01（43） | `T-SHELL`、`T-APP`、`T-DOMAIN/SymbolPicker/StrategyEditor`、`T-STORE`、`T-PANELS`、`T-PROBE` | 1280 宽键盘遍历 Toolbar/View/SymbolPicker/策略/Skin/Density；搜索 8 标的与长名称/无匹配/高亮/选中；操作 Refresh/Tick/Reset/Pause/Resume 与 View 两项；品牌和模拟标识可见；组内仅动作 roving、输入控件独立可达、名称/Tooltip 清晰；图表/盘口/委托/自选/底栏同步；刷新与单步改变报价、暂停停自动流；切肤不重载/不丢布局 | Core Toolbar/DropdownMenu/Combobox/NativeSelect/Tooltip；`refreshQuotes`；`onSelectSymbol`；应用 skin/density/layout 状态 | D2 | I2→I3（I1 DataGrid 后联调） | `T-P4` 键盘全程/搜索/Refresh/Tick/View/Pause/Skin 断言；`T-EXIST` 回归；`AXE`；`CAP` 1280/1440 截图与对比 |
| T02（44） | `T-SHELL/AppShell/PanelFrame`、`T-APP/layout`、`T-PANELS` | 三桌面尺寸拖主栏两边/中央/右侧上下分隔至最小值；hover/focus/拖动/适用禁用；切标的/主题/密度/刷新/重置；注入损坏 JSON 与错误版本；PanelFrame 连续统一、正文唯一滚动区、工具/底栏可达；比例随拖动、刷新恢复、重置/损坏回退默认、合法旧偏好有效 | Core Resizable/Panel、`initialLayout/onLayoutCommit`、`loadLayout/validateLayout/persistGroup/clearLayout`、storage v1 | D2 | I2→I3 | `U-TERM` 布局校验/旧偏好/损坏回退；`T-P4` 拖拽最小值/刷新/重置/损坏注入；`CAP` 1280×800/1440×900/1920×1080 截图与 DOM 比例/滚动 owner |
| T03（45） | `T-PANELS/WatchlistPanel`、`T-APP`、`T-STORE`、`T-SHELL/terminal.css` | 200–320px Watchlist 鼠标与键盘选 8 标的；普通/悬停/焦点/选中/正负零/长数值/250ms 更新；Details 开关；数字右齐、符号/小数完整、行列稳定、选择与涨跌独立；联动 T01；Popover symbol/name/Last/Bid/Ask 正确、靠边不截断、关闭归焦 | Core Table/Popover、`useQuote`、`onSelectSymbol`、`StreamContext` | D2 | I2→I3 | `T-P4` 窄屏/键盘选中/250ms/正负零/Popover 位置与焦点回归；`CAP` 200/280/320px 截图；对比度/axe |
| T04（46） | `T-PANELS/ChartPanel`、`T-STORE`、`T-SHELL/terminal.css` | 180px/默认/扩展高度换标的/Tick/连续更新/reduced-motion；曲线与当前标的、价格/变化文本同步；图形可访问名称；三肤可辨；无虚构轴标/溢出/标题遮挡 | `useQuote`、svg `role="img"`/`aria-label`、主题/密度 | D2 | I2→I3 | `T-P4` 三高度/换标的/Tick/连续/reduced-motion/文本同步与 a11y；`CAP` 三肤截图；`AXE` |
| T05（47） | `T-PANELS/OrderBookPanel`、`T-DOMAIN/OrderBook`、`T-SHELL/terminal.css`、`company.css`（不改） | 盘口宽 280、360–480，高 180 至扩展；换标的/单步/250ms/暂停；买卖档文字/顺序/Price/Size 关系/精度正确；数字右齐不跳位、末档可达；深度不遮字、价差有模拟依据、company 方向色保留 | `useQuote`、bid/ask/size、领域 token `--x-bid/ask/market-*`（仅应用）、公司主题 | D2 | I2→I3 | `T-P4` 多尺寸/滚动末档/价格精度/深度文字可读/暂停；`T-PROBE` order-book 状态；`CAP` 三肤 widget/整机截图 + 对比 |
| T06（48） | `T-DOMAIN/OrderEntry/PriceInput/BuyButton/SellButton`、`T-PANELS/OrderEntryPanel`、`T-STORE`、`T-SHELL` | 280×220 与 200% 缩放操作 Symbol/买卖/类型/数量/价格/有效期；空/零/负/非法/边界/小数/增减/长错误/按钮 hover/focus/适用 disabled/loading；遮罩/Escape/Cancel/确认；数量有限且 >0、限价价格有限且 >0、数量步长 1、价格 0.01；非法不能确认、错误可读；明确模拟与方向、摘要匹配输入；遮罩不关闭/不确认、取消不下单；确认一次仅 +1 单、成功提示/计数匹配、失败无假成功；浮层继承主题、滚动可达、归焦 | Core Field/NumberField/Select/NativeSelect/AlertDialog/Button/Toast；`marketData.placeOrder`；校验/提交状态；`StreamContext` | D2 | I2→I3 | `U-TERM` store `placeOrder` 计数/状态；`T-P4` 非法值/步长/遮罩/Escape/Cancel/一次确认/loading/200% 缩放/focus 回归/主题继承；`T-PROBE` order-entry 状态；`CAP` 截图与事件记录；失败分支按既有可触发路径或记录限制 |
| T07（49） | `T-PANELS/BlotterPanel/LogPanel`、`T-DOMAIN/PositionPanel`、`T-STORE`、`G-*`（D1 依赖） | 默认 Positions，切 Orders→Positions→Log→Orders；空/多单、排序、多选、滚动、实时 Mark，激活行后 Close/Escape；Activity 计数准确，空订单 `No orders yet`；Orders 七列 Order/Symbol/Side/Qty/Price/Mark/Status、32px 行、价格两位、实时不串行、切页订阅生命周期不退化；详情 Order+ID/方向/数量/标的/Type/TIF/Price/Status 与行一致、长值可读、关闭归焦 | Core Tabs/DataGrid/Drawer、`DataGridRealtimeStore`、空订单夹具（C-05）、`useOrders/usePositions` | D2（依赖 D1 DataGrid） | I1→I2→I3 | `T-P4` 三页切换/排序/多选/滚动/Mark 实时/详情字段/关闭归焦/空订单夹具；`U-TERM` 订阅生命周期；`CAP` C 全套；`AXE` |
| T08（50） | `T-DOMAIN/PositionPanel/PnLCell`、`T-PANELS/BlotterPanel`、`T-STORE`、`T-APP` | 持仓切标的/更新/下模拟单；正负零/长 PnL；窄栏滚至末列；`?static=1&empty=1`；实际数量/成本/现价/损益随模拟模型更新；金额格式、符号、company 色正确、零中性；空持仓明确、区别于加载/错误、无虚假操作 | `usePositions`、realtime `market/pnl`、`PnLCell`、`?empty=1`、company `company.css` | D2 | I2→I3 | `T-P4` 标的下单联动/正负零/长 PnL/窄栏末列/空持仓参数；`T-PROBE` position-panel/pnl-cell；`T-EXIST` 回归；`CAP` 三肤截图与对比度 |
| T09（51） | `T-STORE`、`T-PANELS/LogPanel`、`T-SHELL/TopToolbar`、`T-DOMAIN/OrderEntry/StrategyEditor` | 模拟下单/手动刷新/策略保存；>100 条事件与中英文长消息；切页/滚动；Time/Kind/Event 可读、时间等宽、最多最近 100 条、事件与操作对应、正文不挤掉类型/时间、不抢别处焦点；两个 Refresh 共用模拟刷新每次一条日志 | `marketData.refresh()`/`addActivity`/`placeOrder`、`activity.slice(0,100)`、Table、Toast | D2 | I2→I3 | `U-TERM` refresh 每次 +1 日志、tick/自动 0 日志、100 上限、id 唯一；`T-P4` 双 Refresh 入口/下单/策略/长消息/滚动/焦点；`CAP` 事件记录与日志截图 |
| T10（52） | `T-DOMAIN/StrategyEditor`、`T-SHELL/TopToolbar`、`T-STORE` | 打开 Strategy settings；编辑 Name/Threshold/Enabled；开 Advanced 菜单；长内容滚动；取消/保存；Drawer 标题/操作可达、菜单定位/归焦正常；取消无保存事件、保存有对应日志、无实际策略执行；无既有业务校验错误态按子项记录 | Core Drawer/DropdownMenu/Field/Input/NumberField/Switch/Toast；`addActivity`；既有表单状态 | D2 | I2→I3 | `T-P4` 抽屉编辑/高级菜单/Escape 层级/取消保存日志计数/滚动/焦点；`T-PROBE` strategy-editor closed/open/dirty/saved；`CAP` 截图；记录校验限制 |
| T11（53） | `T-SHELL/StatusBar/TopToolbar`、`T-APP`、`T-STORE` | 1280/1440 宽核对动态/暂停/恢复及静态下 Tick；symbol、Last、金额/百分比变化、Bid/Ask、模拟状态清晰；动态标示 250ms、暂停不显示 Live、恢复后再显示、静态始终 Static snapshot；无高频播报或抢焦点 | `staticMode`、`running`、`useQuote`、`StatusBar` 标签、`refresh/tick` | D2 | I2→I3 | `T-P4` 1280/1440 各状态文本/静动态/Tick/aria-live 检查；`CAP` 截图；`AXE` |
| T12（54） | `T-APP` preferences、`T-PROBE`、`T-SHELL/TopToolbar`、`index.css`/`company.css`（不改） | 三肤三密度切换并刷新；核对旧偏好及 `skin/density/static/empty/widget/state` 参数；三肤均可恢复、company 独立覆盖有效；`?static=1&widget=buy-button` 等 9 widget 替换（sell-button/price-input/pnl-cell/symbol-picker/order-book/order-entry/position-panel/strategy-editor），含买卖悬停与焦点，独立外观与整机一致 | `resolveSkin/resolveDensity`、storage keys、query 参数、9 widget props、`data-x-theme/density` on probe、`company.css` | D2（F 基线/截图取证） | I2→I3 | `U-TERM` 解析优先级/持久化（query 不覆盖 stored company）；`T-P4` 三肤三密度刷新/旧偏好/参数/9 widget 探针独立 vs 整机；`T-EXIST` 既有两肤回归；`CAP` 三肤×三密度与 widget 矩阵截图、company 独立覆盖检查 |

---

## 8. 验证、证据与命令清单（F 执行）

### 8.1 开发前与集成后环境固定

记录并保存：CPU/内存/GPU/OS/电源/后台负载/Node/pnpm/lockfile/生产构建/浏览器版本与启动参数/字体（bundled Noto Sans SC）/语言/时区/视口/DPR/缩放/动画/缓存策略、命令、时间、原始输出、退出码。

- 安装/构建/预览：`pnpm install --frozen-lockfile`、`pnpm build`、`pnpm terminal:build`、`pnpm terminal:preview`（默认 `http://127.0.0.1:4180/`，并行测试使用独立 `X_PW_PORT_OFFSET` 与端口）。
- 终端：`pnpm terminal:test`、`pnpm terminal:visual:evidence`；静态清存储，种子 `20261207`、流 `424242`、固定 tick 次数；偏好恢复另存一组。
- 基准：`pnpm bench:data-grid` 与 `pnpm bench:data-grid:check`；保持 `packages/xui/bench/scenario.json` 与 `baseline.json` 不变：100000×12、28px、1440×900、overscan 8、文本+数值、单列本地数字排序、无过滤，双实时列、1000 键、30Hz×20%=6000 更新；预热 2/实测 5，保存中位数/校准；阈值 50%；结构指标必须为 `mountedRows=41`、`visibleCells=492`、`realtimeSubscriptions=82`、`frameSubscriptions=1000`、`updatesPerKeyPerFrame=1`。不得调整基准或减载。
- 浏览器绘制性能：固定夹具 seed 81，前后预热 2 轮、实测 ≥5 轮；每轮重开 B，记录挂载至首屏可见、同一输入轨迹顶/中/末、拖列、键盘选择、250ms 与 20Hz 各 30s、切页折返 10 次；保存 trace、帧间隔、拖动/发布到下一次绘制、长任务、掉帧、可见范围、实际挂载行/格、订阅峰值、返回原位/卸载后计数；对照每轮中位数/p95，同条件多轮变化 >10% 标风险并解释复测。
- 截图：按场景/版本/语言/主题/密度/行高/视口/DPR/状态/tick 配对；Grid 双官方主题×compact/default/comfortable + 独立自定义主题；基础/长标题/焦点与选中/排序/固定/拖宽重排后/空态/实时变化/窄宽双主题前后图；默认及 24/28/32/40 行高对照；覆盖 A04 宽度、A05 数据量、真实包消费；终端 1440×900 旧两肤×三密度与新三肤×三密度整机、1280×800、1920×1080 默认与调整布局、C 全套、D 录像/事件记录；light 仅后图。
- 细节复验：复用 P3 #143/#125/#146：双主题 DPR1/2 焦点与选中态实际字形前景对比，并注入字形背景遮挡使同一检测失败、移除恢复；三密度实际断点前后各 1px 及断点核对侧栏命中/遮挡/表头正文对齐列中心或边缘/末列可达；真实 200% 浏览器缩放、键盘全程、读屏语义、自动 axe 无新增违规、reduced-motion；DPR 不等于缩放。

### 8.2 命令矩阵

| 范围 | 命令 |
| --- | --- |
| 单元/组件 | `pnpm exec vitest run tests/components/data-grid.test.tsx tests/data-grid tests/components/trading-terminal-store.test.tsx tests/components/trading-terminal-layout.test.ts` |
| DataGrid 浏览器 | `pnpm exec playwright test tests/browser/data-grid.spec.ts --project=vite-react`（F 按实际项目选择）；`pnpm exec playwright test tests/browser/docs-p4-grid.spec.ts tests/browser/docs-p4-stress.spec.ts --project=docs` |
| 终端浏览器 | `pnpm terminal:test`（含既有与 P4 新增）；`pnpm terminal:visual:evidence`；`pnpm exec playwright test tests/browser/trading-terminal-axe.spec.ts --project=trading-terminal` |
| 打包/类型/契约 | `pnpm verify`、`pnpm typecheck:consumer`、`pnpm docs:build`、`pnpm docs:check`、`pnpm contracts:check`、`pnpm pack:check`（仅 dry-run）、`pnpm test:artifact` |
| 全浏览器/站点 | `pnpm test:browser`、`pnpm test:visual`（仅评审后视觉基线）、`pnpm site:check`（环境允许时） |
| 基准/性能 | `pnpm bench:data-grid`、`pnpm bench:data-grid:check`、`node docs/release/xui-2.0-p4/perf-probe.mjs`（F 实现脚本） |
| 证据 | `node docs/release/xui-2.0-p4/capture.mjs ...`、`pair-diff.mjs`、`contrast-report.mjs`、`perf-probe.mjs`；产物写入 `docs/release/xui-2.0-p4/after-<sha>/` |

### 8.3 验收记录格式

`docs/release/xui-2.0-p4/acceptance.md` 逐条列出 58 项，列为：编号、结果（`PASS` / `FAIL` / `N/A`）、实际观察、入口 URL、步骤/输入、版本（基线/集成代码/实测快照/文档 SHA）、证据路径。缺证或已知缺陷不得记为 `PASS`；无契约支持的子情形列出依据与替代覆盖；失败项明确记录并给出复验结论。P3 既有证据与基线不修改、不重复作为 P4 after 证据。

---

## 9. 需要回报与待确认事项

1. **数量口径（C-01，需协调者/PM 确认）**：需求稿写“共 58 项”，实际枚举 54 条准则 + 4 个演示 = 58；本文件以该口径完成 58 行映射。若原意是 58 条编号准则，请补齐 4 条后追加映射，不能据本文件臆造准则。
2. **已按任务决议锁定的四项行为**：双 Refresh 共用模拟刷新且每次一条日志；Space 保持原行为并仅改文档；合法 skin 参数本次优先、无参数恢复合法偏好、保护 company（提出 query 不覆写持久化偏好、显式 dark 覆盖已存 company 的口径，待 PM 知悉）；保留单包/`x-`/#53/不发 npm。
3. **兼容性冲突已核实的其他项**：C-02 Space 文档；C-03 skin/resolver；C-04 Refresh；C-05 空订单夹具；C-06 WidgetProbe 主题密度；C-07 light README/测试；C-08 终端键盘/表单边界；C-09 DataGrid CSS 与视觉基线；C-10 `docs/architecture.md` 缺失；C-11 契约生成物；C-12 9 探针；C-13 独立 P4 证据目录。以上均已在第 2 节给出无新增 Core API 的解决口径；若 PM 对“空订单夹具参数名”或“query 不写回偏好”另有兼容要求，请在实施前确认。
4. **范围外不补造**：不实现真实行情/交易/订单路由/认证/券商/量化计算/图表引擎/Dock/窗口系统；不新增 DataGrid 过滤/分组/聚合/编辑/range/clipboard/TreeGrid/列虚拟化/动态行高/加载 API；不补造 Strategy 错误态、订单失败分支等未定义业务；不重建 `docs/architecture.md`；不发布 npm。

---

## 10. 本会话交付说明

本文件只新增架构任务文档，不提交 git、不运行构建/浏览器/基准、不修改并行基线测试、不改变任何源码或生成物。协调者按第 4 节配置（沿用 P3 智谱配置）派发 D1、D2、F 后，先执行 P4-00 基线采集，再依次进入第 6 节阶段门禁。
