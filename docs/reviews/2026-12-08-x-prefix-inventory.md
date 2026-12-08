# XUI 代码内 `xui` 前缀盘点

- **日期：** 2026-12-08
- **基线：** `xunserver/xui` `main@ac052f1`（Phase 10/11/12 与 Calendar 已合并；DatePicker PR #46 未合并）
- **范围：** `packages/`、`fixtures/`、`examples/`、`apps/`、`docs/`、`tests/`、`scripts/`、`.github/` 下的源码、CSS、Markdown、JSON、HTML、YAML。
- **排除：** `node_modules`、`dist`、`.next`、`test-results`、`playwright-report`、`coverage`、`.git`、`pnpm-lock.yaml`、生成的 `apps/docs/dist`。
- **方法：** 718 个文件逐文件正则扫描；分类计数；同一文件内多个类别会重复计入各自的类别，`other_xui_strings` 是包含关系，不作为独立总量。

## 0. 结论摘要

- **370 个文件**包含代码前缀标识（`.xui-`、`--xui-`、`data-xui-`、`__xui`、`XUI_`、keyframes、`useXui` 等）；若把 `@xui/*` 包说明符也算进去，共 **508 个文件**。品牌 `XUI`（636 次 / 137 文件）不参与改名。
- **npm 包范围也纳入本次迁移**（主人 2026-12-08 决定）：`@xui/*` → `@xunserver/x*`。包说明符共 **2687 次 / 347 文件**；四个公开发布包与私有 fixture/example/docs 包都要改 `name` 与导入路径，但目录名不变。
- 公开契约面（代码前缀）：**189 个唯一 `.xui-*` 类名**、**5 个 `data-xui-*` 属性**（其中 2 个公开主题/密度、1 个文档占位、2 个内部 portal 锚点）、**88 个唯一 `--xui-*` CSS 变量**（含 reference 与 semantic）、**3 个 `@layer xui.*` 层名**、**8 个 Tailwind 工具类**。
- 生成物：`apps/docs/public/components.json`、`apps/docs/src/generated/*`、`apps/docs/public/llms.txt`、`tests/contracts/frozen-*.json`、368 个视觉基线文件；基线文件名不含 `xui`，类名/data 改名不应改变像素。
- 仓库内当前没有 `.x-*`、`--x-*`、`data-x-*` 标识，因此**仓库内部无现成冲突**；外部消费方冲突风险见 NAMING-001。
- 需要改名的文件/目录名只有两个历史计划文档：`docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md`、`2026-12-06-xui-v1-execution-program.md`。建议保留为历史文档名（不在运行时契约内），是否改名由主人决定。
- `data-testid` 中没有 `xui` 前缀（0 个）。
- 新增遗漏项：`__xui*` 测试全局 **60 次 / 7 文件**（`__xuiLayoutChangeCount`、`__xuiCommitCount`、`__xuiLastCommit`、`__xuiResizeRenderCount`）；`XUI_*` 环境变量 **20 次 / 9 个当前文件**（`XUI_SITE_BASE`、`XUI_SITE_PORT`、`XUI_DEMO_BASE`、`XUI_PW_PORT_OFFSET`、`XUI_REUSE_SERVERS`、`XUI_VISUAL_BASELINES`）；`@keyframes xui-spin` + `animation: xui-spin` **3 次 / 2 文件**；DataGrid 内部 hook 别名 `useXuiVirtualizer` **3 次 / 2 文件**。这些都在本次迁移范围内。
- 四个新包名在 npm 上当前均为 404/可发布（2026-12-08 查询）：`@xunserver/x`、`@xunserver/x-theme`、`@xunserver/x-tailwind`、`@xunserver/x-data-grid`。

## 0.1 包范围映射

| 旧包名 | 新包名 | 出现次数 | 性质 |
| --- | --- | ---: | --- |
| `@xui/react` | `@xunserver/x` | 1897 | 公开发布，Core 主包 |
| `@xui/data-grid` | `@xunserver/x-data-grid` | 261 | 公开发布，0.x beta |
| `@xui/theme` | `@xunserver/x-theme` | 220 | 公开发布 |
| `@xui/tailwind` | `@xunserver/x-tailwind` | 154 | 公开发布 |
| `@xui/docs-examples` | `@xunserver/x-docs-examples` | 80 | 私有 docs 别名 |
| `@xui/fixture-vite-react` | `@xunserver/x-fixture-vite-react` | 14 | 私有 fixture |
| `@xui/fixture-no-tailwind` | `@xunserver/x-fixture-no-tailwind` | 11 | 私有 fixture |
| `@xui/fixture-next-rsc` | `@xunserver/x-fixture-next-rsc` | 11 | 私有 fixture |
| `@xui/fixture-company-theme` | `@xunserver/x-fixture-company-theme` | 11 | 私有 fixture |
| `@xui/fixture-visual-theme` | `@xunserver/x-fixture-visual-theme` | 1 | 私有 fixture |
| `@xui/fixture-release-consumer` | `@xunserver/x-fixture-release-consumer` | 1 | 私有 release consumer |
| `@xui/docs` | `@xunserver/x-docs` | 6 | 私有 docs 站点 |
| `@xui/example-trading-terminal` | `@xunserver/x-example-trading-terminal` | 4 | 私有 example |
| `@xui/workspace` | `@xunserver/x-workspace` | 13 | 未来包，文档引用 |
| `@xui/primitives` / `internal` / `utils` / `overlay` / `collection` | `@xunserver/x-*` | 各 5 | v1 不发布的占位名 |

包范围影响面：

- 所有 import/export 说明符（源码、测试、fixtures、examples/trading-terminal、release consumer、docs 片段与示例、Next RSC fixture）。
- `package.json` 的 `name`、`dependencies`/`devDependencies` 的 `workspace:*` 引用；`exports` 的 key（`./button` 等）不变，只变包名。
- `pnpm-lock.yaml`（由 `pnpm install` 重新生成）、`pnpm-workspace.yaml`（目录 glob 不变）。
- `.changeset/config.json` 的 `ignore` 列表与所有现有 changeset 的包键。
- `.github/workflows/release.yml` 的显式包列表、目录映射、预检与 tarball 名称；`docs/release/RELEASE.md`。
- `scripts/release/verify-packed.mjs` 的包名、tarball 文件名、`node_modules/@xui` 路径；`fixtures/release-consumer` 的 file 依赖。
- `scripts/docs/build.mjs` 的包名常量、`components.json` 的 `package`/`imports`、`llms.txt` 的安装/导入路径。
- `tests/contracts/frozen-exports.json` 的包键与子路径；`tests/architecture/*` 的包名断言；`tests/package-artifact`。
- 根 `package.json` 的 `typecheck`/`docs:build`/`terminal:*`/`bench:*`/`site:build` filter 包名。
- 站点地址 `https://xunserver.cn/xui/`、仓库 `xunserver/xui`、组件名、品牌 `XUI` **不变**。

包说明符不参与代码前缀的 `xui-` → `x-` 规则；它由独立的“包范围批次”处理（见迁移规格）。裸 `@xui` 的 scope 引用改为 `@xunserver`（例如 release 脚本里的 `node_modules/@xui`），裸 `xui` 词汇、`XUI`、仓库名、站点路径不改。

## 1. 按类别统计

| 类别 | 出现次数 | 唯一值 | 文件数 | 主要区域 | 性质 |
| --- | ---: | ---: | ---: | --- | --- |
| `@xui/` 包名/导入 | 2687 | 见 0.1 | 347 | apps 1188、docs 1023、tests 237、fixtures 95、packages 52、scripts 44、examples 32、.github 16 | **本次迁移**（包范围批次） |
| `.xui-*` 类名 | 2453 | 189 | 181 | apps 720、docs 603、tests 588、packages 542 | **公开契约** |
| `data-xui-*` 属性 | 398 | 5 | 87 | fixtures 161、docs 112、tests 66、packages 41、apps 10、examples 5、scripts 3 | 公开 + 内部 |
| `--xui-*` CSS 变量 | 2565 | 88 | 56 | packages 885、docs 748、tests 578、apps 211、examples 76、fixtures 67 | 公开 semantic + 内部 reference |
| Tailwind 工具类 | 45 | 8 | 16 | docs 22、packages 7、fixtures 7、examples 6、tests 3 | **公开契约** |
| `@layer xui.*` 层名 | 81 | 3 | 21 | docs 49、packages 15、tests 14、fixtures 2、examples 1 | 公开层约定 |
| `__xui*` 测试全局 | 60 | 4 | 7 | `tests/browser/phase-6.spec.ts`、五个 `Phase6Probe.tsx`、`DesktopShellProbe.tsx` | **内部**，改 `__x*` |
| `XUI_*` 环境变量 | 20 | 6 | 9 个当前文件 + 历史 plan | `.github`、scripts/site、apps/docs、examples、tests、README、root package.json | **内部/工具**，改 `X_*` |
| `@keyframes xui-*` / `animation: xui-*` | 3 | 1 | 2 | `packages/react/src/styles.css`、`examples/trading-terminal/src/styles/terminal.css` | **内部样式**，改 `x-spin` |
| `useXui*` 内部 hook 别名 | 3 | 1 | 2 | `packages/data-grid/src/{engine/adapter,grid/use-grid-virtualizer}.ts` | **内部**，改 `useX*` |
| `data-testid` 含 xui | 0 | 0 | 0 | — | 无需改 |
| 其他 `xui-*` 字符串（与上重叠） | 5917 | — | 350 | packages 1712、docs 1632、tests 1289、apps 949、fixtures 240、examples 90、scripts 5 | 混合 |
| 品牌 `XUI` | 636 | — | 137 | docs 436、apps 62、packages 60、tests 48 | **排除** |
| 仓库 URL `xunserver/xui` | 20 | — | 12 | docs 14、packages 4、tests 2 | **排除** |

## 2. 公开契约明细

### 2.1 类名（189 个唯一）

- React 组件类名（约 175 个）：`.xui-accordion*`、`.xui-alert*`、`.xui-alert-dialog*`、`.xui-avatar*`、`.xui-badge`、`.xui-breadcrumb*`、`.xui-button*`、`.xui-calendar*`、`.xui-card*`、`.xui-checkbox*`、`.xui-collapsible*`、`.xui-combobox*`、`.xui-context-menu*`、`.xui-description-list*`、`.xui-dialog*`、`.xui-drawer*`、`.xui-dropdown-menu*`、`.xui-empty-state*`、`.xui-field*`、`.xui-icon-button*`、`.xui-input*`、`.xui-kbd*`、`.xui-menu*`、`.xui-native-select*`、`.xui-number-field*`、`.xui-pagination*`、`.xui-panel*`、`.xui-popover*`、`.xui-progress*`、`.xui-radio*`、`.xui-resizable*`、`.xui-select*`、`.xui-separator*`、`.xui-skeleton*`、`.xui-spinner*`、`.xui-switch*`、`.xui-table*`、`.xui-tabs*`、`.xui-textarea*`、`.xui-toast*`、`.xui-toggle*`、`.xui-toolbar*`、`.xui-tooltip*`。
- DataGrid 类名（14 个）：`.xui-data-grid`、`-body`、`-cell`、`-empty`、`-header`、`-header-cell`、`-header-label`、`-resize-handle`、`-row`、`-sort`、`-sort-indicator`、`-sort-label`、`-viewport`、`.xui-calendar-*` 等。
- 测试/调试类：`.xui-layer-probe`（层级探针，内部但出现在样式与测试）。

**位置重点：** `packages/react/src/styles.css` 419 次；`packages/react/README.md` 83 次；`tests/contracts/frozen-css.json` 177 次；`apps/docs/public/components.json` 180 次；`apps/docs/src/generated/manifest.json` 180 次。

### 2.2 `data-xui-*`（5 个唯一）

| 属性 | 用途 | 性质 |
| --- | --- | --- |
| `data-xui-theme` | 主题作用域（trading-dark/light/company） | **公开契约** |
| `data-xui-density` | 密度作用域（compact/default/comfortable） | **公开契约** |
| `data-xui-scope-anchor` | portal 作用域捕获锚点 | 内部实现 |
| `data-xui-toast-anchor` | Toast portal 锚点 | 内部实现 |
| `data-xui-direction` | 仅在 W1 规格中作为“不要发明”的反例出现 | 文档占位，无实现 |

**位置重点：** `fixtures/*/src/PortalScopeProbe.tsx` 各 21 次；`packages/react/src/internal/context/portal-scope.tsx`；`packages/react/src/toast/toast.tsx`；`packages/react/README.md`；`docs/architecture.md` §7。

### 2.3 `--xui-*`（88 个唯一）

- **Reference tokens（内部输入）：** `--xui-gray-*`（16）、`--xui-blue-*`（3）、`--xui-red-*`（2）、`--xui-green-*`（2）、`--xui-amber-*`（2）、`--xui-space-*`（8）、`--xui-radius-*`（4）、`--xui-font-size-*`（5）、`--xui-line-height-*`（2）、`--xui-font-*`（3）、`--xui-duration-*`（3）、`--xui-ease-*`（3）、`--xui-control-height-*`（4）。
- **Semantic tokens（公开契约）：** `--xui-background`、`-foreground`、`-surface`、`-surface-raised`、`-surface-sunken`、`-muted`、`-muted-foreground`、`-border`、`-border-strong`、`-primary`、`-primary-foreground`、`-danger`、`-success`、`-warning`、`-info`、`-focus-ring`、`-shadow-floating`、`-shadow-modal`、`-radius-control`、`-radius-surface`、`-radius-overlay`，以及可选 domain tokens（`-market-up/down`、`-profit`、`-loss`、`-buy`、`-sell`、`-bid`、`-ask`）。
- **组件局部变量（不在此列，也不改名）：** `--button-bg`、`--input-bg`、`--dialog-bg`、`--data-grid-*` 等不带 `xui` 的变量保持原样；它们引用的 `var(--xui-*)` 会在 CSS 变量批次中更新。

**位置重点：** `packages/react/src/styles.css` 663 次；`packages/theme/src/tokens.css` 67 次；`tests/contracts/frozen-tokens.json` 224 次；`apps/docs/src/styles.css` 152 次；`examples/trading-terminal/src/styles/company.css`。

### 2.4 `@layer` 层名（3 个）

```text
xui.tokens
xui.base
xui.components
```

**位置重点：** `packages/theme/src/tokens.css`、`packages/react/src/styles.css`、`packages/data-grid/src/styles.css`、`tests/architecture/css-layers.test.ts`、`tests/browser/css-layer-order.spec.ts`、`docs/superpowers/plans/2026-12-06-phase-1-design-foundation-implementation.md`、README。

### 2.5 Tailwind 工具类（8 个唯一）

```text
bg-xui-background
bg-xui-surface
bg-xui-surface-raised
text-xui-foreground
text-xui-muted-foreground
border-xui-border
shadow-xui-floating
shadow-xui-modal
```

`packages/tailwind/src/index.css` 的 `@theme inline` 还定义了约 28 个 `--color-xui-*`、`--radius-xui-*`、`--shadow-xui-*`、`--font-xui-*` 映射；这些映射名与工具类一起改。

### 2.6 内部代码标识（遗漏项）

| 旧 | 新 | 位置 |
| --- | --- | --- |
| `__xuiLayoutChangeCount` | `__xLayoutChangeCount` | `tests/browser/phase-6.spec.ts`、`Phase6Probe` |
| `__xuiCommitCount` | `__xCommitCount` | 同上 |
| `__xuiLastCommit` | `__xLastCommit` | 同上 |
| `__xuiResizeRenderCount` | `__xResizeRenderCount` | `phase-6.spec.ts`、`DesktopShellProbe.tsx` |
| `XUI_SITE_BASE` | `X_SITE_BASE` | `scripts/site/assemble.mjs`、`apps/docs/vite.config.ts`、root scripts |
| `XUI_SITE_PORT` | `X_SITE_PORT` | `scripts/site/preview.mjs` |
| `XUI_DEMO_BASE` | `X_DEMO_BASE` | `examples/trading-terminal/vite.config.ts`、root scripts |
| `XUI_PW_PORT_OFFSET` | `X_PW_PORT_OFFSET` | `.github/workflows/ci.yml`、`playwright.config.ts`、tests、README |
| `XUI_REUSE_SERVERS` | `X_REUSE_SERVERS` | `playwright.config.ts`、tests、README |
| `XUI_VISUAL_BASELINES` | `X_VISUAL_BASELINES` | `tests/browser/visual.spec.ts`、root scripts |
| `@keyframes xui-spin` | `@keyframes x-spin` | `packages/react/src/styles.css`、`examples/trading-terminal/src/styles/terminal.css` |
| `animation: xui-spin` | `animation: x-spin` | 同上 |
| `useXuiVirtualizer` | `useXVirtualizer` | `packages/data-grid/src/engine/adapter.ts`、`grid/use-grid-virtualizer.ts` |

`XUI_*` 环境变量不是品牌文案；品牌 `XUI`（无下划线）保持不变。公共类型 `XuiDate` / `XuiTime` / `XuiOption` 是类型名，不在本次 `xui-` 前缀迁移内。

## 3. 内部实现与工具

| 位置 | 内容 | 处理 |
| --- | --- | --- |
| `scripts/docs/build.mjs` | 5 处正则：`--xui-*`、`[data-xui-density]`、`data-xui-theme` 文案 | 改为 `--x-*` / `data-x-density` / `data-x-theme`，否则 manifest 生成失效 |
| `scripts/site/preview.mjs` | `const prefix = '/xui'`（站点基路径） | **排除**（站点 URL） |
| `scripts/release/verify-packed.mjs` | `xui-react.tgz` 等 tarball 文件名、`@xui/*` 包名 | **包范围批次更新**（新 tarball 名由新包名派生） |
| `tests/architecture/css-layers.test.ts` | `xui.tokens/base/components` 断言 | 改为 `x.tokens/base/components` |
| `tests/browser/css-layer-order.spec.ts` | 同上 | 同上 |
| `tests/contracts/frozen-css.json` | 177 个类名、85 个变量、data 属性 | 重新生成 |
| `tests/contracts/frozen-tokens.json` | 224 个 `--xui-*` 值 | 重新生成 |
| `tests/contracts/frozen-props.json` / `frozen-behavior.md` / `frozen-visual.json` | 可能引用类名/视觉 ID | 检查后重新生成 |
| `apps/docs/public/components.json`、`llms.txt`、`src/generated/*` | 180/107/210 处类名/变量 | `docs:build` 重新生成 |
| `fixtures/release-consumer` | `data-xui-theme`、`--xui-*`、company 皮肤 | 更新并跑 packed gate |
| `examples/trading-terminal` | `data-xui-theme/density`、company CSS、`bg-xui-*`、`xui-button` 字符串 | 更新并跑终端 E2E/视觉 |
| `apps/docs/src/styles.css` | 152 处 `--xui-*` | 更新 |
| `docs/components/*.md`（48 个） | frontmatter 的 classes/dataAttributes/cssVariables、示例 | 更新并重新生成 manifest |
| `tests/browser/visual.spec.ts` / `tests/visual/__screenshots__` | 368 个基线，文件名不含 `xui` | 不改文件名；跑视觉 diff，像素应不变 |

## 4. 文件/目录名

```text
docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md
docs/superpowers/plans/2026-12-06-xui-v1-execution-program.md
```

- 这两个是历史计划文档文件名，不是运行时标识。改名会破坏大量文档链接，收益低。
- 建议：**保留**，在 NAMING-001 中标记为历史文档例外；如果主人要求“所有文件名也不含 xui”，再单独做一次带链接修复的 `git mv` 批次。

## 5. 不改的项

- 品牌 `XUI`（大写）、仓库 `xunserver/xui`、`github.com/xunserver/xui`、站点地址 `https://xunserver.cn/xui/` 与基路径 `/xui/`。
- 组件名（`Button`、`Calendar`、`DataGrid` 等）、目录名（`packages/react`、`packages/theme` 等）。
- 公开值类型名 `XuiDate`、`XuiTime`、`XuiOption`：它们是 API 类型名，不是 `xui-` 代码前缀；本次不改。若主人要求连类型名一起改，需要单独的公共契约决策。
- tarball 文件名会随新包名变化（例如 `@xunserver/x` → `xunserver-x-<version>.tgz`），由 release 脚本按新包名重新计算；旧 `xui-*.tgz` 不再使用。
- `pnpm-lock.yaml`、`node_modules`、`dist`、`.next`、测试产物。

## 5.1 已检查且无

以下位置没有发现需要改名的 `xui` 标识，记录在此避免被当成遗漏：

| 检查项 | 结果 |
| --- | --- |
| ARIA 属性 / `role` 中的 `xui`（`aria-xui*`、`role="xui"`） | 0 |
| 事件名 `onXui*` | 0 |
| 公开 hook `useXui*` | 0（`useXuiVirtualizer` 是 DataGrid 内部 adapter 别名，已单列） |
| context `displayName` 含 `xui` | 0 |
| `data-testid` 含 `xui` | 0 |
| 快照目录名含 `xui` | 0（368 个视觉基线文件均不含） |
| Next `transpilePackages` 含 `xui` | 0（历史 plan 有示例，当前 config 无） |
| pnpm `catalog` | 未使用 |
| `engines` / `publishConfig` 含 `xui` 前缀 | 0（包名变更另行处理） |
| CSS `@property` 注册名含 `xui` | 0 |

## 5.2 排除（保留旧名作记录）

以下内容**不参与 codemod**，保留旧名作为历史记录或由生成器覆盖：

- 历史 `docs/superpowers/plans/**`、`docs/adr/**`（包括 NAMING-001 的 “before” 列）、`docs/reviews/**`（包括本盘点）。
- 生成物：`apps/docs/public/**`、`apps/docs/src/generated/**`、`tests/contracts/**`、`tests/visual/**`。它们由 `pnpm docs:build`、`pnpm contracts:update` 和视觉证据流程重新生成；防回归测试不重复扫描生成物。
- `dist`、`node_modules`、`.next`、`test-results`、`playwright-report`、`coverage`。
- 品牌、仓库 URL、站点 URL/路径、旧 tarball 名。

历史 ADR、历史 plan、历史 review 中的旧名字（作为历史记录保留；NAMING-001 是新的现行契约）。历史文档中的 `@xui/*` 旧包名也保留，不作为当前导入示例。

## 6. 包名与 tarball 检查

```text
npm view @xunserver/x version            -> 404 (available)
npm view @xunserver/x-theme version      -> 404 (available)
npm view @xunserver/x-tailwind version   -> 404 (available)
npm view @xunserver/x-data-grid version  -> 404 (available)
```

新包名在 2026-12-08 均未占用；首次发布前需复查，并由主人在 npm 上为四个新包配置 Trusted Publishing。旧 `@xui/*` 从未发布，无需 deprecate，也不再发布；改名本身不升版本，Core 沿 `1.0.0-rc` 线、DataGrid 沿 `0.1.x` 线由下一次 Version Packages 自然推进。

## 7. 仓库内 `x-` 冲突检查

对 `packages`、`fixtures`、`examples`、`apps`、`docs`、`tests`、`scripts` 搜索：

```text
.x-*       0
--x-*      0
data-x-*   0
```

仓库内没有现成的 `x-` 命名冲突；外部消费方风险见 NAMING-001 第 4 节。

## 8. 复现命令

```bash
# 类别计数（示意）
rg -o '@xui/[a-zA-Z0-9._-]+' packages fixtures examples apps docs tests scripts .github | wc -l
rg -o '\.xui-[a-zA-Z0-9_-]+' packages fixtures examples apps docs tests scripts .github | sed 's/.*://' | sort -u | wc -l
rg -o 'data-xui-[a-zA-Z0-9_-]+' packages fixtures examples apps docs tests scripts .github | sed 's/.*://' | sort -u
rg -o -- '--xui-[a-zA-Z0-9_-]+' packages fixtures examples apps docs tests scripts .github | sed 's/.*://' | sort -u | wc -l
rg -oE '\b(bg|text|border|shadow)-xui-[a-zA-Z0-9_-]+' packages fixtures examples apps docs tests scripts .github | sed 's/.*://' | sort -u
rg -o '@layer xui\.[a-z]+' packages fixtures examples apps docs tests scripts .github | sed 's/.*://' | sort -u
```

DatePicker PR #46 合并后需重跑盘点；日历组件会新增 `.xui-calendar*`、`data-xui-*` 与 React Aria 相关测试，但不应改变本文的类别与迁移策略。
