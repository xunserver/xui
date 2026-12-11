---
name: Select
slug: select
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/select"
stability: stable
since: 1.0.0-rc.0
summary: Custom single-select listbox with a controlled value.
parts:
  - name: Select.Root
    props: SelectRootProps
    element: div
  - name: Select.Trigger
    props: SelectTriggerProps
    element: button
  - name: Select.Value
    props: SelectValueProps
    element: span
  - name: Select.Content
    props: SelectContentProps
    element: div
  - name: Select.Item
    props: SelectItemProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Provide an uncontrolled initial value with defaultValue and name the trigger.
  - id: controlled
    title: Controlled usage
    description: Control the value with value and onValueChange, and mirror the current state outside.
propDefaults:
  side: bottom
  distance: "4"
  align: center
  viewportPadding: "8"
a11y:
  keyboard:
    - keys: Enter / Space
      description: Open the list and commit the active option.
    - keys: Arrow keys
      description: Move between options.
    - keys: Escape
      description: Close the list and return focus to the trigger.
  notes:
    - The trigger must have an accessible name; keep option values separate from display text.
theming:
  classes:
    - .xui-select-content
    - .xui-select-item
    - .xui-select-item-indicator
    - .xui-select-trigger
    - .xui-select-value
    - .xui-select-viewport
  dataAttributes:
    - data-invalid
  cssVariables:
    - --select-bg
    - --select-border
    - --select-content-bg
    - --select-content-border
related:
  - field
  - input
  - input-group
  - textarea
whenToUse:
  - Use for a single choice from a short, fixed list of options.
  - Use when you need full control over the trigger and option rendering.
  - Use when the list is long but still browsable without typing a filter.
notes:
  - Use Combobox when users must filter by typing; use NativeSelect for native form submission or mobile-first flows.
  - Select is single-select; multiple selection is not part of the current public contract.
  - The trigger must have an accessible name, usually from Field.Label or aria-label.
  - Option values must be stable strings; do not use display text as the value.
keywords:
  - select
  - listbox
  - option
  - dropdown
---

## Overview

Select is a styled single-select listbox. It separates value, open state, and positioning from the trigger.

## Usage

```tsx
import { Select } from '@xunserver/xui'

<Select.Root defaultValue="aapl">
  <Select.Trigger aria-label="Symbol"><Select.Value /></Select.Trigger>
  <Select.Content><Select.Item value="aapl">Apple</Select.Item></Select.Content>
</Select.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/select`. Only components that own browser state need a client boundary.

## Props

### `Select.Root`

Props type: `SelectRootProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `value` | Current value. | `string` | — |
| `defaultValue` | Initial value for uncontrolled usage. | `string` | — |
| `onValueChange` | Called with the next selected value. | `((value: string) => void)` | — |
| `open` | Controlled open state. | `boolean` | — |
| `defaultOpen` | Initial open state for uncontrolled usage. | `boolean` | — |
| `onOpenChange` | Called with the next open state. | `((open: boolean) => void)` | — |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |
| `required` | Marks the field as required and propagates the native attribute. | `boolean` | — |
| `name` | Form field name submitted with the form. | `string` | — |
| `form` | ID of the form that owns this control. | `string` | — |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

### `Select.Trigger`

Props type: `SelectTriggerProps`. Renders `<button>`.

No component-specific props. It accepts the native props listed below.

#### Native `<button>` props

| Prop | Notes |
| --- | --- |
| `type` | Native input type. |
| `name` | Form field name. |
| `value` | Current value. Pair with `onChange` (or the component controlled prop). |
| `disabled` | Disables the control. |
| `form` | Associated form id. |
| `onClick` | Click handler. |
| `onFocus` | Native focus handler. |
| `onBlur` | Native blur handler. |
| `className` | Additional class names. |
| `children` | Element children. |

### `Select.Value`

Props type: `SelectValueProps`. Renders `<span>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `placeholder` | Placeholder shown when no value is selected. | `ReactNode` | — |

Also accepts native `<span>` props: `id`, `className`, `style`, `children`.

### `Select.Content`

Props type: `SelectContentProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `side` | Preferred side of the trigger for the floating surface. | `SelectSide` | `bottom` |
| `distance` | Distance in pixels between the trigger and the floating surface. | `number` | `4` |
| `align` | Alignment of the floating surface relative to its trigger. | `SelectAlign` | `center` |
| `alignmentOffset` | Offset along the alignment axis. | `number` | — |
| `keepInView` | Keeps the floating surface inside the viewport when possible. | `boolean` | — |
| `viewportPadding` | Minimum distance kept from the viewport edge. | `number \| Partial<Record<SelectSide, number>>` | `8` |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `Select.Item`

Props type: `SelectItemProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `value` | Current value. | `string` | — |
| `textValue` | Text used for typeahead and accessible matching. | `string` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Enter / Space**: Open the list and commit the active option.
- **Arrow keys**: Move between options.
- **Escape**: Close the list and return focus to the trigger.

**Notes**

- The trigger must have an accessible name; keep option values separate from display text.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-select-content`
- `.xui-select-item`
- `.xui-select-item-indicator`
- `.xui-select-trigger`
- `.xui-select-value`
- `.xui-select-viewport`

**Data attributes**

- `data-invalid`

**CSS variables**

- `--select-bg`
- `--select-border`
- `--select-content-bg`
- `--select-content-border`

## Examples

### Basic usage

Provide an uncontrolled initial value with defaultValue and name the trigger.

Published source: [`docs/examples/select/basic.tsx`](../examples/select/basic.tsx).

```tsx
import { Select } from '@xunserver/xui'

export default function SelectBasic() {
  return (
    <div data-testid="example-select-basic">
      <Select.Root defaultValue="aapl">
        <Select.Trigger aria-label="Symbol">
          <Select.Value placeholder="Choose a symbol" />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="aapl" textValue="Apple">Apple</Select.Item>
          <Select.Item value="msft" textValue="Microsoft">Microsoft</Select.Item>
          <Select.Item value="nvda" textValue="NVIDIA">NVIDIA</Select.Item>
        </Select.Content>
      </Select.Root>
    </div>
  )
}
```

### Controlled usage

Control the value with value and onValueChange, and mirror the current state outside.

Published source: [`docs/examples/select/controlled.tsx`](../examples/select/controlled.tsx).

```tsx
import { useState } from 'react'
import { Select } from '@xunserver/xui'

export default function SelectControlled() {
  const [value, setValue] = useState('aapl')
  const [open, setOpen] = useState(false)

  return (
    <div data-testid="example-select-controlled">
      <Select.Root value={value} onValueChange={setValue} open={open} onOpenChange={setOpen}>
        <Select.Trigger aria-label="Symbol">
          <Select.Value placeholder="Choose a symbol" />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="aapl" textValue="Apple">Apple</Select.Item>
          <Select.Item value="msft" textValue="Microsoft">Microsoft</Select.Item>
          <Select.Item value="nvda" textValue="NVIDIA">NVIDIA</Select.Item>
        </Select.Content>
      </Select.Root>
      <p role="status">
        Selected {value}; {open ? 'open' : 'closed'}
      </p>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Field](../field.md) — Composes a label, control, description, and error with shared ids and ARIA.
- [Input](../input.md) — Native text input with the XUI control surface.
- [InputGroup](../input-group.md) — Adds prefixes, suffixes, addons, and actions around an input.
- [Textarea](../textarea.md) — Native multi-line text control.
