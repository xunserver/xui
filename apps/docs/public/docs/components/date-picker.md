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
    - "Typing fills the focused segment and advances to the next segment in locale order; Arrow keys move between segments; Up/Down change a segment; Enter commits a complete valid display; Escape reverts; the trigger opens the calendar."
    - "The calendar grid keeps one roving tab stop with Arrow/Home/End/Page and Enter/Space selection."
  notes:
    - "Values are civil YYYY-MM-DD strings; no Date or time-zone conversion crosses the public API."
    - "The field uses the engine's native per-segment entry in locale order; there is no digit-stream parser and no MMDDYYYY/YYYYMMDD reordering."
    - "Any complete input that is not a real date, is outside min/max, or is rejected by isDateDisabled is invalid: it never calls onValueChange, leaves the hidden form input empty, and reports onInvalidChange. Partial input behaves the same."
    - "Escape restores the last committed value without calling onValueChange; an open popover consumes Escape only to close. An invalid display keeps its typed text on blur."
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

### Keyboard entry

`DatePicker.Input` is a segmented field. Digits fill the focused segment and the field advances to the next segment in **locale order**, so en-US (`M/D/Y`) month `03212026` becomes `2026-03-21` (month `03`, day `21`, year `2026`), and ja-JP (`Y/M/D`) year `20260321` becomes the same date. Segment order, focus advance, arrow-key editing, and backspace are the engine's native behavior. A complete, allowed display commits `onValueChange` once after a short settle; the settle prevents a wrong-order stream from committing an intermediate four-digit year.

Supported:

- Continuous typing that starts at a segment and continues in locale order.
- Paste of a complete ISO `YYYY-MM-DD` date (validated before it is written).
- Calendar selection, segment navigation with pointer or ArrowLeft/ArrowRight, and `Tab`.
- Enter to commit a complete, valid display; blur to commit a valid display; Escape to restore the last committed value.

Not supported, and never guessed:

- An arbitrary-start eight-digit stream reordered into `MMDDYYYY` or `YYYYMMDD`.
- Reordering when the typed order does not match the locale segment order.
- Short years: `202`, `26`, and similar are partial input and never commit.
- en-US year-first continuous `YYYYMMDD` entry: after the year fills there is no next segment in `M/D/Y` order, so the remaining digits start a new year entry. Type the year, then navigate to month and day, or paste a complete ISO date.

For example, en-US month-first `20260321` is not a supported order. It ends partial or invalid and never commits `6032-02-02` or any other date that differs from the visible segments.

Commit rules:

- `onValueChange` fires only when month, day, and year are all complete and the candidate is a real date inside `min`/`max` and not rejected by `isDateDisabled`. The emitted value always equals the date spelled by the visible segments in locale order.
- Partial or invalid input never writes `value`, leaves the hidden form input empty, and marks the field invalid.
- An invalid complete display keeps its typed text on blur instead of being constrained to another date.
- Enter commits only a complete, valid display; Escape restores the last committed value; Clear sets `value` to `null`.
- Backspace is handled entirely by the engine. Removing the last digit of a two-digit segment leaves a complete number, so the visible date (for example `2026-03-02`) is what commits; clearing a single-digit segment leaves partial invalid input.

**Keyboard**

- Typing fills the focused segment and advances to the next segment in locale order; Arrow keys move between segments; Up/Down change a segment; Enter commits a complete valid display; Escape reverts; the trigger opens the calendar.
- The calendar grid keeps one roving tab stop with Arrow/Home/End/Page and Enter/Space selection.

**Notes**

- Values are civil YYYY-MM-DD strings; no Date or time-zone conversion crosses the public API.
- The field uses the engine's native per-segment entry in locale order; there is no digit-stream parser and no MMDDYYYY/YYYYMMDD reordering.
- Any complete input that is not a real date, is outside min/max, or is rejected by isDateDisabled is invalid: it never calls onValueChange, leaves the hidden form input empty, and reports onInvalidChange. Partial input behaves the same.
- Escape restores the last committed value without calling onValueChange; an open popover consumes Escape only to close. An invalid display keeps its typed text on blur.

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
