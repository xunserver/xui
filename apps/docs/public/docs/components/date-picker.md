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
    - "Any complete input that is not a real date, is outside min/max, or is rejected by isDateDisabled is invalid: it never calls onValueChange, leaves the hidden form input empty, and reports onInvalidChange."
    - "Partial input never calls onValueChange. Escape restores the last committed display value without calling onValueChange; an open popover consumes Escape only to close."
    - "Eight consecutive digits try MMDDYYYY first, then YYYYMMDD; candidate years below 1000 are not adopted unless min/max allow low years, and if neither order is valid the input is invalid and writes no value. Per-segment editing still follows focus."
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
import { DatePicker, Field } from '@xui/react'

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

Without `Field.Root`, `DatePicker.Input` falls back to `aria-label="Date"`; wrap it in Field whenever a visible label or description is available.

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/date-picker`. Only components that own browser state need a client boundary.

## Props

### `DatePicker.Root`

Props type: `DatePickerRootProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `value` | `XuiDate \| null` | yes | — |
| `defaultValue` | `XuiDate \| null` | yes | — |
| `onValueChange` | `((value: XuiDate \| null) => void)` | yes | — |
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

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `data-testid` | `string` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `DatePicker.Trigger`

Props type: `DatePickerTriggerProps`. Renders `<button>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `data-testid` | `string` | yes | — |

### `DatePicker.Content`

Props type: `DatePickerContentProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | yes | — |
| `align` | `'start' \| 'center' \| 'end'` | yes | — |
| `distance` | `number` | yes | — |
| `alignmentOffset` | `number` | yes | — |
| `keepInView` | `boolean` | yes | — |
| `viewportPadding` | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | yes | — |
| `onDismiss` | `((reason: PopoverDismissReason) => void)` | yes | — |
| `data-testid` | `string` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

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

The field uses React Aria segmented date input; the popover contains the Calendar grid. With a Field parent, the input references the generated label, description, and error ids and ORs `invalid` with `Field.Root invalid`. Without Field, it falls back to `aria-label="Date"`.

Escape inside the input restores the displayed value to the last committed date without calling `onValueChange`. When the popover is open, Escape is left to the popover so it only closes the layer, keeps the value, and leaves focus in the field.

### Continuous digit entry

Eight consecutive digits are interpreted without looking at the starting segment:

1. Try `MMDDYYYY`. If it is a real civil date, inside `min`/`max`, and not rejected by `isDateDisabled`, use it.
2. Otherwise try `YYYYMMDD` with the same validity checks.
3. If neither order is valid, the input is invalid: `data-invalid` is set, `onInvalidChange(true)` fires, no value is written, and the hidden form input stays empty.

Ambiguity is resolved by that order. A candidate whose year is below 1000 is not adopted for an ambiguous stream unless `min`/`max` explicitly allow low years, so an eight-digit stream cannot silently produce a date such as year 304 or 102. `01020304` would be `0304-01-02` as `MMDDYYYY` and `0102-03-04` as `YYYYMMDD`; both candidate years are implausible, so the input is invalid instead. Supported continuous orders are month first (`MMDDYYYY`) and year first (`YYYYMMDD`, for example `20260321` → `2026-03-21`). A day-first `DDMMYYYY` stream such as `21032026` is not supported.

Continuous entry ignores the starting segment, but per-segment editing still follows focus: typing into the focused month, day, or year segment edits that segment and advances focus as it fills. A segment prefix that can still grow (for example the `2` of a day that may become `21`) is partial input: it marks the field invalid, keeps the last committed value, does not call `onValueChange`, and leaves the hidden form input empty until the segment is completed or the entry is reverted with Escape. Backspacing a committed date behaves the same way until the segment is completed again.

When every segment is filled with a real date inside `min`/`max` and not rejected by `isDateDisabled`, the value is committed immediately and `onValueChange` fires once. Enter commits the current settled, complete, valid display without emitting a duplicate value.

**Keyboard**

- Arrow keys move between date segments; Up/Down change a segment; Enter commits; Escape reverts; the trigger opens the calendar.
- The calendar grid keeps one roving tab stop with Arrow/Home/End/Page and Enter/Space selection.

**Notes**

- Values are civil YYYY-MM-DD strings; no Date or time-zone conversion crosses the public API.
- Any complete input that is not a real date, is outside min/max, or is rejected by isDateDisabled is invalid: it never calls onValueChange, leaves the hidden form input empty, and reports onInvalidChange.
- Partial input never calls onValueChange. Escape restores the last committed display value without calling onValueChange; an open popover consumes Escape only to close.
- Eight consecutive digits try MMDDYYYY first, then YYYYMMDD; candidate years below 1000 are not adopted unless min/max allow low years, and if neither order is valid the input is invalid and writes no value. Per-segment editing still follows focus.

## Theming

Uses Field border/danger/focus roles, surface/raised, and the Calendar tokens; no new semantic token. `data-readonly` exposes a default-cursor hook for read-only fields.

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
import { DatePicker, Field, type XuiDate } from '@xui/react'

export default function DatePickerBasic() {
  const [value, setValue] = useState<XuiDate | null>('2026-03-05')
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

## Related

Calendar provides the grid; Field owns label, description, error, invalid, disabled, and required semantics.

- [Calendar](./calendar.md) — Accessible single-date calendar grid with civil YYYY-MM-DD values.
- [Field](./field.md) — Composes a label, control, description, and error with shared ids and ARIA.
- [Popover](./popover.md) — Non-modal floating surface anchored to a trigger.
