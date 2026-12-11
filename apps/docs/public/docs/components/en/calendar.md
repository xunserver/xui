---
name: Calendar
slug: calendar
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/calendar"
stability: stable
since: 1.0.0
summary: Accessible single-date calendar grid with civil YYYY-MM-DD values.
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
    title: Basic usage
    description: An inline month grid with YYYY-MM-DD values and APG grid semantics.
typeShapes:
  - CalendarRootProps
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      description: Move by one day or one week.
    - keys: Home / End
      description: Move to the start or end of the week.
    - keys: PageUp / PageDown
      description: Move to the previous or next month.
    - keys: Enter / Space
      description: Select the focused date.
  notes:
    - The grid exposes role=grid, gridcell, aria-selected, aria-current="date", and aria-disabled.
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
whenToUse:
  - Use to show an inline month grid and select a single date.
  - Use when the APG grid keyboard model and screen-reader date semantics are required.
  - Use controlled month, min/max, or custom disabled dates when needed.
notes:
  - Calendar handles civil YYYY-MM-DD dates only and performs no time-zone conversion.
  - Express unavailable dates with isDateDisabled and provide understandable guidance.
  - Use DatePicker when an input and popover are needed; Calendar is the inline grid.
  - When the month is controlled, handle onMonthChange so paging stays in sync.
keywords:
  - calendar
  - date grid
  - month
---

## Overview

Calendar renders one month of civil dates with roving keyboard focus, min/max, a disabled-date predicate, and pinned `today` for deterministic SSR.

## Usage

```tsx
import { Calendar } from '@xunserver/xui'

<Calendar.Root defaultValue="2026-03-05" today="2026-03-05">
  <Calendar.Header />
  <Calendar.Grid />
</Calendar.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/calendar`. Only components that own browser state need a client boundary.

## Props

### `Calendar.Root`

Props type: `CalendarRootProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `value` | Current value. | `XuiDate \| null` | — |
| `defaultValue` | Initial value for uncontrolled usage. | `XuiDate \| null` | — |
| `onValueChange` | Called with the next selected value. | `((value: XuiDate \| null) => void)` | — |
| `month` | Controlled visible month. | `XuiDate` | — |
| `defaultMonth` | Initial visible month for uncontrolled usage. | `XuiDate` | — |
| `onMonthChange` | Called with the next visible month. | `((month: XuiDate) => void)` | — |
| `min` | Minimum selectable value. | `XuiDate` | — |
| `max` | Maximum selectable value. | `XuiDate` | — |
| `isDateDisabled` | Returns whether a date cannot be selected. | `((date: XuiDate) => boolean)` | — |
| `today` | Date treated as today by the calendar. | `XuiDate` | — |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |
| `readOnly` | Keeps the value readable but not editable. | `boolean` | — |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

### `Calendar.Header`

Props type: `CalendarHeaderProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

### `Calendar.Title`

Props type: `CalendarTitleProps`. Renders `<h2>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `className` | Additional class names applied to the element. | `string` | — |

### `Calendar.PrevButton`

Props type: `CalendarPrevButtonProps`. Renders `<button>`.

No component-specific props. It accepts the native props listed below.

### `Calendar.NextButton`

Props type: `CalendarNextButtonProps`. Renders `<button>`.

No component-specific props. It accepts the native props listed below.

### `Calendar.Grid`

Props type: `CalendarGridProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `aria-label` | Accessible name when no visible label is available. | `string` | — |

### Type shapes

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

**Keyboard**

- **Arrow keys**: Move by one day or one week.
- **Home / End**: Move to the start or end of the week.
- **PageUp / PageDown**: Move to the previous or next month.
- **Enter / Space**: Select the focused date.

**Notes**

- The grid exposes role=grid, gridcell, aria-selected, aria-current="date", and aria-disabled.

## Theming

Calendar uses the existing surface, border, primary, muted, focus-ring, and control-height roles; no new semantic token is introduced.

**Classes**

- `.xui-calendar`
- `.xui-calendar-day`
- `.xui-calendar-grid`

**Data attributes**

- `data-disabled`
- `data-outside-month`
- `data-readonly`
- `data-selected`
- `data-today`

**CSS variables**

_None._

## Examples

### Basic usage

An inline month grid with YYYY-MM-DD values and APG grid semantics.

Published source: [`docs/examples/calendar/basic.tsx`](../examples/calendar/basic.tsx).

```tsx
import { Calendar } from '@xunserver/xui'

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

- [Field](../field.md) — Composes a label, control, description, and error with shared ids and ARIA.
