# XUI Phase 3 独立验收报告

- 验收对象：PR #13 `f6671996ac640b30e9864507a3442b320edeb8fa`，已合并为 `main@944f2e6`
- 验收方式：独立工作区只读验收；重新安装依赖、重新构建、独立浏览器/SSR/打包探针；未采信开发方自测结论，未修改仓库
- 环境：Linux 6.8 / Node 24.21.0 / pnpm 11.25.0 / Playwright 1.55 Chromium
- 依据：`docs/superpowers/plans/2026-09-16-phase-3-first-validation-components.md`、`docs/architecture.md`（§4.4、§7、§9.3、§10–16、§19–20、§52、§56、§62；ARCH-001/008/011/014/019）
- 结论：**通过（PASS）**。Phase 3 的 B1 与 D1–D5 全部解除。

## 1. 门禁结果

| 命令 | 结果 |
| --- | --- |
| `pnpm install --frozen-lockfile` | exit 0 |
| `pnpm verify` | exit 0；46 files / 216 tests passed |
| `pnpm test:browser` | exit 0；111 passed / 45 skipped（按 project 范围跳过） |
| 独立功能/ARIA/主题探针 | 127 checks / 0 failed |
| 独立 SSR/API 探针 | 24 checks / 0 failed |
| 独立打包消费者 | 18 子路径 + 根导入 + CSS 全部可用 |

## 2. 阻塞项解除证据

### B1 浮层主题作用域

portal 内容现在携带触发元素最近的 `data-xui-theme` / `data-xui-density`：

- `company-theme`：Popover/Dialog/Select/Combobox 内容均带 `data-xui-theme="company"`，实测 `background=rgb(255,255,255)`、`border=rgb(15,118,110)`、`radius=12px`、阴影与 `--xui-shadow-*` 一致。
- `vite-react` 嵌套 `trading-light`：Popover/Dialog/Select/Combobox 均使用最近作用域，白底与 `rgb(123,138,153)` 边框，不再落回根节点的 dark token。
- `trading-dark`、`no-tailwind`、`next-rsc` 无回归。

### D1 render + disabled

`<Button render={<a href>} disabled>` 与 `IconButton` 同等路径均阻止 `click` 和 `Enter`，`aria-disabled="true"`，事件 `defaultPrevented=true`；`loading` 仍阻止激活。

### D2 aria-modal

四个 fixture 的 Dialog 内容均为 `aria-modal="true"`。

### D3 服务端 Field 的 aria-describedby

`fixtures/next-rsc/app/page.tsx` 在 Server Component 中直接渲染 `Field.Root`，并显式传 `hasDescription` / `hasError`：

- 原始 SSR HTML：`server-field-input` 的 `aria-describedby` 包含 description 与 error 两个 id，两个 id 在 HTML 中都真实存在，且分别指向 “Server-rendered description” / “Server-rendered error”。
- 水合后：`aria-describedby` 与 SSR 完全一致，无缺失 id，描述/错误文本正确，无 console error。
- 客户端组件内的 Field 继续通过 children 类型自动检测，行为不变。

### D4 引擎隔离

- 安装后的 `.d.ts` 闭包除 `internal/engine/adapter.d.ts` 外不含 `@radix-ui` / `@ariakit` / `Engine*` 名称。
- `Popover.Root` 使用 XUI 语义 `onDismiss('escape-key'|'outside-press'|'focus-out')`；Dialog 不再暴露 `modal` 或引擎回调；公开面无 `searchable`。

### D5 视觉细节

- Button/IconButton/Toggle/ToggleGroup/Select.Trigger 有 `:active` `translateY(1px)`。
- NumberField/Select.Value/Combobox.Input 为 `tabular-nums`。
- Dialog 遮罩由 `color-mix(in srgb, var(--xui-background) 62%, transparent)` 派生，不再是硬编码黑色。

## 3. 功能与回归

四个 fixture 均通过：Button 默认/加载/组合/尺寸、Input 原生 API、Field label/description/error/required/disabled、Popover portal/Escape/外部点击/焦点恢复、Dialog focus trap/滚动锁/嵌套/关闭、dist 叶子 `'use client'`、tarball 18 子路径与 CSS。三主题 × compact/default/comfortable 的控制高度映射正确。

## 4. 视觉验收与截图清单

共 71 张截图（Phase 3 + Phase 4 合并矩阵），路径见 `artifacts/xui-phase4/shots-f667199/`（验收产物，不随本 PR 提交）。Phase 3 关键截图：

| 截图 | 内容 |
| --- | --- |
| `company-theme/state-popover-open.png` | company 主题 Popover 浮层 token |
| `company-theme/state-dialog-open.png` | company 主题 Dialog 浮层 token |
| `company-theme/state-select-open.png` | company 主题 Select 列表 |
| `company-theme/state-combobox-open.png` | company 主题 Combobox 列表 |
| `vite-react/state-light-popover-open.png` | 嵌套 trading-light Popover |
| `vite-react/state-light-dialog-open.png` | 嵌套 trading-light Dialog |
| `vite-react/state-scoped-light-select-open.png` | 嵌套 trading-light Select |
| `vite-react/state-scoped-light-combobox-open.png` | 嵌套 trading-light Combobox |
| `no-tailwind/trading-dark-compact-controls.png` | 无 Tailwind 下的组件绘制 |
| `next-rsc/trading-dark-compact-controls.png` | RSC fixture 的控制组件 |

缺像素基线：仓库当前无视觉基线（无 PNG/snapshot、无 `toHaveScreenshot`），本次只做 token/行为截图核对；列 Phase 8 缺口，不阻塞本阶段。

## 5. 复现

```bash
git clone https://github.com/xunserver/xui && cd xui
git checkout 944f2e6
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm verify
pnpm test:browser
```

独立探针（验收工作区，非仓库文件）：`artifacts/xui-phase4/workspace-f667199/.acceptance/{p34-functional,p34-api,p4-visual}.mjs`，需先启动四个 fixture（4173–4175、3000）。

## 6. 残余风险

- 服务端组件使用 Field 时必须显式传 `hasDescription` / `hasError`（已在 README 文档化）；客户端组件自动检测。
- 视觉回归基线缺失，Phase 8 建设。
