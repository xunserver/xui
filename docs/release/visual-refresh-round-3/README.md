# XUI 视觉改版第三轮：浮层与反馈组件

基线为刚获取的 `origin/main` `394568e78ec7dd79e8fb6227f297807e28841398`。此轮覆盖 Issue [#66](https://github.com/xunserver/xui/issues/66) 中的 13 个浮层与反馈组件，并补齐每个组件的中文、英文示例。公用 Issue [#53](https://github.com/xunserver/xui/issues/53) 保持开放。

前两轮的视觉语言保持不变：语义令牌是唯一主题契约，控件共享同一套表面、边框、焦点、语气和禁用状态。本轮把该语言扩展到模态浮层、锚定浮层和反馈状态，并为窄屏、键盘焦点恢复和减少动态效果提供统一处理。公开 props、CSS 钩子、密度高度和交互契约均未改动。

## 本地预览

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm docs:dev
```

- 中文组件页：`http://127.0.0.1:4190/components/<slug>/`
- 英文组件页：`http://127.0.0.1:4190/en/components/<slug>/`
- 重点入口：`/components/alert-dialog/`、`/components/dialog/`、`/components/drawer/`、`/components/dropdown-menu/`、`/components/popover/`、`/components/tooltip/`
- 反馈入口：`/components/alert/`、`/components/empty-state/`、`/components/progress/`、`/components/skeleton/`、`/components/spinner/`、`/components/toast/`

文档站内置 `trading-dark` 与 `trading-light`，页头可切换主题和密度。每个组件页新增一个状态示例；打开浮层示例即可试用键盘、焦点和窄屏表现。

## 共用视觉语言

- **统一浮层表面**：Popover、菜单、Tooltip、Dialog、Alert Dialog、Drawer 沿用各自的语义背景、边框、圆角与阴影令牌，并统一内边距、滚动边界和焦点环。模态遮罩使用背景色混合加 1 px 模糊。
- **动效可关闭**：入场、骨架微光、旋转和不确定进度都使用既有 motion 令牌；`prefers-reduced-motion: reduce` 下全部停止，并保留静态可辨识状态。
- **触发器就是控件**：普通 Dialog / Drawer / Alert Dialog / Popover / Dropdown Menu / Tooltip 触发器获得与 Button 一致的表面、悬停、按下和焦点；用 `render` 组合到 Button 时保留 Button 变体。
- **动作按钮显式化**：Alert Dialog 的 Cancel 使用中性表面，Action 使用主色表面，不再依赖浏览器默认按钮。
- **窄屏约束**：内部浮层适配器把引擎测得的可用宽度注入 `--xui-floating-available-width`，发布 CSS 用它限制 Popover、菜单和 Tooltip 的宽度；发布 CSS 中不出现引擎变量。
- **语气不替换基础表面**：Alert 和 Toast 的 `background-color` 仍是 `--xui-surface` / `--xui-surface-raised`，通过 `--alert-accent` / `--toast-accent`、起始边框和低透明度渐变表达语气。

## 组件覆盖清单

| 组件 | 实际改进 | 已覆盖状态 |
| --- | --- | --- |
| Alert Dialog | Cancel / Action 成为真实按钮；内容面板增加遮罩模糊、入场动效、窄屏宽度和键盘焦点环。 | 打开、危险操作（render 组合危险 Button）、Escape / Cancel、焦点回到触发器、亮暗主题、390 px |
| Context Menu | 触发区域改为虚线目标面；菜单项、选中勾选、禁用项和子菜单箭头统一。根菜单与子菜单都使用可用宽度和 8 px 碰撞边距。 | 右键打开、键盘 Shift+F10、复选 / 单选、禁用项、320 / 390 px 长标签根菜单与子菜单、Escape 与焦点恢复、亮暗主题 |
| Dialog | 面板入场、遮罩模糊、页脚分隔、关闭按钮描边、长正文仅滚动 Body。 | 打开 / Escape、受控用法、长内容滚动、390 px、焦点陷阱与恢复 |
| Drawer | 按 `side` 从对应边缘滑入，左右方向在 RTL 下翻转；标题带浅色带，正文滚动，页脚操作保持可见。 | 右侧 / 左侧打开、390 px、Escape 与焦点恢复、亮暗主题 |
| Dropdown Menu | 菜单内容限制最大高度并滚动；分组标签、选中勾选、禁用色和子菜单箭头可辨。 | 打开、方向键、Escape、禁用项、`side="top"` / `align="end"`、亮暗主题 |
| Popover | 最大宽高与滚动边界；关闭按钮描边；入场淡入；按可用宽度避让窄屏。 | 打开 / 受控、`side="right"`、390 px 定位、Escape 与焦点恢复 |
| Tooltip | 文本内边距与字重提升；使用引擎箭头随锚点定位；最大宽度与淡入。 | 悬停 / 聚焦打开、上下左右四个方向、start / center / end 与 24 px 偏移、长文本贴边 shift、箭头指向锚点、390 px 定位、亮暗主题 |
| Alert | `--alert-accent` 语气描边与低透明度渐变；标题、描述和操作间距分层。 | 五种语气、危险语气加操作、亮暗主题对比度 |
| Empty State | 图标尺寸、28 rem 阅读宽度、间距和可换行操作组。 | 基础用法、图标 + 两个操作、390 px |
| Progress | 确定进度使用语义渐变；不确定进度增加扫动动画；轨道令牌保持不变。 | 0 / 25 / 60 / 100%、不确定、减少动态效果、实际绘制像素的填充 / 轨道对比度 |
| Skeleton | 在 `--skeleton-bg` 上叠加 `--skeleton-highlight` 微光，保持形状与 `aria-hidden`。 | text / rect / circle、加载卡片、减少动态效果 |
| Spinner | 轨道加前景弧线，三种尺寸几何不变，旋转周期改为 3 × slow 令牌。 | sm / md / lg、同行加载文字、`role="status"`、减少动态效果 |
| Toast | 语气描边和渐变、入场动效、视口安全区与滚动、关闭按钮命中区。 | 四种语气、危险语气 `role="alert"`、焦点不进入视口、390 px |

## 双语示例

13 个组件的中英文片段各新增一个状态示例，两个语言使用同一份可运行源码：

| 组件 | 新增示例 |
| --- | --- |
| Alert Dialog | `destructive`：不可逆操作与危险 Button 组合 |
| Context Menu | `selection`：复选项、单选项与分隔线 |
| Dialog | `scroll`：长内容只滚动 Body |
| Drawer | `left`：从左侧打开贴边面板 |
| Dropdown Menu | `placement`：上方、末端对齐与禁用项 |
| Popover | `placement`：右侧定位与窄屏避让 |
| Tooltip | `sides`：上、右、下、左四个方向；`alignment`：start / center / end 与 24 px 偏移 |
| Alert | `error`：危险语气、原因说明与下一步操作 |
| Empty State | `with-icon`：图标、清除筛选和新建操作 |
| Progress | `values`：0%、25%、60%、100% 与不确定状态 |
| Skeleton | `card`：圆形、文本、矩形组合的加载卡片 |
| Spinner | `sizes`：sm、md、lg 与同行加载文字 |
| Toast | `tones`：信息、成功、警告、危险四种通知 |

## 同场景前后对照

截图使用文档站官方主题，桌面为 1440 × 900，移动端为 390 × 844；浮层场景在打开状态下截取。

| 场景 | 改版前 | 改版后 |
| --- | --- | --- |
| Alert Dialog · 中文 · 深色 · 1440 | [前](before-alert-dialog-zh-dark-desktop.png) | [后](after-alert-dialog-zh-dark-desktop.png) |
| Alert Dialog · 英文 · 浅色 · 390 | [前](before-alert-dialog-en-light-mobile.png) | [后](after-alert-dialog-en-light-mobile.png) |
| Context Menu · 中文 · 浅色 · 1440 | [前](before-context-menu-zh-light-desktop.png) | [后](after-context-menu-zh-light-desktop.png) |
| Context Menu · 英文 · 深色 · 1440 | [前](before-context-menu-en-dark-desktop.png) | [后](after-context-menu-en-dark-desktop.png) |
| Dialog · 中文 · 深色 · 1440 | [前](before-dialog-zh-dark-desktop.png) | [后](after-dialog-zh-dark-desktop.png) |
| Dialog · 英文 · 浅色 · 390 | [前](before-dialog-en-light-mobile.png) | [后](after-dialog-en-light-mobile.png) |
| Drawer · 中文 · 深色 · 1440 | [前](before-drawer-zh-dark-desktop.png) | [后](after-drawer-zh-dark-desktop.png) |
| Drawer · 英文 · 浅色 · 390 | [前](before-drawer-en-light-mobile.png) | [后](after-drawer-en-light-mobile.png) |
| Dropdown Menu · 中文 · 浅色 · 1440 | [前](before-dropdown-menu-zh-light-desktop.png) | [后](after-dropdown-menu-zh-light-desktop.png) |
| Dropdown Menu · 英文 · 深色 · 1440 | [前](before-dropdown-menu-en-dark-desktop.png) | [后](after-dropdown-menu-en-dark-desktop.png) |
| Popover · 中文 · 深色 · 1440 | [前](before-popover-zh-dark-desktop.png) | [后](after-popover-zh-dark-desktop.png) |
| Popover · 英文 · 浅色 · 390 | [前](before-popover-en-light-mobile.png) | [后](after-popover-en-light-mobile.png) |
| Tooltip · 中文 · 浅色 · 1440 | [前](before-tooltip-zh-light-desktop.png) | [后](after-tooltip-zh-light-desktop.png) |
| Tooltip · 英文 · 深色 · 1440 | [前](before-tooltip-en-dark-desktop.png) | [后](after-tooltip-en-dark-desktop.png) |
| Alert · 中文 · 深色 · 1440 | [前](before-alert-zh-dark-desktop.png) | [后](after-alert-zh-dark-desktop.png) |
| Alert · 英文 · 浅色 · 1440 | [前](before-alert-en-light-desktop.png) | [后](after-alert-en-light-desktop.png) |
| Empty State · 中文 · 浅色 · 1440 | [前](before-empty-state-zh-light-desktop.png) | [后](after-empty-state-zh-light-desktop.png) |
| Empty State · 英文 · 深色 · 390 | [前](before-empty-state-en-dark-mobile.png) | [后](after-empty-state-en-dark-mobile.png) |
| Progress · 中文 · 深色 · 1440 | [前](before-progress-zh-dark-desktop.png) | [后](after-progress-zh-dark-desktop.png) |
| Progress · 英文 · 浅色 · 1440 | [前](before-progress-en-light-desktop.png) | [后](after-progress-en-light-desktop.png) |
| Skeleton · 中文 · 深色 · 1440 | [前](before-skeleton-zh-dark-desktop.png) | [后](after-skeleton-zh-dark-desktop.png) |
| Skeleton · 英文 · 浅色 · 390 | [前](before-skeleton-en-light-mobile.png) | [后](after-skeleton-en-light-mobile.png) |
| Spinner · 中文 · 浅色 · 1440 | [前](before-spinner-zh-light-desktop.png) | [后](after-spinner-zh-light-desktop.png) |
| Spinner · 英文 · 深色 · 1440 | [前](before-spinner-en-dark-desktop.png) | [后](after-spinner-en-dark-desktop.png) |
| Toast · 中文 · 深色 · 1440 | [前](before-toast-zh-dark-desktop.png) | [后](after-toast-zh-dark-desktop.png) |
| Toast · 英文 · 浅色 · 390 | [前](before-toast-en-light-mobile.png) | [后](after-toast-en-light-mobile.png) |

## 验证场景与结果

| 维度 | 覆盖 |
| --- | --- |
| 键盘 | Dialog / Drawer / Popover 用 Enter 或 Space 打开，Escape 关闭；Alert Dialog Escape 关闭；Dropdown Menu 方向键移动；Context Menu 用 Shift+F10 打开；Tooltip 聚焦打开。 |
| 焦点管理 | 模态浮层把焦点限制在内容内；关闭后焦点回到触发器；Toast 不把焦点移入 live region。 |
| 亮暗主题 | 13 个组件页均在 `trading-dark` 与 `trading-light` 下检查语义表面、语气边框和文字对比度。 |
| 窄屏与定位 | 390 × 844 下 Popover、Dropdown Menu、Tooltip、Drawer、Toast 的包围盒均在视口内；Drawer 左右侧与 RTL 方向共享同一布局。 |
| 减少动态效果 | Dialog、Popover、菜单、Drawer、Toast 的入场动画，Skeleton 微光，Spinner 旋转和不确定 Progress 在 reduce 下停止；无偏好时动画名仍存在。 |
| 加载与反馈 | Progress 确定 / 不确定、Skeleton 三种形状、Spinner 三种尺寸与 `role="status"`、Toast 四种语气与危险 `role="alert"`。 |
| 对比度 | Alert / Toast 正文、Tooltip、菜单禁用项与标签、Alert Dialog 两个按钮、Progress 填充均达到阈值。 |

关键状态对比度（浏览器实测）：

| 状态 | trading-dark | trading-light |
| --- | ---: | ---: |
| Alert 标题 / 表面 | 15.88:1 | 19.22:1 |
| Alert 描述 / 表面 | 7.28:1 | 5.77:1 |
| Alert 语气强调 / 表面 | 6.46:1 | 6.47:1 |
| Toast 标题 / 浮层表面 | 14.46:1 | 19.22:1 |
| Toast 描述 / 浮层表面 | 6.63:1 | 5.77:1 |
| Tooltip 文字 / 提示表面 | 17.08:1 | 18.21:1 |
| 菜单禁用项 / 菜单表面 | 6.63:1 | 5.77:1 |
| 菜单分组标签 / 菜单表面 | 6.63:1 | 5.77:1 |
| Alert Dialog 取消文字 / 填充 | 14.46:1 | 19.22:1 |
| Alert Dialog 确认文字 / 填充 | 5.17:1 | 6.70:1 |
| Progress 填充起点 / 轨道 | 4.64:1 | 6.87:1 |
| Progress 填充末端 / 轨道 | 3.84:1 | 5.96:1 |
| Progress 不确定带 / 轨道（减少动态） | 3.83:1 | 5.90:1 |
| Empty State 描述 / 页面 | 7.83:1 | 5.46:1 |

Skeleton 填充是装饰性 `aria-hidden` 占位，不承担文字或控件对比度要求。

## 回归证据

```sh
pnpm verify                 # 构建、类型、813 单元、consumer、打包、契约、时区
pnpm docs:check             # 生成产物一致
pnpm test:docs              # 137 个文档测试
pnpm test:visual            # 18 通过（基线已更新）
XUI_PW_PORT_OFFSET=9000 pnpm exec playwright test \
  tests/browser/docs.spec.ts tests/browser/docs-a11y.spec.ts \
  tests/browser/docs-visual.spec.ts tests/browser/docs-forms.spec.ts \
  tests/browser/docs-overlays.spec.ts --project=docs
# 120 通过
XUI_PW_PORT_OFFSET=9000 pnpm exec playwright test \
  tests/browser/phase-5.spec.ts tests/browser/phase-5-theme.spec.ts \
  tests/browser/phase-7.spec.ts tests/browser/phase-7-theme.spec.ts \
  tests/browser/phase-8-a11y.spec.ts tests/browser/overlay.spec.ts \
  tests/browser/overlay-theme.spec.ts tests/browser/review-round-2.spec.ts \
  tests/browser/phase-8-contrast.spec.ts tests/browser/axe.spec.ts
# 93 通过
XUI_PW_PORT_OFFSET=9000 pnpm test:browser
# 512 通过 / 840 跳过（完整项目矩阵）
```

- `tests/browser/docs-overlays.spec.ts` 是第三轮新增的回归：键盘开关、焦点恢复、390 px 浮层定位、减少动态效果、双主题表面与对比度，以及 Toast / Alert / Progress / 菜单状态。
- `tests/contracts/frozen-visual.json` 与 144 张视觉基线随有意视觉变更更新；部分相邻组件截图因页面高度变化产生 1 px 级位移。
- 未改动公开 props、CSS 钩子、语义令牌、密度高度或键盘交互；`@xunserver/xui` 只需 patch changeset。

## 评审问题修复（#68–#71）

| 问题单 | 修复内容 | 验证与证据 |
| --- | --- | --- |
| [#68](https://github.com/xunserver/xui/issues/68) Progress 深色填充对比度 | 确定态渐变起点改为与前景混色，不再向页面背景变暗；测试改为对实际渲染像素取色。 | `docs-overlays.spec.ts` 采样 25% / 60% 填充两端、轨道与减少动态下的不确定带；暗色最低 3.83:1，亮色最低 5.90:1。对比度表已按实测更新。[深色进度](followup/progress-dark-values-1440.png) |
| [#69](https://github.com/xunserver/xui/issues/69) 共享触发器改变 Date Picker | 通用 Popover 触发器规则排除 `.xui-date-picker-trigger`，恢复输入组内的分隔边框、零圆角、字号、字重、禁用与密度契约。 | 18 张 Date Picker 基线中 17 张与 `394568e` 逐字节一致（含全部关闭态）；唯一差异是打开态日历浮层的第三轮阴影/表面，差异区域限定在浮层，不在触发器行。`docs-overlays.spec.ts` 覆盖两主题、三档密度、焦点和禁用。[触发器](followup/date-picker-trigger-light-1440.png) |
| [#70](https://github.com/xunserver/xui/issues/70) Context Menu 长标签越界 | Context Menu 根菜单与子菜单适配器注入 `--xui-floating-available-width`，根菜单补上 8 px 碰撞边距。 | `docs-overlays.spec.ts` 在 320 / 390 px、两主题下向 Volume / Export 注入长标签，并覆盖触发器左右边缘的根菜单与子菜单；均保留 8 px 边距并完整留在视口，Escape 后焦点回到触发器。[390 px 长标签](followup/context-menu-long-label-dark-390.png) |
| [#71](https://github.com/xunserver/xui/issues/71) Tooltip 箭头指偏 | 用引擎 Arrow 元素替换固定 50% 的伪元素箭头，由浮层引擎按锚点、对齐、偏移、shift 和 flip 定位。 | 新增 Tooltip `alignment` 双语示例；`docs-overlays.spec.ts` 覆盖四方向、start / center / end、24 px 偏移、长文本贴边 shift，箭头中心始终落在触发器范围内且浮层保持相邻。[长文本箭头](followup/tooltip-long-text-arrow-390.png)、[对齐偏移](followup/tooltip-alignment-offset-light-390.png) |

上述问题单保持开放，等待原评审会话 `orca_session_id:f046981d-a918-47f4-afe3-35884509588c` 复验。

## 遗留事项

- 等待协调者安排独立评审；评审通过后由运维合并并上线验证。
- 公用 Issue #53 保持开放，本轮不关闭。
