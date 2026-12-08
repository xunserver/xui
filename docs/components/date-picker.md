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

<!-- generated:props -->

## Accessibility

The field uses React Aria segmented date input; the popover contains the Calendar grid. Escape closes the calendar and returns focus to the trigger.

## Theming

Uses Field border/danger/focus roles, surface/raised, and the Calendar tokens; no new semantic token.

## Examples

<!-- generated:examples -->

## Related

Calendar provides the grid; Field owns label, description, error, invalid, disabled, and required semantics.
