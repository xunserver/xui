---
name: Calendar
nameZh: 日历
slug: calendar
category: forms
package: "@xui/react"
importPath: "@xui/react/calendar"
stability: stable
since: 1.0.0
summary: 可访问的单日期日历网格，使用 YYYY-MM-DD 民用日期值。
parts:
  - name: Calendar.Root
    props: CalendarRootProps
    element: div
  - name: Calendar.Header
    props: CalendarHeaderProps
    element: div
  - name: Calendar.Title
    props: CalendarTitleProps
    element: h2
  - name: Calendar.PrevButton
    props: CalendarPrevButtonProps
    element: button
  - name: Calendar.NextButton
    props: CalendarNextButtonProps
    element: button
  - name: Calendar.Grid
    props: CalendarGridProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 内联月历，使用 YYYY-MM-DD 值并暴露 APG 网格语义。
typeShapes:
  - CalendarRootProps
propDefaults: {}
a11y:
  keyboard:
    - keys: 方向键
      descriptionZh: 按天或按周移动日期。
    - keys: Home / End
      descriptionZh: 移动到当前周的边界。
    - keys: PageUp / PageDown
      descriptionZh: 切换到上个月或下个月。
    - keys: Enter / Space
      descriptionZh: 选择当前日期。
  notes:
    - 网格使用 role=grid、gridcell、aria-selected、aria-current="date" 和 aria-disabled。
theming:
  classes:
    - .xui-calendar
    - .xui-calendar-grid
    - .xui-calendar-day
  dataAttributes:
    - data-selected
    - data-today
    - data-outside-month
    - data-disabled
    - data-readonly
  cssVariables: []
related:
  - field
contentLocale: zh-CN
whenToUse:
  - 需要在页面中直接展示月历并选择单个日期时使用。
  - 需要遵循 APG 网格键盘模型、让读屏器理解日期与选中状态时使用。
  - 需要受控月份、最小/最大日期或自定义不可选日期时使用。
notes:
  - Calendar 只处理民用日期 YYYY-MM-DD，不做时区换算；需要时间时由应用处理。
  - 不可选日期用 isDateDisabled 表达，并同时提供可理解的说明。
  - 需要输入框与浮层组合时用 DatePicker；Calendar 是内联网格。
  - 月份受控时同时处理 onMonthChange，避免用户翻页后状态不同步。
keywords:
  - 日历
  - 日期
  - 月历
  - calendar
  - date grid
  - month
propsZh:
  value: 受控的选中日期，使用 YYYY-MM-DD 民用日期字符串。
  defaultValue: 非受控用法下的初始选中日期。
  month: 受控的显示月份。
  defaultMonth: 非受控用法下初始显示的月份。
  onMonthChange: 显示月份变化时返回下一个月。
  today: 日历视为“今天”的日期，用于 aria-current 和默认焦点。
  min: 可选的最早日期。
  max: 可选的最晚日期。
  isDateDisabled: 返回某个日期是否不可选择。
---

## Overview

Calendar 是可访问的内联月历，使用民用 `YYYY-MM-DD` 日期值，不做时区换算。它暴露 APG 网格语义，并支持受控月份、最小/最大日期和自定义不可选日期。

## Usage

需要直接在页面中选择单个日期时使用；需要输入框与浮层组合时用 DatePicker。

```tsx
import { Calendar } from '@xui/react'

<Calendar.Root defaultValue="2026-03-05" today="2026-03-05">
  <Calendar.Header />
  <Calendar.Grid />
</Calendar.Root>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/calendar` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Calendar.Root`

属性类型：`CalendarRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 受控的选中日期，使用 YYYY-MM-DD 民用日期字符串。 | `XuiDate \| null` | — |
| `defaultValue` | 非受控用法下的初始选中日期。 | `XuiDate \| null` | — |
| `onValueChange` | 选中值变化时返回下一个值。 | `((value: XuiDate \| null) => void)` | — |
| `month` | 受控的显示月份。 | `XuiDate` | — |
| `defaultMonth` | 非受控用法下初始显示的月份。 | `XuiDate` | — |
| `onMonthChange` | 显示月份变化时返回下一个月。 | `((month: XuiDate) => void)` | — |
| `min` | 可选的最早日期。 | `XuiDate` | — |
| `max` | 可选的最晚日期。 | `XuiDate` | — |
| `isDateDisabled` | 返回某个日期是否不可选择。 | `((date: XuiDate) => boolean)` | — |
| `today` | 日历视为“今天”的日期，用于 aria-current 和默认焦点。 | `XuiDate` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `readOnly` | 值可读但不可编辑。 | `boolean` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Calendar.Header`

属性类型：`CalendarHeaderProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Calendar.Title`

属性类型：`CalendarTitleProps`。渲染为 `<h2>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `className` | 追加到元素上的类名。 | `string` | — |

### `Calendar.PrevButton`

属性类型：`CalendarPrevButtonProps`。渲染为 `<button>`。

没有组件专属属性，只接受下方列出的原生属性。

### `Calendar.NextButton`

属性类型：`CalendarNextButtonProps`。渲染为 `<button>`。

没有组件专属属性，只接受下方列出的原生属性。

### `Calendar.Grid`

属性类型：`CalendarGridProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `aria-label` | 没有可见标签时使用的可访问名称。 | `string` | — |

### 类型结构

#### `CalendarRootProps`

```ts
export interface CalendarRootProps {
    value?: XuiDate | null | undefined;
    defaultValue?: XuiDate | null | undefined;
    onValueChange?: ((value: XuiDate | null) => void) | undefined;
    month?: XuiDate | undefined;
    defaultMonth?: XuiDate | undefined;
    onMonthChange?: ((month: XuiDate) => void) | undefined;
    min?: XuiDate | undefined;
    max?: XuiDate | undefined;
    isDateDisabled?: ((date: XuiDate) => boolean) | undefined;
    today?: XuiDate | undefined;
    disabled?: boolean | undefined;
    readOnly?: boolean | undefined;
    children?: ReactNode;
}
```

## Accessibility

The grid follows the APG date grid pattern: one roving tab stop, arrow/Home/End/Page keys, Enter/Space selection, `aria-selected`, `aria-current="date"`, and disabled availability. Month changes use a polite heading.

**键盘**

- **方向键**：按天或按周移动日期。
- **Home / End**：移动到当前周的边界。
- **PageUp / PageDown**：切换到上个月或下个月。
- **Enter / Space**：选择当前日期。

**语义说明**

- 网格使用 role=grid、gridcell、aria-selected、aria-current="date" 和 aria-disabled。

## Theming

Calendar uses the existing surface, border, primary, muted, focus-ring, and control-height roles; no new semantic token is introduced.

**类名**

- `.xui-calendar`
- `.xui-calendar-day`
- `.xui-calendar-grid`

**数据属性**

- `data-disabled`
- `data-outside-month`
- `data-readonly`
- `data-selected`
- `data-today`

**CSS 变量**

_None._

## Examples

### 基础用法

内联月历，使用 YYYY-MM-DD 值并暴露 APG 网格语义。

已发布源码：[`docs/examples/calendar/basic.tsx`](../examples/calendar/basic.tsx)。

```tsx
import { Calendar } from '@xui/react'

export default function CalendarBasic() {
  return (
    <div data-testid="example-calendar-basic">
      <Calendar.Root defaultValue="2026-03-05" today="2026-03-05">
        <Calendar.Header />
        <Calendar.Grid />
      </Calendar.Root>
    </div>
  )
}
```

## Related

Field owns label, description, error, invalid, disabled, and required semantics.

- [表单域](./field.md) — 组合标签、控件、描述和错误信息，并共享 id 与 ARIA 属性。
