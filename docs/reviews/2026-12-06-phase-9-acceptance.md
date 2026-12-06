# XUI Phase 9 独立验收报告（DataGrid beta）

- 验收对象：PR #14 `0b0fbcb2490aacdac0e7cfb54bf4774937bf7dc5`，已合并为 `main@3bd3834`
- 验收方式：独立工作区只读验收；重新安装依赖、重新构建、独立浏览器/SSR/100k/基准/打包探针；未采信开发方自测结论，未修改仓库
- 环境：Linux 6.8 / Node 24.21.0 / pnpm 11.25.0 / Playwright 1.55 Chromium
- 依据：`docs/superpowers/plans/2026-09-16-phase-9-data-grid-beta.md`、`docs/architecture.md` §24–28、§34、§36–44、§53、§58；ARCH-017/018
- 结论：**通过（PASS）**。复审 5 项阻断全部解除，原 DoD 全量通过。

## 1. 门禁结果

| 命令 | 结果 |
| --- | --- |
| `pnpm install --frozen-lockfile` | exit 0 |
| `pnpm verify` | exit 0；53 files / 302 tests passed |
| `pnpm test:browser` | exit 0；125 passed / 87 skipped |
| `pnpm bench:data-grid:check` | exit 0；tolerance 50%，calibration 14.8ms，mounted rows 41 |
| 独立功能/实时探针 | 20 checks / 0 failed |
| 独立 SSR / 100k / 基准探针 | 3 checks / 0 failed |
| 独立视觉矩阵 | 4 checks / 0 failed；25 张截图 |
| 独立打包消费者 | DataGrid 导入、styles.css、0.0.0、d.ts 闭包无 TanStack |

## 2. 复审阻断解除证据

| 阻断 | 验证结果 |
| --- | --- |
| 键盘劫持 | header 排序按钮 Enter→ascending、Space→descending 且保持焦点；单元格内 Act 按钮 Enter/Space 计数 1/2、`grid-activated=action:trade-0000`、行不误选 |
| 已排序 100k 行全量重排 | 独立 jsdom：排序后 comparator 99,999 次、getRowId 200,000 次；随后选择、resize、rerender 新 getRowId，两计数完全不变 |
| 深度滚动丢失 tab stop | 滚到 trade-0999 后从 grid-reset Tab，进入 gridcell trade-0983，`tabIndex=0` |
| SSR getServerSnapshot | SSR 使用 store.getServerSnapshot（42），HTML 不含客户端 getSnapshot 的 -98765，getSnapshot 调用 0 次 |
| 基准订阅数派生 | `measureSubscriptions` 直接使用 `GridFrameScheduler.subscriberCount`；报告 realtimeSubscriptions=82（41×2）、visibleCells=492（41×12）、frameSubscriptions=1000；新增 sortedInteractionMs=1.43ms；CI 运行 bench check |

## 3. 原 DoD

- 虚拟化（1000 行仅挂载 18 行、滚到底可见 trade-0999）、排序 asc/desc/none、选择（click/Space/受控）、列宽拖拽（120→200，表头/单元格一致）、显隐/重排、左固定与右固定（滚动后位置不变）、sticky header、键盘导航（Arrow/End/Ctrl+Home/PageDown/Enter）、受控状态、manualSorting（aria-sort 更新但输入顺序不变）。
- 实时：订阅数=挂载行×2（16×2=32；滚动后 15×2=30，无泄漏）；6 次同帧更新→1 次 DOM 变更、值 2002→2008；pause 冻结视觉且订阅数不变，恢复直接读最新 2009；只有订阅列变化。
- 公开面/包边界：`@xui/data-grid` 0.0.0，exports 仅 `.` / `styles.css` / `package.json`；`.d.ts` 闭包无 TanStack 类型；`@xui/react` 无 grid/虚拟化依赖；changeset 仅 data-grid minor；Core 无 Table 组件；未出现 §28 延期项。
- 样式：初始无假焦点环（`data-focused` 0、outline 0px）；行 hover 背景由 `rgb(11,15,20)`→`rgb(24,33,43)`；选中、排序、左/右固定、空状态（`aria-rowcount=2`，header + empty row）、暗/亮主题 × compact/default/comfortable 均与语义 token 一致。

## 4. 视觉验收与截图清单

共 25 张截图，路径 `artifacts/xui-datagrid/shots-0b0fbcb/`（验收产物，不随本 PR 提交）：

| 截图 | 内容 |
| --- | --- |
| `grid-default-dark-compact.png` | 默认（无初始焦点环） |
| `grid-hover-row.png` | 行 hover |
| `grid-selected-row.png` | 选中行（primary mix） |
| `grid-sorted-asc.png` / `grid-sorted-desc.png` | 排序 |
| `grid-pinned-symbol.png` / `grid-pinned-symbol-scrolled.png` | 左固定（滚动前后） |
| `grid-pinned-right-scrolled.png` | 右固定 |
| `grid-hidden-venue.png` | 列显隐 |
| `grid-realtime-default.png` | 实时单元格 |
| `grid-manual-default.png` / `grid-manual-sorted-asc.png` | manualSorting |
| `grid-empty-dark-compact.png` | 空状态 |
| `grid-trading-dark-{compact,default,comfortable}.png` | 暗色三档密度 |
| `grid-trading-light-{compact,default,comfortable}.png` | 亮色三档密度 |
| `grid-empty-trading-{dark,light}-{compact,default,comfortable}.png` | 空状态主题/密度矩阵 |

固定行高与 36px header 不随密度变化，属于 0.x 文档化设计（README「Geometry, density, and client boundary」）。

## 5. 非阻塞观察

- `updatesCoalescedPerKey` 的值仍是“每 key 每帧发布次数”（1），而每 key 有 6 次更新；指标有效（若退化为逐更新发布会变成 6 并失败），但名字偏反，建议后续改名或改口径。
- 视觉像素基线缺失，列 Phase 8。
- 密度不影响 DataGrid 固定几何（已文档化）。

## 6. 复现

```bash
git clone https://github.com/xunserver/xui && cd xui
git checkout 3bd3834
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm verify
pnpm bench:data-grid:check
pnpm test:browser
```

独立探针（验收工作区，非仓库文件）：`artifacts/xui-datagrid/workspace-0b0fbcb/.acceptance/{p9-functional,p9-review-api,p9-visual,p9-extra}.mjs`。
