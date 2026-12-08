---
name: "Calendar"
nameZh: "日历"
slug: "calendar"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/calendar"
stability: "stable"
since: "1.0.0"
summary: "可访问的单日期日历网格，使用 YYYY-MM-DD 民用日期值。"
parts:
  - name: "Calendar.Root"
    props: "CalendarRootProps"
    element: "div"
  - name: "Calendar.Header"
    props: "CalendarHeaderProps"
    element: "div"
  - name: "Calendar.Title"
    props: "CalendarTitleProps"
    element: "h2"
  - name: "Calendar.PrevButton"
    props: "CalendarPrevButtonProps"
    element: "button"
  - name: "Calendar.NextButton"
    props: "CalendarNextButtonProps"
    element: "button"
  - name: "Calendar.Grid"
    props: "CalendarGridProps"
    element: "div"
examples:
  - id: "basic"
typeShapes:
  - "CalendarRootProps"
propDefaults: {}
a11y:
  keyboard:
    - "Arrow keys move one day or one week; Home/End move to the week boundary; PageUp/PageDown move one month; Enter or Space selects."
    - "Escape returns focus to the trigger when the calendar is composed in DatePicker."
  notes:
    - "The grid exposes role=grid, gridcell, aria-selected, aria-current=date for today, and aria-disabled for unavailable dates."
    - "Dates are civil YYYY-MM-DD strings; no time zone conversion occurs."
theming:
  classes: [".xui-calendar", ".xui-calendar-grid", ".xui-calendar-day"]
  dataAttributes: ["data-selected", "data-today", "data-outside-month", "data-disabled", "data-readonly"]
  cssVariables: []
related: ["field"]
---

## Overview

Calendar renders one month of civil dates with roving keyboard focus, min/max, a disabled-date predicate, and pinned `today` for deterministic SSR.

## Usage

```tsx
import { Calendar } from '@xui/react'

<Calendar.Root defaultValue="2026-03-05" today="2026-03-05">
  <Calendar.Header />
  <Calendar.Grid />
</Calendar.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/calendar`. Only components that own browser state need a client boundary.

## Props

### `Calendar.Root`

属性类型：`CalendarRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 当前值。 | `XuiDate \| null` | — |
| `defaultValue` | 非受控用法下的初始值。 | `XuiDate \| null` | — |
| `onValueChange` | 选中值变化时返回下一个值。 | `((value: XuiDate \| null) => void)` | — |
| `month` | 受控的显示月份。 | `XuiDate` | — |
| `defaultMonth` | 非受控用法下初始显示的月份。 | `XuiDate` | — |
| `onMonthChange` | 显示月份变化时返回下一个月。 | `((month: XuiDate) => void)` | — |
| `min` | 可选的最小值。 | `XuiDate` | — |
| `max` | 可选的最大值。 | `XuiDate` | — |
| `isDateDisabled` | 返回某个日期是否不可选择。 | `((date: XuiDate) => boolean)` | — |
| `today` | 日历视为“今天”的日期。 | `XuiDate` | — |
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

- **Arrow keys move one day or one week; Home/End move to the week boundary; PageUp/PageDown move one month; Enter or Space selects.**：待补充。
- **Escape returns focus to the trigger when the calendar is composed in DatePicker.**：待补充。

**语义说明**

- 待补充。
- 待补充。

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

### basic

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
