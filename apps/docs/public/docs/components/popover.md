---
name: "Popover"
slug: "popover"
category: "overlay"
package: "@xui/react"
importPath: "@xui/react/popover"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Non-modal floating surface anchored to a trigger."
parts:
  - name: "Popover.Root"
    props: "PopoverRootProps"
    element: "div"
  - name: "Popover.Trigger"
    props: "PopoverTriggerProps"
    element: "button"
  - name: "Popover.Content"
    props: "PopoverContentProps"
    element: "div"
  - name: "Popover.Close"
    props: "PopoverCloseProps"
    element: "button"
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
    - "Escape dismisses the popover; focus returns to the trigger."
  notes:
    - "Popover is non-modal and may contain interactive content."
theming:
  classes:
    - ".xui-popover-close"
    - ".xui-popover-content"
  dataAttributes: []
  cssVariables:
    - "--popover-bg"
    - "--popover-border"
related:
  - "dialog"
  - "tooltip"
  - "dropdown-menu"
  - "context-menu"
---

## Overview

Popover anchors an interactive floating panel to a trigger. Use Tooltip for non-interactive hints and Dialog for modal tasks.

## Usage

```tsx
import { Popover } from '@xui/react'

<Popover.Root>
  <Popover.Trigger>Details</Popover.Trigger>
  <Popover.Content>Account details</Popover.Content>
</Popover.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/popover`. Only components that own browser state need a client boundary.

## Props

### `Popover.Root`

Props type: `PopoverRootProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `open` | `boolean` | yes | — |
| `defaultOpen` | `boolean` | yes | — |
| `onOpenChange` | `((open: boolean) => void)` | yes | — |
| `onDismiss` | `(reason: PopoverDismissReason) => void` | yes | — |
| `children` | `ReactNode` | yes | — |

### `Popover.Trigger`

Props type: `PopoverTriggerProps`. Renders `<button>`.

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

### `Popover.Content`

Props type: `PopoverContentProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | yes | `bottom` |
| `distance` | `number` | yes | `4` |
| `align` | `'start' \| 'center' \| 'end'` | yes | `center` |
| `alignmentOffset` | `number` | yes | — |
| `keepInView` | `boolean` | yes | — |
| `viewportPadding` | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | yes | `8` |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `Popover.Close`

Props type: `PopoverCloseProps`. Renders `<button>`.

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

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- Escape dismisses the popover; focus returns to the trigger.

**Notes**

- Popover is non-modal and may contain interactive content.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-popover-close`
- `.xui-popover-content`

**Data attributes**

_None._

**CSS variables**

- `--popover-bg`
- `--popover-border`

## Examples

### `basic`

Published source: [`docs/examples/popover/basic.tsx`](../examples/popover/basic.tsx).

```tsx
import { Popover } from '@xui/react'

export default function PopoverBasic() {
  return (
    <div data-testid="example-popover-basic">
      <Popover.Root>
        <Popover.Trigger>Account details</Popover.Trigger>
        <Popover.Content aria-label="Account details">
          <p>Margin used: 62%</p>
          <Popover.Close>Close</Popover.Close>
        </Popover.Content>
      </Popover.Root>
    </div>
  )
}
```

### `controlled`

Published source: [`docs/examples/popover/controlled.tsx`](../examples/popover/controlled.tsx).

```tsx
import { useState } from 'react'
import { Popover } from '@xui/react'

export default function PopoverControlled() {
  const [open, setOpen] = useState(false)

  return (
    <div data-testid="example-popover-controlled">
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger>Toggle details</Popover.Trigger>
        <Popover.Content aria-label="Account details">
          <p>Margin used: 62%</p>
          <Popover.Close>Close</Popover.Close>
        </Popover.Content>
      </Popover.Root>
      <p role="status">{open ? 'Popover is open' : 'Popover is closed'}</p>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [ContextMenu](./context-menu.md) — Pointer-positioned menu opened by right click or the context-menu key.
- [Dialog](./dialog.md) — Modal dialog with a focus trap and required title semantics.
- [DropdownMenu](./dropdown-menu.md) — Button-triggered menu with checkbox, radio, and nested submenus.
- [Tooltip](./tooltip.md) — Non-interactive floating hint shown on hover or focus.
