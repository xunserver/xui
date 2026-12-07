---
name: "Select"
slug: "select"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/select"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Custom single-select listbox with a controlled value."
parts:
  - name: "Select.Root"
    props: "SelectRootProps"
    element: "div"
  - name: "Select.Trigger"
    props: "SelectTriggerProps"
    element: "button"
  - name: "Select.Value"
    props: "SelectValueProps"
    element: "span"
  - name: "Select.Content"
    props: "SelectContentProps"
    element: "div"
  - name: "Select.Item"
    props: "SelectItemProps"
    element: "div"
examples:
  - id: "basic"
  - id: "controlled"
propDefaults: 
  side: "bottom"
  distance: "4"
  align: "center"
  viewportPadding: "8"
a11y:
  keyboard:
    - "Enter, Space, and Arrow keys open and move through options."
  notes:
    - "Select is single-select; use Combobox when users need to filter."
theming:
  classes:
    - ".xui-select-content"
    - ".xui-select-item"
    - ".xui-select-item-indicator"
    - ".xui-select-trigger"
    - ".xui-select-value"
    - ".xui-select-viewport"
  dataAttributes:
    - "data-invalid"
  cssVariables:
    - "--select-bg"
    - "--select-border"
    - "--select-content-bg"
    - "--select-content-border"
related:
  - "field"
  - "input"
  - "input-group"
  - "textarea"
---

## Overview

Select is a styled single-select listbox. It separates value, open state, and positioning from the trigger.

## Usage

```tsx
import { Select } from '@xui/react'

<Select.Root defaultValue="aapl">
  <Select.Trigger aria-label="Symbol"><Select.Value /></Select.Trigger>
  <Select.Content><Select.Item value="aapl">Apple</Select.Item></Select.Content>
</Select.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/select`. Only components that own browser state need a client boundary.

## Props

### `Select.Root`

Props type: `SelectRootProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `value` | `string` | yes | — |
| `defaultValue` | `string` | yes | — |
| `onValueChange` | `((value: string) => void)` | yes | — |
| `open` | `boolean` | yes | — |
| `defaultOpen` | `boolean` | yes | — |
| `onOpenChange` | `((open: boolean) => void)` | yes | — |
| `disabled` | `boolean` | yes | — |
| `required` | `boolean` | yes | — |
| `name` | `string` | yes | — |
| `form` | `string` | yes | — |
| `children` | `ReactNode` | yes | — |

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

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `placeholder` | `ReactNode` | yes | — |

Also accepts native `<span>` props: `id`, `className`, `style`, `children`.

### `Select.Content`

Props type: `SelectContentProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `side` | `SelectSide` | yes | `bottom` |
| `distance` | `number` | yes | `4` |
| `align` | `SelectAlign` | yes | `center` |
| `alignmentOffset` | `number` | yes | — |
| `keepInView` | `boolean` | yes | — |
| `viewportPadding` | `number \| Partial<Record<SelectSide, number>>` | yes | `8` |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `Select.Item`

Props type: `SelectItemProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `value` | `string` | no | — |
| `textValue` | `string` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- Enter, Space, and Arrow keys open and move through options.

**Notes**

- Select is single-select; use Combobox when users need to filter.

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

### `basic`

Published source: [`docs/examples/select/basic.tsx`](../examples/select/basic.tsx).

```tsx
import { Select } from '@xui/react'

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

### `controlled`

Published source: [`docs/examples/select/controlled.tsx`](../examples/select/controlled.tsx).

```tsx
import { useState } from 'react'
import { Select } from '@xui/react'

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

- [Field](./field.md) — Composes a label, control, description, and error with shared ids and ARIA.
- [Input](./input.md) — Native text input with the XUI control surface.
- [InputGroup](./input-group.md) — Adds prefixes, suffixes, addons, and actions around an input.
- [Textarea](./textarea.md) — Native multi-line text control.
