---
name: "DatePicker"
slug: "date-picker"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/date-picker"
stability: "stable"
since: "1.0.0"
summary: "Segmented civil-date field composed with a calendar popover."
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
typeShapes:
  - "DatePickerRootProps"
propDefaults: {}
a11y:
  keyboard:
    - "Arrow keys move between date segments; Up/Down change a segment; Enter commits; Escape reverts; the trigger opens the calendar."
    - "The calendar grid keeps one roving tab stop with Arrow/Home/End/Page and Enter/Space selection."
  notes:
    - "Values are civil YYYY-MM-DD strings; no Date or time-zone conversion crosses the public API."
    - "Invalid or partial input never calls onValueChange."
theming:
  classes: [".xui-date-picker", ".xui-date-picker-field", ".xui-date-picker-segment"]
  dataAttributes: ["data-invalid", "data-disabled", "data-readonly"]
  cssVariables: []
related: ["calendar", "field", "popover"]
---

## Overview

DatePicker combines a segmented date field with the Calendar popover. Typing edits date segments; selecting a day updates the field and closes the popover.

## Usage

```tsx
import { DatePicker } from '@xui/react'

<DatePicker.Root defaultValue="2026-03-05" today="2026-03-05">
  <DatePicker.Input />
  <DatePicker.Trigger />
  <DatePicker.Content />
  <DatePicker.Clear />
</DatePicker.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/date-picker`. Only components that own browser state need a client boundary.

## Props

### `DatePicker.Root`

Props type: `DatePickerRootProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `value` | `XuiDate \| null` | yes | — |
| `defaultValue` | `XuiDate \| null` | yes | — |
| `onValueChange` | `((value: XuiDate \| null) => void)` | yes | — |
| `inputValue` | `string` | yes | — |
| `defaultInputValue` | `string` | yes | — |
| `onInputValueChange` | `((value: string) => void)` | yes | — |
| `open` | `boolean` | yes | — |
| `defaultOpen` | `boolean` | yes | — |
| `onOpenChange` | `((open: boolean) => void)` | yes | — |
| `min` | `XuiDate` | yes | — |
| `max` | `XuiDate` | yes | — |
| `isDateDisabled` | `((date: XuiDate) => boolean)` | yes | — |
| `today` | `XuiDate` | yes | — |
| `name` | `string` | yes | — |
| `form` | `string` | yes | — |
| `disabled` | `boolean` | yes | — |
| `readOnly` | `boolean` | yes | — |
| `required` | `boolean` | yes | — |
| `invalid` | `boolean` | yes | — |
| `onInvalidChange` | `((invalid: boolean) => void)` | yes | — |
| `children` | `ReactNode` | yes | — |

### `DatePicker.Input`

Props type: `DatePickerInputProps`. Renders `<div>`.

No component-specific props. It accepts the native props listed below.

### `DatePicker.Trigger`

Props type: `DatePickerTriggerProps`. Renders `<button>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `children` | `ReactNode` | yes | — |

### `DatePicker.Content`

Props type: `DatePickerContentProps`. Renders `<div>`.

No component-specific props. It accepts the native props listed below.

### `DatePicker.Clear`

Props type: `DatePickerClearProps`. Renders `<button>`.

No component-specific props. It accepts the native props listed below.

### Type shapes

#### `DatePickerRootProps`

```ts
export interface DatePickerRootProps {
    value?: XuiDate | null | undefined;
    defaultValue?: XuiDate | null | undefined;
    onValueChange?: ((value: XuiDate | null) => void) | undefined;
    inputValue?: string | undefined;
    defaultInputValue?: string | undefined;
    onInputValueChange?: ((value: string) => void) | undefined;
    open?: boolean | undefined;
    defaultOpen?: boolean | undefined;
    onOpenChange?: ((open: boolean) => void) | undefined;
    min?: XuiDate | undefined;
    max?: XuiDate | undefined;
    isDateDisabled?: ((date: XuiDate) => boolean) | undefined;
    today?: XuiDate | undefined;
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

## Accessibility

The field uses React Aria segmented date input; the popover contains the Calendar grid. Escape closes the calendar and returns focus to the trigger.

**Keyboard**

- Arrow keys move between date segments; Up/Down change a segment; Enter commits; Escape reverts; the trigger opens the calendar.
- The calendar grid keeps one roving tab stop with Arrow/Home/End/Page and Enter/Space selection.

**Notes**

- Values are civil YYYY-MM-DD strings; no Date or time-zone conversion crosses the public API.
- Invalid or partial input never calls onValueChange.

## Theming

Uses Field border/danger/focus roles, surface/raised, and the Calendar tokens; no new semantic token.

**Classes**

- `.xui-date-picker`
- `.xui-date-picker-field`
- `.xui-date-picker-segment`

**Data attributes**

- `data-disabled`
- `data-invalid`
- `data-readonly`

**CSS variables**

_None._

## Examples

### `basic`

Published source: [`docs/examples/date-picker/basic.tsx`](../examples/date-picker/basic.tsx).

```tsx
import { useState } from 'react'
import { DatePicker, type XuiDate } from '@xui/react'

export default function DatePickerBasic() {
  const [value, setValue] = useState<XuiDate | null>('2026-03-05')
  return (
    <div data-testid="example-date-picker-basic">
      <DatePicker.Root value={value} onValueChange={setValue} today="2026-03-05">
        <DatePicker.Input />
        <DatePicker.Trigger />
        <DatePicker.Content />
        <DatePicker.Clear />
      </DatePicker.Root>
      <output data-testid="example-date-picker-value">{value ?? ''}</output>
    </div>
  )
}
```

## Related

Calendar provides the grid; Field owns label, description, error, invalid, disabled, and required semantics.

- [Calendar](./calendar.md) — Accessible single-date calendar grid with civil YYYY-MM-DD values.
- [Field](./field.md) — Composes a label, control, description, and error with shared ids and ARIA.
- [Popover](./popover.md) — Non-modal floating surface anchored to a trigger.
