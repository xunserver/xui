---
name: "DatePicker"
slug: "date-picker"
category: "forms"
package: "@xunserver/xui"
importPath: "@xunserver/xui/date-picker"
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
    title: "Basic usage"
    description: "Use Field for the label and help text, and mirror the current date through a controlled value."
typeShapes:
  - "DatePickerRootProps"
propDefaults: {}
a11y:
  keyboard:
    - keys: "0-9"
      description: "Type digits into the focused segment; the field advances in locale order when a segment fills."
    - keys: "ArrowLeft / ArrowRight"
      description: "Move focus between date segments."
    - keys: "ArrowUp / ArrowDown"
      description: "Change the value of the focused segment."
    - keys: "Enter"
      description: "Commit a complete, valid display."
    - keys: "Escape"
      description: "Restore the last committed value; while the calendar is open, close only the popover."
    - keys: "Tab"
      description: "Leave the field and commit a valid display."
    - keys: "Arrow / Home / End / PageUp / PageDown"
      description: "Move within the calendar grid; Enter or Space selects a day."
  notes:
    - "Values are civil YYYY-MM-DD strings; no Date or time-zone conversion crosses the public API."
    - "The field uses the engine's native per-segment entry in locale order; there is no digit-stream parser and no MMDDYYYY/YYYYMMDD reordering."
    - "Any complete input that is not a real date, is outside min/max, or is rejected by isDateDisabled is invalid: it never calls onValueChange, leaves the hidden form input empty, and reports onInvalidChange. Partial input behaves the same."
    - "Escape restores the last committed value without calling onValueChange; an open popover consumes Escape only to close. An invalid display keeps its typed text on blur."
theming:
  classes: [".x-date-picker", ".x-date-picker-field", ".x-date-picker-segment"]
  dataAttributes: ["data-invalid", "data-disabled", "data-readonly"]
  cssVariables: []
related: ["calendar", "field", "popover"]
whenToUse:
  - Use when users should type a date directly while keeping a calendar entry point.
  - Use when the date must stay a civil YYYY-MM-DD string with no time-zone conversion.
  - Use with Field when the date needs a label, description, error, or required semantics.
notes:
  - DatePicker.Trigger and DatePicker.Clear default to icon buttons with accessible names; omitted or null children use the same fallback, while text children override it.
  - The calendar popover reuses the public Calendar surface; the outer Popover does not add a second border or shadow.
  - Values are always civil YYYY-MM-DD strings; the public API performs no Date or time-zone conversion.
  - Entry is the engine's native per-segment input; there is no digit-stream parser and no MMDDYYYY or YYYYMMDD reordering.
  - Partial or invalid input never calls onValueChange, leaves the hidden form value empty, and reports through onInvalidChange.
  - With the popover open, Escape only closes the popover; Escape inside the field restores the last committed value.
keywords:
  - date picker
  - date field
  - segmented input
---

## Overview

DatePicker combines a segmented date field with the Calendar popover. Typing edits date segments; selecting a day updates the field and closes the popover.

## Usage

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

Without `Field.Root`, `DatePicker.Input` falls back to `aria-label="Date"`; wrap it in Field whenever a visible label or description is available.

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/date-picker`. Only components that own browser state need a client boundary.

## Props

### `DatePicker.Root`

Props type: `DatePickerRootProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `value` | Current value. | `XDate \| null` | — |
| `defaultValue` | Initial value for uncontrolled usage. | `XDate \| null` | — |
| `onValueChange` | Called with the next selected value. | `((value: XDate \| null) => void)` | — |
| `open` | Controlled open state. | `boolean` | — |
| `defaultOpen` | Initial open state for uncontrolled usage. | `boolean` | — |
| `onOpenChange` | Called with the next open state. | `((open: boolean) => void)` | — |
| `min` | Minimum selectable value. | `XDate` | — |
| `max` | Maximum selectable value. | `XDate` | — |
| `isDateDisabled` | Returns whether a date cannot be selected. | `((date: XDate) => boolean)` | — |
| `today` | Date treated as today by the calendar. | `XDate` | — |
| `name` | Form field name submitted with the form. | `string` | — |
| `form` | ID of the form that owns this control. | `string` | — |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |
| `readOnly` | Keeps the value readable but not editable. | `boolean` | — |
| `required` | Marks the field as required and propagates the native attribute. | `boolean` | — |
| `invalid` | Marks the control as invalid for styling and assistive technology. | `boolean` | — |
| `onInvalidChange` | Called when the field transitions between valid and invalid input. | `((invalid: boolean) => void)` | — |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

### `DatePicker.Input`

Props type: `DatePickerInputProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `data-testid` | Test identifier forwarded to the rendered element. | `string` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `DatePicker.Trigger`

Props type: `DatePickerTriggerProps`. Renders `<button>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `data-testid` | Test identifier forwarded to the rendered element. | `string` | — |

### `DatePicker.Content`

Props type: `DatePickerContentProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `side` | Preferred side of the trigger for the floating surface. | `'top' \| 'right' \| 'bottom' \| 'left'` | — |
| `align` | Alignment of the floating surface relative to its trigger. | `'start' \| 'center' \| 'end'` | — |
| `distance` | Distance in pixels between the trigger and the floating surface. | `number` | — |
| `alignmentOffset` | Offset along the alignment axis. | `number` | — |
| `keepInView` | Keeps the floating surface inside the viewport when possible. | `boolean` | — |
| `viewportPadding` | Minimum distance kept from the viewport edge. | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | — |
| `onDismiss` | Called when the notification is dismissed. | `((reason: PopoverDismissReason) => void)` | — |
| `data-testid` | Test identifier forwarded to the rendered element. | `string` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `DatePicker.Clear`

Props type: `DatePickerClearProps`. Renders `<button>`.

No component-specific props. It accepts the native props listed below.

### Type shapes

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

## Accessibility

The field uses React Aria segmented date input; the popover contains the Calendar grid. With a Field parent, the input references the generated label, description, and error ids and ORs `invalid` with `Field.Root invalid`. Without Field, it falls back to `aria-label="Date"`.

Escape inside the input restores the displayed value to the last committed date without calling `onValueChange`. When the popover is open, Escape is left to the popover so it only closes the layer, keeps the value, and leaves focus in the field.

### Keyboard entry

`DatePicker.Input` is a segmented field. Digits fill the focused segment and the field advances to the next segment in **locale order**, so en-US (`M/D/Y`) month `03212026` becomes `2026-03-21` (month `03`, day `21`, year `2026`), and ja-JP (`Y/M/D`) year `20260321` becomes the same date. Segment order, focus advance, arrow-key editing, and backspace are the engine's native behavior. A filled display is only a candidate: `onValueChange` commits on Enter, blur, a complete ISO paste, or a calendar selection, and typing speed never changes the result.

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

- The display is always the only source of truth. Month, day, and year must all be filled and the candidate must be a real date inside `min`/`max` and not rejected by `isDateDisabled` for it to become a candidate; a candidate never commits by itself.
- `onValueChange` fires only on an explicit end-of-input signal: Enter, focus leaving the whole field, a complete ISO paste, a calendar-day selection, clear (`null`), and an external controlled `value` change.
- No timer, debounce, or settle window takes part in committing, and a segment filling never emits. The emitted value always equals the date spelled by the visible segments at the moment of commit, so a wrong-order stream cannot commit an intermediate date.
- A partial or invalid display never writes `value` and never emits; it keeps the typed text, marks the field invalid, and leaves the hidden form input at the last committed value.
- Editing after a commit (Backspace, Delete, arrow keys, or more typing) changes only the display: it never emits and never changes `value`. While the display differs from `value` the field reports invalid, until a new complete, valid display is committed. Escape restores the display to `value`.
- An invalid complete display keeps its typed text on blur instead of being constrained to another date.
- The hidden form input carries only the last committed value, never an uncommitted display. A typed date reaches the form because Enter or blur commits it first; unmounting without blur does not commit it.

**Keyboard**

- **0-9**: Type digits into the focused segment; the field advances in locale order when a segment fills.
- **ArrowLeft / ArrowRight**: Move focus between date segments.
- **ArrowUp / ArrowDown**: Change the value of the focused segment.
- **Enter**: Commit a complete, valid display.
- **Escape**: Restore the last committed value; while the calendar is open, close only the popover.
- **Tab**: Leave the field and commit a valid display.
- **Arrow / Home / End / PageUp / PageDown**: Move within the calendar grid; Enter or Space selects a day.

**Notes**

- Values are civil YYYY-MM-DD strings; no Date or time-zone conversion crosses the public API.
- The field uses the engine's native per-segment entry in locale order; there is no digit-stream parser and no MMDDYYYY/YYYYMMDD reordering.
- Any complete input that is not a real date, is outside min/max, or is rejected by isDateDisabled is invalid: it never calls onValueChange, leaves the hidden form input empty, and reports onInvalidChange. Partial input behaves the same.
- Escape restores the last committed value without calling onValueChange; an open popover consumes Escape only to close. An invalid display keeps its typed text on blur.

## Theming

Uses Field border/danger/focus roles, surface/raised, and the Calendar tokens; no new semantic token. `data-readonly` exposes a default-cursor hook for read-only fields.

**Classes**

- `.x-date-picker`
- `.x-date-picker-field`
- `.x-date-picker-segment`

**Data attributes**

- `data-disabled`
- `data-invalid`
- `data-readonly`

**CSS variables**

_None._

## Examples

### Basic usage

Use Field for the label and help text, and mirror the current date through a controlled value.

Published source: [`docs/examples/date-picker/basic.tsx`](../examples/date-picker/basic.tsx).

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

## Related

Calendar provides the grid; Field owns label, description, error, invalid, disabled, and required semantics.

- [Calendar](../calendar.md) — Accessible single-date calendar grid with civil YYYY-MM-DD values.
- [Field](../field.md) — Composes a label, control, description, and error with shared ids and ARIA.
- [Popover](../popover.md) — Non-modal floating surface anchored to a trigger.
