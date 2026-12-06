# XUI Phase 4 独立验收报告

- 验收对象：PR #13 `f6671996ac640b30e9864507a3442b320edeb8fa`，已合并为 `main@944f2e6`
- 验收方式：独立工作区只读验收；重新安装依赖、重新构建、独立浏览器/SSR/打包探针；未采信开发方自测结论，未修改仓库
- 环境：Linux 6.8 / Node 24.21.0 / pnpm 11.25.0 / Playwright 1.55 Chromium
- 依据：`docs/superpowers/plans/2026-09-16-phase-4-form-and-choice-controls.md`、`docs/architecture.md`（§13–18、§52、§62；ARCH-008/010/011/014）
- 结论：**通过（PASS）**。14 个组件、状态词汇、Select/Combobox 分离、Field 组合、四 fixture、打包与引擎隔离均成立；无阻塞项。

## 1. 门禁结果

| 命令 | 结果 |
| --- | --- |
| `pnpm install --frozen-lockfile` | exit 0 |
| `pnpm verify` | exit 0；46 files / 216 tests passed |
| `pnpm test:browser` | exit 0；111 passed / 45 skipped |
| 独立功能/ARIA/主题探针 | 127 checks / 0 failed |
| 独立 SSR/API 探针 | 24 checks / 0 failed |
| 独立打包消费者 | 根导入 + 18 子路径 + CSS 全部可用 |

## 2. 组件覆盖

| 组件 | 通过项 |
| --- | --- |
| IconButton | `aria-label`、`type="button"`、variant/size、loading/disabled 阻止激活、尺寸随密度 |
| ButtonGroup | `role="group"`、orientation、子按钮分组 |
| Toggle | `pressed/defaultPressed/onPressedChange`、`aria-pressed`、`data-state` on/off |
| ToggleGroup | single/multiple value、`aria-checked`、roving focus |
| InputGroup | `$`/`USD` prefix/suffix、shared border、`:focus-within`、不持有 value |
| Textarea | 原生 textarea、onChange、token 背景 |
| NumberField | `type="number"`、min/step、tabular-nums、token 背景 |
| Checkbox | `checked/unchecked/indeterminate`、`aria-checked="mixed"`、`data-state`、原生 form |
| Switch | `checked`、`role="switch"`、无 indeterminate、原生 form |
| RadioGroup / Radio | group `value`、roving focus、可见 label、Field group 关联 |
| NativeSelect | 原生 `<select>`、`selectOption`、原生 onChange |
| Select | `value` + `open`、listbox、typeahead、无搜索输入、`textValue` |
| Combobox | `value`/`inputValue`/`open` 三态分离、app-side 过滤、集合滚动、FormData |
| Field 组合 | Input/Textarea/NumberField/Checkbox/Switch/RadioGroup/Select/Combobox 的 id/describedby/invalid/required |

## 3. 本轮修复逐项验证

| 修复 | 证据 |
| --- | --- |
| Radio 可见 label | `.xui-radio-label` 渲染 Free/Pro；`getByRole('radio', { name: 'Free' })` 命中；四 fixture 一致 |
| RadioGroup 与 Field 关联 | `Field.Root group` 下 `aria-labelledby` 指向 label，Label 无悬空 `for`；`invalid` 且无 `Field.Error` 时 describedby 不引用 error id，有 Error 时才引用 |
| Combobox selected value 与 query 分离 | fixture 表单提交只含 hidden input 的 selected value（query=zzz 时提交 aapl）；jsdom FormData 同样只含 selected value |
| Checkbox/Switch 原生表单 | `name/form/value/required` 支持：checked 时 FormData 为 `terms=yes`、`live=enabled` 且 valid；unchecked required 不提交且 `checkValidity()=false` |
| Select/Combobox 嵌套主题 | 嵌套 trading-light 下 Select/Combobox 内容使用最近作用域 token |

## 4. 公开面、打包与引擎隔离

- 公开 `.d.ts` 闭包无 `@tanstack` / `ColumnDef` / `Virtualizer` / `@radix-ui` / `@ariakit` / `Engine*` 等引擎名称。
- tarball 安装后根导入与 18 个子路径（button…toggle-group）全部可用；`styles.css`、theme、tailwind 可解析；exports 21 项。
- `@xui/react` 无 `tailwindcss` 依赖；交互叶子模块保留 `'use client'`；ButtonGroup/InputGroup/复合 index 保持 server-safe。
- 未出现 §18.4 / §23 延期组件（MultiSelect/TagInput/Creatable/Freeform/VirtualizedCombobox/PriceInput/SymbolPicker）。

## 5. 视觉验收与截图清单

共 71 张截图，路径 `artifacts/xui-phase4/shots-f667199/`（验收产物，不随本 PR 提交）。覆盖 3 主题 × 3 密度与状态矩阵：

- 主题/密度：`vite-react/{trading-dark,trading-light}-{compact,default,comfortable}-{page,controls}.png`、`company-theme/company-*-{page,controls}.png`、`no-tailwind/trading-dark-*-{page,controls}.png`、`next-rsc/trading-dark-*-{page,controls}.png`
- 状态：`vite-react/state-toggle-on|off|disabled-injected.png`、`state-checkbox-indeterminate|checked|unchecked|disabled-injected.png`、`state-switch-on|off|disabled-injected.png`、`state-radio-free|pro|labels.png`、`state-select-closed|open|typeahead|trigger-invalid-injected.png`、`state-combobox-closed|open|submitted|invalid-injected.png`、`state-input-group[-focus].png`、`state-textarea[-invalid-injected].png`、`state-number-field[-invalid-injected].png`、`state-native-select[-invalid-injected].png`、`state-icon-button.png`、`state-button-group.png`、`state-toggle-group.png`
- 主题重点：`company-theme/state-radio-labels.png`、`company-theme/state-combobox-submitted.png`、`company-theme/state-select-open.png`、`company-theme/state-combobox-open.png`、`vite-react/state-scoped-light-select-open.png`、`vite-react/state-scoped-light-combobox-open.png`

token 一致性：IconButton/Toggle/InputGroup/Textarea/NumberField/Checkbox/Switch/Radio/NativeSelect/Select/Combobox 的背景、边框、圆角、选中态与 `.xui-radio-label` 颜色均由语义 token 解析，实测计算值一致。

缺像素基线：仓库无视觉基线，本次只做 token/行为截图核对；列 Phase 8 缺口，不阻塞本阶段。

## 6. 非阻塞观察

- `Field.Root group` 是 RadioGroup 正确关联 label 的显式开关，已文档化；属于有意 API 设计。
- fixture 页面未提供布局样式，控件排列较紧凑，仅影响截图观感。
- 视觉回归基线与 CI 截图对比待 Phase 8 建设。

## 7. 复现

```bash
git clone https://github.com/xunserver/xui && cd xui
git checkout 944f2e6
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm verify
pnpm test:browser
```

独立探针（验收工作区，非仓库文件）：`artifacts/xui-phase4/workspace-f667199/.acceptance/{p34-functional,p34-api,p4-visual}.mjs`。
