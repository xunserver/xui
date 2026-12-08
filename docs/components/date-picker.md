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
    - "Eight consecutive digits try MMDDYYYY first, then YYYYMMDD; if neither is valid the input is invalid and writes no value. Per-segment editing still follows focus."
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

<!-- generated:props -->

## Accessibility

The field uses React Aria segmented date input; the popover contains the Calendar grid. With a Field parent, the input references the generated label, description, and error ids and ORs `invalid` with `Field.Root invalid`. Without Field, it falls back to `aria-label="Date"`.

Escape inside the input restores the displayed value to the last committed date without calling `onValueChange`. When the popover is open, Escape is left to the popover so it only closes the layer, keeps the value, and leaves focus in the field.

### Continuous digit entry

Eight consecutive digits are interpreted without looking at the starting segment:

1. Try `MMDDYYYY`. If it is a real civil date, inside `min`/`max`, and not rejected by `isDateDisabled`, use it.
2. Otherwise try `YYYYMMDD` with the same validity checks.
3. If neither order is valid, the input is invalid: `data-invalid` is set, `onInvalidChange(true)` fires, no value is written, and the hidden form input stays empty.

Ambiguity is resolved by that order, so `01020304` is `0304-01-02` when read as `MMDDYYYY` (year `0304`) and `0102-03-04` when read as `YYYYMMDD`; it takes the first, `0304-01-02`. Supported continuous orders are month first (`MMDDYYYY`) and year first (`YYYYMMDD`, for example `20260321` → `2026-03-21`). A day-first `DDMMYYYY` stream such as `21032026` is not supported.

Continuous entry ignores the starting segment, but per-segment editing still follows focus: typing into the focused month, day, or year segment edits that segment and advances focus as it fills.

## Theming

Uses Field border/danger/focus roles, surface/raised, and the Calendar tokens; no new semantic token. `data-readonly` exposes a default-cursor hook for read-only fields.

## Examples

<!-- generated:examples -->

## Related

Calendar provides the grid; Field owns label, description, error, invalid, disabled, and required semantics.
