---
name: "DatePicker"
nameZh: "日期选择器"
slug: "date-picker"
category: "forms"
package: "@xunserver/xui"
importPath: "@xunserver/xui/date-picker"
stability: "stable"
since: "1.0.0"
summary: "由分段日期输入框与日历浮层组成的民用日期控件。"
parts:
  - name: "DatePicker.Root"
    props: "DatePickerRootProps"
    element: "div"
  - name: "DatePicker.Input"
    props: "DatePickerInputProps"
    element: "div"
  - name: "DatePicker.Trigger"
    props: "DatePickerTriggerProps"
    element: "button"
  - name: "DatePicker.Content"
    props: "DatePickerContentProps"
    element: "div"
  - name: "DatePicker.Clear"
    props: "DatePickerClearProps"
    element: "button"
examples:
  - id: "basic"
    title: "基础用法"
    description: "使用 Field 提供标签与说明，并通过受控值同步当前日期。"
typeShapes:
  - "DatePickerRootProps"
propDefaults: {}
a11y:
  keyboard:
    - keys: "0-9"
      description: "Type digits into the focused segment; the field advances in locale order when a segment fills."
      descriptionZh: "在聚焦的分段中输入数字，填满后按 locale 顺序前进到下一段。"
    - keys: "ArrowLeft / ArrowRight"
      description: "Move focus between date segments."
      descriptionZh: "在日期分段之间移动焦点。"
    - keys: "ArrowUp / ArrowDown"
      description: "Change the value of the focused segment."
      descriptionZh: "增减当前分段的值。"
    - keys: "Enter"
      description: "Commit a complete, valid display."
      descriptionZh: "提交完整且合法的显示值。"
    - keys: "Escape"
      description: "Restore the last committed value; while the calendar is open, close only the popover."
      descriptionZh: "恢复最近一次提交的值；日历展开时只关闭浮层。"
    - keys: "Tab"
      description: "Leave the field and commit a valid display."
      descriptionZh: "离开输入框并提交合法的显示值。"
    - keys: "Arrow / Home / End / PageUp / PageDown"
      description: "Move within the calendar grid; Enter or Space selects a day."
      descriptionZh: "在日历网格中移动；Enter 或 Space 选择日期。"
  notes:
    - "值始终是民用 YYYY-MM-DD 字符串；公开 API 不进行 Date 或时区换算。"
    - "输入使用引擎原生的按段录入，顺序由 locale 决定；没有数字流解析，也没有 MMDDYYYY/YYYYMMDD 重排。"
    - "任何完整输入只要不是真实日期、超出 min/max 或被 isDateDisabled 拒绝，就视为非法：不会调用 onValueChange，隐藏表单输入保持为空，并报告 onInvalidChange；不完整输入的判定相同。"
    - "Escape 在不调用 onValueChange 的情况下恢复最近一次提交的值；展开的浮层只把 Escape 用于关闭。非法显示值在失焦时保留用户输入。"
theming:
  classes: [".x-date-picker", ".x-date-picker-field", ".x-date-picker-segment"]
  dataAttributes: ["data-invalid", "data-disabled", "data-readonly"]
  cssVariables: []
related: ["calendar", "field", "popover"]
contentLocale: zh-CN
whenToUse:
  - 需要键盘直接录入日期，同时保留日历选择入口时使用。
  - 日期必须保持为 YYYY-MM-DD 民用字符串、不能发生时区换算时使用。
  - 需要用 Field 提供标签、描述、错误与必填语义时使用。
notes:
  - DatePicker.Trigger 与 DatePicker.Clear 默认使用带可访问名称的图标按钮；省略 children 或传入 null 都回退到默认图标与名称，传入文本则覆盖。
  - 日历浮层复用 Calendar 的公开表面，外层 Popover 不再叠加第二层边框或阴影。
  - 值始终是民用 YYYY-MM-DD 字符串；公开 API 不进行 Date 或时区换算。
  - 输入使用引擎原生的按段录入，没有数字流解析，也不会按 MMDDYYYY 或 YYYYMMDD 重排。
  - 不完整或非法输入不会调用 onValueChange，隐藏表单值保持为空，并通过 onInvalidChange 报告。
  - 打开浮层时 Escape 只关闭浮层；输入框内的 Escape 恢复最近一次提交的值。
keywords:
  - 日期选择器
  - 日期
  - 分段输入
propsZh:
  value: 受控日期，使用民用 YYYY-MM-DD 字符串；null 表示无值。
  defaultValue: 非受控用法下的初始日期。
  onValueChange: 提交有效日期时返回下一个 YYYY-MM-DD 值，清空时返回 null。
  open: 受控的日历浮层展开状态。
  defaultOpen: 非受控用法下的初始展开状态。
  onOpenChange: 日历浮层展开状态变化时调用。
  min: 可选择的最早日期，包含边界。
  max: 可选择的最晚日期，包含边界。
  isDateDisabled: 返回某个日期是否不可选择。
  today: 固定“今天”的民用日期，用于确定性渲染。
  name: 隐藏表单输入的名称。
  form: 拥有隐藏表单输入的表单 id。
  disabled: 禁用整个日期选择器。
  readOnly: 保持可读但不可编辑。
  required: 把字段标记为必填。
  invalid: 受控的非法状态，会与 Field 的 invalid 合并。
  onInvalidChange: 输入变为非法或恢复合法时调用。
  children: 组合 DatePicker 各部件的内容。
propsEn:
  onInvalidChange: "Called when the field transitions between valid and invalid input."
---

## 概述
DatePicker 把分段日期输入框与 Calendar 浮层组合在一起。键入时编辑日期分段；在日历中选择某天后，输入框更新并关闭浮层。

## 用法
```tsx
import { DatePicker, Field } from '@xunserver/xui'

<Field.Root>
  <Field.Label>Due date</Field.Label>
  <DatePicker.Root defaultValue="2026-03-05" today="2026-03-05">
    <DatePicker.Input />
    <DatePicker.Trigger />
    <DatePicker.Content />
    <DatePicker.Clear />
  </DatePicker.Root>
  <Field.Description>Pick a settlement date.</Field.Description>
</Field.Root>
```

没有 `Field.Root` 时，`DatePicker.Input` 回退为 `aria-label="Date"`；只要存在可见标签或描述，就应把它包在 Field 中。

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/date-picker` 导入部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `DatePicker.Root`

属性类型：`DatePickerRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 受控日期，使用民用 YYYY-MM-DD 字符串；null 表示无值。 | `XDate \| null` | — |
| `defaultValue` | 非受控用法下的初始日期。 | `XDate \| null` | — |
| `onValueChange` | 提交有效日期时返回下一个 YYYY-MM-DD 值，清空时返回 null。 | `((value: XDate \| null) => void)` | — |
| `open` | 受控的日历浮层展开状态。 | `boolean` | — |
| `defaultOpen` | 非受控用法下的初始展开状态。 | `boolean` | — |
| `onOpenChange` | 日历浮层展开状态变化时调用。 | `((open: boolean) => void)` | — |
| `min` | 可选择的最早日期，包含边界。 | `XDate` | — |
| `max` | 可选择的最晚日期，包含边界。 | `XDate` | — |
| `isDateDisabled` | 返回某个日期是否不可选择。 | `((date: XDate) => boolean)` | — |
| `today` | 固定“今天”的民用日期，用于确定性渲染。 | `XDate` | — |
| `name` | 隐藏表单输入的名称。 | `string` | — |
| `form` | 拥有隐藏表单输入的表单 id。 | `string` | — |
| `disabled` | 禁用整个日期选择器。 | `boolean` | — |
| `readOnly` | 保持可读但不可编辑。 | `boolean` | — |
| `required` | 把字段标记为必填。 | `boolean` | — |
| `invalid` | 受控的非法状态，会与 Field 的 invalid 合并。 | `boolean` | — |
| `onInvalidChange` | 输入变为非法或恢复合法时调用。 | `((invalid: boolean) => void)` | — |
| `children` | 组合 DatePicker 各部件的内容。 | `ReactNode` | — |

### `DatePicker.Input`

属性类型：`DatePickerInputProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `data-testid` | 转发到渲染元素上的测试标识。 | `string` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `DatePicker.Trigger`

属性类型：`DatePickerTriggerProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `data-testid` | 转发到渲染元素上的测试标识。 | `string` | — |

### `DatePicker.Content`

属性类型：`DatePickerContentProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `side` | 浮层相对触发器的首选方向。 | `'top' \| 'right' \| 'bottom' \| 'left'` | — |
| `align` | 浮层相对于触发器的对齐方式。 | `'start' \| 'center' \| 'end'` | — |
| `distance` | 触发器与浮层之间的距离，单位为像素。 | `number` | — |
| `alignmentOffset` | 沿对齐轴方向的偏移量。 | `number` | — |
| `keepInView` | 在可能的情况下让浮层保持位于视口内。 | `boolean` | — |
| `viewportPadding` | 与视口边缘保持的最小距离。 | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | — |
| `onDismiss` | 通知被关闭时调用。 | `((reason: PopoverDismissReason) => void)` | — |
| `data-testid` | 转发到渲染元素上的测试标识。 | `string` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `DatePicker.Clear`

属性类型：`DatePickerClearProps`。渲染为 `<button>`。

没有组件专属属性，只接受下方列出的原生属性。

### 类型结构

#### `DatePickerRootProps`

```ts
export interface DatePickerRootProps {
    value?: XDate | null | undefined;
    defaultValue?: XDate | null | undefined;
    onValueChange?: ((value: XDate | null) => void) | undefined;
    open?: boolean | undefined;
    defaultOpen?: boolean | undefined;
    onOpenChange?: ((open: boolean) => void) | undefined;
    min?: XDate | undefined;
    max?: XDate | undefined;
    isDateDisabled?: ((date: XDate) => boolean) | undefined;
    today?: XDate | undefined;
    name?: string | undefined;
    form?: string | undefined;
    disabled?: boolean | undefined;
    readOnly?: boolean | undefined;
    required?: boolean | undefined;
    invalid?: boolean | undefined;
    onInvalidChange?: ((invalid: boolean) => void) | undefined;
    children?: ReactNode;
}
```

## 无障碍
输入框使用 React Aria 的分段日期输入，浮层承载 Calendar 网格。存在 Field 父级时，输入框引用生成的标签、描述与错误 id，并把 `invalid` 与 `Field.Root invalid` 合并。没有 Field 时回退为 `aria-label="Date"`。

输入框内的 Escape 会把显示值恢复为最近一次提交的日期，且不调用 `onValueChange`。浮层展开时，Escape 交给浮层，只关闭该层、保留值，并把焦点留在输入框中。

### Keyboard entry

`DatePicker.Input` 是分段字段。数字填入当前聚焦的分段，填满后按 **locale 顺序**前进，因此 en-US（`M/D/Y`）输入 `03212026` 会得到 `2026-03-21`（月 `03`、日 `21`、年 `2026`），ja-JP（`Y/M/D`）输入 `20260321` 会得到同一天。分段顺序、焦点前进、方向键编辑与退格都由引擎原生处理。填满后的显示值只是候选：只有按 Enter、失焦、粘贴完整 ISO 日期或选择日历日期时才提交 `onValueChange`，输入快慢不会改变结果。

支持：

- 从某个分段开始、按 locale 顺序连续键入。
- 粘贴完整的 ISO `YYYY-MM-DD` 日期（写入前先校验）。
- 日历选择、用指针或 ArrowLeft/ArrowRight 在分段间导航，以及 `Tab`。
- Enter 提交完整且合法的显示值；失焦提交合法显示值；Escape 恢复最近一次提交的值。

不支持，也从不猜测：

- 把任意起点、连续八位的数字流重排为 `MMDDYYYY` 或 `YYYYMMDD`。
- 当键入顺序与 locale 分段顺序不一致时进行重排。
- 短年份：`202`、`26` 等属于不完整输入，永远不会提交。
- en-US 的“年份在前”连续输入 `YYYYMMDD`：年份填满后，`M/D/Y` 顺序中没有下一个分段，剩余数字会开始新的年份输入。请先键入年份，再导航到月、日，或粘贴完整 ISO 日期。

例如 en-US 的“月份在前”`20260321` 不是受支持的顺序，它会以不完整或非法结束，绝不会提交成 `6032-02-02` 或其他与可见分段不一致的日期。

提交规则：

- 显示值始终是唯一事实源。只有月、日、年都完整，且候选值是真实日期、位于 `min`/`max` 内、未被 `isDateDisabled` 拒绝时，它才成为候选值；候选值本身不会提交。
- `onValueChange` 只在这些显式结束信号触发：按 Enter、焦点离开整个字段、粘贴完整 ISO 日期、在日历中选日、清空（`null`），以及外部受控 `value` 变化。
- 没有定时器、防抖或“稳定期”参与提交；分段填满从不 emit。发出的值始终等于提交那一刻按 locale 顺序排列的可见分段所拼出的日期，因此顺序错误的数字流不会提交中间日期。
- 不完整或非法显示值不会写入 `value`、不会 emit，保留用户键入的文本，并把字段标记为非法；隐藏表单输入保持最近一次提交的值。
- 已提交后按退格、Delete、方向键或继续键入只改显示，不改 `value`、不 emit；显示与 `value` 不一致期间字段报告非法，直到出现新的完整合法显示值。Escape 把显示恢复为 `value`。
- 非法的完整显示值在失焦时保留用户键入的文本，不会被约束成另一个日期。
- 隐藏表单输入只携带最近一次提交的值，绝不携带未提交的显示值；键入的日期靠 Enter 或失焦先完成提交，未失焦就卸载不会自动提交。

**键盘**

- **0-9**：在聚焦的分段中输入数字，填满后按 locale 顺序前进到下一段。
- **ArrowLeft / ArrowRight**：在日期分段之间移动焦点。
- **ArrowUp / ArrowDown**：增减当前分段的值。
- **Enter**：提交完整且合法的显示值。
- **Escape**：恢复最近一次提交的值；日历展开时只关闭浮层。
- **Tab**：离开输入框并提交合法的显示值。
- **Arrow / Home / End / PageUp / PageDown**：在日历网格中移动；Enter 或 Space 选择日期。

**语义说明**

- 值始终是民用 YYYY-MM-DD 字符串；公开 API 不进行 Date 或时区换算。
- 输入使用引擎原生的按段录入，顺序由 locale 决定；没有数字流解析，也没有 MMDDYYYY/YYYYMMDD 重排。
- 任何完整输入只要不是真实日期、超出 min/max 或被 isDateDisabled 拒绝，就视为非法：不会调用 onValueChange，隐藏表单输入保持为空，并报告 onInvalidChange；不完整输入的判定相同。
- Escape 在不调用 onValueChange 的情况下恢复最近一次提交的值；展开的浮层只把 Escape 用于关闭。非法显示值在失焦时保留用户输入。

## 主题定制
使用 Field 的边框、危险与焦点角色、surface/raised 以及 Calendar 的 token；没有引入新的语义 token。`data-readonly` 为只读字段提供默认光标的样式钩子。

**类名**

- `.x-date-picker`
- `.x-date-picker-field`
- `.x-date-picker-segment`

**数据属性**

- `data-disabled`
- `data-invalid`
- `data-readonly`

**CSS 变量**

_None._

## 示例
### 基础用法

使用 Field 提供标签与说明，并通过受控值同步当前日期。

已发布源码：[`docs/examples/date-picker/basic.tsx`](../examples/date-picker/basic.tsx)。

```tsx
import { useState } from 'react'
import { DatePicker, Field, type XDate } from '@xunserver/xui'

export default function DatePickerBasic() {
  const [value, setValue] = useState<XDate | null>('2026-03-05')
  return (
    <div data-testid="example-date-picker-basic">
      <Field.Root>
        <Field.Label>Due date</Field.Label>
        <DatePicker.Root value={value} onValueChange={setValue} today="2026-03-05">
          <DatePicker.Input />
          <DatePicker.Trigger />
          <DatePicker.Content />
          <DatePicker.Clear />
        </DatePicker.Root>
        <Field.Description>Uses Field for the label and help text wiring.</Field.Description>
      </Field.Root>
      <output data-testid="example-date-picker-value">{value ?? ''}</output>
    </div>
  )
}
```

## 相关组件
Calendar 提供网格；Field 负责标签、描述、错误、非法、禁用与必填语义。

- [日历](./calendar.md) — 可访问的单日期日历网格，使用 YYYY-MM-DD 民用日期值。
- [表单域](./field.md) — 组合标签、控件、描述和错误信息，并共享 id 与 ARIA 属性。
- [气泡卡片](./popover.md) — 锚定在触发器上的非模态浮层。
