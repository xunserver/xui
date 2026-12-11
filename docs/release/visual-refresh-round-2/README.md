# XUI 视觉改版第二轮：表单、动作组件与入门文档

基线为刚获取的 `origin/main` `4e32f4fc2906fa3eb6334d82d8a6c5f6f1af7848`。此轮覆盖 Issue [#57](https://github.com/xunserver/xui/issues/57) 中的 15 个组件，以及中英文组件索引、Installation 与 Theming 指南。公用 Issue [#53](https://github.com/xunserver/xui/issues/53) 保持开放。

第一轮的视觉语言保持不变：语义令牌是唯一主题契约，控件使用同一套表面、边框、焦点、错误和禁用状态；本轮把该语言扩展到分组动作、选择、文本输入和浮层选择控件，并压缩示例与指南的垂直节奏。

## 本地预览

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm docs:dev
```

- 中文首页：`http://127.0.0.1:4190/`
- 英文首页：`http://127.0.0.1:4190/en/`
- 组件索引：`/components/` 与 `/en/components/`
- 入门指南：`/guides/installation/`、`/guides/theming/` 及对应 `/en/` 路径
- 重点组件：`/components/toggle-group/`、`/components/calendar/`、`/components/date-picker/`、`/components/select/`

文档站内置 `trading-dark` 与 `trading-light`，页头可切换主题和密度（紧凑 / 默认 / 宽松）。

## 组件覆盖清单

| 组件 | 实际改进 | 已覆盖状态 |
| --- | --- | --- |
| Button Group | 贴合边只保留一条可见边；悬停、键盘焦点和按下项提升层级，圆角仍只落在首尾。 | 水平 / 垂直、悬停、焦点、按下、禁用子项 |
| Icon Button | 保持方形点击区；加载态显示旋转指示并隐藏字形；禁用态改为明确的弱化表面而非仅降透明度。 | 默认、轮廓、危险、加载、禁用、sm 尺寸、焦点 |
| Toggle | 按下态使用主色浅填充、主色边框、内描边和加粗文字；outline/ghost/primary/danger 均有独立按下表现。 | 未按下、按下、outline 按下、禁用、焦点、尺寸 |
| Toggle Group | 分段边框、选中项层级和焦点项层级统一；单选与多选共享同一按下语言。 | 单选、多选、方向键、焦点、禁用 |
| Calendar | 28 px 紧凑日期单元；选中实心主色、今天主色描边、跨月弱化、禁用弱化；月份与星期跟随文档语言。 | 选中、今天、跨月、禁用、窄屏、方向键、翻月 |
| Checkbox | 18 px 勾选框与 1.5 px 边框；悬停、选中、不确定、错误内描边；禁用选中使用弱化填充和可读勾号。 | 未选、选中、不确定、错误、禁用选中 / 未选 |
| Combobox | 输入框增加搜索图标与统一表面；选中项加粗并显示勾号；错误、禁用和焦点与文本控件一致。 | 打开、过滤、选中、错误、禁用、键盘 |
| Date Picker | 把分段输入、日历触发和清除合并为单一外壳；焦点环落在整个控件；错误、禁用、只读分别可辨。 | 输入、粘贴、清除、错误、禁用、只读、打开日历、窄屏 |
| Input Group | 统一表面和 `focus-within` 焦点环；通过 `:has()` 支持错误与禁用；前后缀分隔线更清晰。 | 前缀、后缀、附加项、焦点、错误、禁用 |
| Native Select | 自绘下拉箭头，统一表面、悬停、焦点、错误与禁用状态。 | 默认、禁用、错误、焦点 |
| Number Field | 使用统一输入表面和等宽数字；补全悬停、焦点、错误、只读与禁用。 | 默认、错误、只读、禁用、焦点 |
| Radio Group | 18 px 单选圆点；选中内描边、错误内描边、悬停和禁用标签；水平与垂直间距分层。 | 选中、未选、水平 / 垂直、错误、禁用组、方向键 |
| Select | 触发器增加箭头；打开态显示内描边；选中项浅主色背景并加粗；禁用、错误与焦点统一。 | 默认、受控、打开、选中、错误、禁用、键盘 |
| Switch | 36 × 20 轨道、带阴影滑块；选中滑块使用主色前景；悬停、焦点、错误和禁用均有独立表面。 | 开、关、禁用开 / 关、错误、焦点 |
| Textarea | 统一输入表面与内边距；悬停、焦点、错误、只读和禁用可辨；禁用时禁用缩放手柄。 | 默认、错误、只读、禁用、焦点、窄屏 |

## 文档页面

- **组件索引（中 / 英）**：新增 48 Core、49 文档条目、2 套官方主题、29 个语义令牌的统计条；每个分类增加一句用途说明；卡片显示导入路径与示例数量；320 / 390 px 单列布局无横向溢出。
- **Installation（中 / 英）**：四步结构（安装依赖、样式顺序、主题与密度、第一个组件），包含必需 / 可选包卡片、可复制代码块、双主题实时控件预览和下一步链接。
- **Theming（中 / 英）**：并排展示 `trading-dark` 与 `trading-light` 的实时表单控件；三档密度实测控件高度递增；语义令牌按表面 / 状态 / 圆角阴影 / 交易领域分组，并显示颜色样本。
- **CJK**：文档站把 `--xui-font-sans` 指向内置 Noto Sans SC 子集；组件内部的中文标签不再落回系统字体缺失的方框。示例通过 `LocaleProvider` 使用 `zh-CN` / `en-US`，中文日历显示“2026年3月”和中文星期。

## 同场景前后对照

截图均为 1440 × 900 或 390 × 844（移动端），使用文档站官方主题。

| 场景 | 改版前 | 改版后 |
| --- | --- | --- |
| 组件索引 · 中文 · 深色 · 1440 | [前](before-components-index-zh-desktop-dark.png) | [后](after-components-index-zh-desktop-dark.png) |
| 组件索引 · 英文 · 浅色 · 1440 | [前](before-components-index-en-desktop-light.png) | [后](after-components-index-en-desktop-light.png) |
| Installation · 中文 · 深色 · 1440 | [前](before-installation-zh-desktop-dark.png) | [后](after-installation-zh-desktop-dark.png) |
| Installation · 英文 · 浅色 · 1440 | [前](before-installation-en-desktop-light.png) | [后](after-installation-en-desktop-light.png) |
| Theming · 中文 · 浅色 · 1440 | [前](before-theming-zh-desktop-light.png) | [后](after-theming-zh-desktop-light.png) |
| Theming · 英文 · 深色 · 1440 | [前](before-theming-en-desktop-dark.png) | [后](after-theming-en-desktop-dark.png) |
| Toggle 状态 · 中文 · 浅色 | [前](before-toggle-states-zh-desktop-light.png) | [后](after-toggle-states-zh-desktop-light.png) |
| Toggle Group · 中文 · 深色 | [前](before-toggle-group-zh-desktop-dark.png) | [后](after-toggle-group-zh-desktop-dark.png) |
| Icon Button · 中文 · 深色 | [前](before-icon-button-zh-desktop-dark.png) | [后](after-icon-button-zh-desktop-dark.png) |
| Button Group · 中文 · 浅色 | [前](before-button-group-zh-desktop-light.png) | [后](after-button-group-zh-desktop-light.png) |
| Checkbox 状态 · 中文 · 浅色 | [前](before-checkbox-states-zh-desktop-light.png) | [后](after-checkbox-states-zh-desktop-light.png) |
| Checkbox 状态 · 中文 · 深色 · 390 | [前](before-checkbox-states-zh-mobile-dark.png) | [后](after-checkbox-states-zh-mobile-dark.png) |
| Radio Group 状态 · 中文 · 深色 | [前](before-radio-states-zh-desktop-dark.png) | [后](after-radio-states-zh-desktop-dark.png) |
| Switch 状态 · 中文 · 浅色 | [前](before-switch-states-zh-desktop-light.png) | [后](after-switch-states-zh-desktop-light.png) |
| Native Select 状态 · 中文 · 浅色 | [前](before-native-select-states-zh-desktop-light.png) | [后](after-native-select-states-zh-desktop-light.png) |
| Native Select 状态 · 中文 · 浅色 · 390 | [前](before-native-select-states-zh-mobile-light.png) | [后](after-native-select-states-zh-mobile-light.png) |
| Input Group · 中文 · 深色 | [前](before-input-group-zh-desktop-dark.png) | [后](after-input-group-zh-desktop-dark.png) |
| Number Field 状态 · 中文 · 浅色 | [前](before-number-field-states-zh-desktop-light.png) | [后](after-number-field-states-zh-desktop-light.png) |
| Textarea 状态 · 中文 · 深色 | [前](before-textarea-states-zh-desktop-dark.png) | [后](after-textarea-states-zh-desktop-dark.png) |
| Select · 中文 · 浅色 | [前](before-select-zh-desktop-light.png) | [后](after-select-zh-desktop-light.png) |
| Combobox · 中文 · 深色 | [前](before-combobox-zh-desktop-dark.png) | [后](after-combobox-zh-desktop-dark.png) |
| Date Picker · 中文 · 浅色 | [前](before-date-picker-zh-desktop-light.png) | [后](after-date-picker-zh-desktop-light.png) |
| Calendar · 中文 · 深色 | [前](before-calendar-zh-desktop-dark.png) | [后](after-calendar-zh-desktop-dark.png) |
| Calendar · 中文 · 浅色 · 390 | [前](before-calendar-zh-mobile-light.png) | [后](after-calendar-zh-mobile-light.png) |

## 验证场景与结果

| 维度 | 覆盖 |
| --- | --- |
| 桌面 | 1440 × 900，官方深色与浅色主题 |
| 窄屏 | 390 × 844 与 320 × 844；组件索引、两份指南、15 个组件页均无横向溢出 |
| 键盘 | Tab 焦点环、Toggle Group 与 Radio Group 方向键、Calendar 方向键、Select / Combobox / Date Picker 的 Enter / Escape、源码区阅读顺序 |
| 错误与禁用 | 每个家族至少一个错误用例和一个禁用用例；错误边框与错误文字同时存在 |
| CJK | 中文首页与指南的代码块、组件页中文说明、页头中文按钮、Calendar 中文月份与星期；CDP 校验实际平台字体包含 Noto Sans SC |
| 无障碍 | 两种主题下的 axe WCAG 2A / AA 扫描；页头、表单与状态文字对比度 ≥ 4.5:1 |

关键状态对比度（浏览器实测）：

| 状态 | trading-dark | trading-light |
| --- | ---: | ---: |
| Toggle 按下文字 / 填充 | 17.08:1 | 18.21:1 |
| Toggle 禁用文字 / 填充 | 7.83:1 | 5.46:1 |
| Checkbox 勾号 / 选中填充 | 5.17:1 | 6.70:1 |
| Checkbox 禁用勾号 / 填充 | 7.83:1 | 5.46:1 |
| Select 触发器文字 / 填充 | 15.88:1 | 19.22:1 |
| Calendar 选中文字 / 填充 | 5.17:1 | 6.70:1 |
| Textarea 错误边框 / 页面 | 6.95:1 | 6.13:1 |
| Native Select 错误边框 / 页面 | 6.95:1 | 6.13:1 |
| Field 错误文字 / 页面 | 6.95:1 | 6.13:1 |

## 回归证据

```sh
pnpm verify          # 构建、类型、单元、consumer、打包、契约、时区
pnpm docs:check      # 生成产物一致
pnpm test:docs       # 123 个文档测试
XUI_PW_PORT_OFFSET=3000 pnpm test:visual             # 18 通过 / 12 跳过
XUI_PW_PORT_OFFSET=3000 pnpm test:browser            # 489 通过 / 828 跳过（项目矩阵）
XUI_PW_PORT_OFFSET=3000 pnpm exec playwright test \
  tests/browser/docs.spec.ts tests/browser/docs-a11y.spec.ts \
  tests/browser/docs-visual.spec.ts tests/browser/docs-forms.spec.ts --project=docs
# 101 通过
```

- `tests/browser/docs-forms.spec.ts` 是第二轮新增的回归：状态辨识、焦点环、错误 / 禁用、组合控件交互、主题与密度预览、CJK 平台字体以及 320 / 390 px 溢出。
- `tests/browser/visual.spec.ts` 与 `tests/contracts/frozen-visual.json` 已按有意视觉变更更新；契约快照通过 `pnpm contracts:update` 重新生成。
- Date Picker 在中文文档中使用年-月-日顺序（`zh-CN`），英文页保持月-日-年；相关文档测试已改为按 `data-segment-type` 定位，保留输入、粘贴、清除、提交与非法输入契约。
- DataGrid 列宽测试在读取缩放句柄前先把表头滚入视口。表单控件略微增高后 fixture 页面变长，拖拽交互本身未变。

## 遗留事项

- 等待协调者安排独立评审；评审通过后由运维合并上线。
- 公用 Issue #53 保持开放，本轮不关闭。
- 未改动公开 props、CSS 钩子、密度令牌或交互契约；`@xui/react` 只需 patch changeset。
