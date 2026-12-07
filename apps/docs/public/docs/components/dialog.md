---
name: "Dialog"
slug: "dialog"
category: "overlay"
package: "@xui/react"
importPath: "@xui/react/dialog"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Modal dialog with a focus trap and required title semantics."
parts:
  - name: "Dialog.Root"
    props: "DialogRootProps"
    element: "div"
  - name: "Dialog.Trigger"
    props: "DialogTriggerProps"
    element: "button"
  - name: "Dialog.Content"
    props: "DialogContentProps"
    element: "div"
  - name: "Dialog.Header"
    props: "DialogHeaderProps"
    element: "div"
  - name: "Dialog.Body"
    props: "DialogBodyProps"
    element: "div"
  - name: "Dialog.Footer"
    props: "DialogFooterProps"
    element: "div"
  - name: "Dialog.Title"
    props: "DialogTitleProps"
    element: "h2"
  - name: "Dialog.Description"
    props: "DialogDescriptionProps"
    element: "p"
  - name: "Dialog.Close"
    props: "DialogCloseProps"
    element: "button"
examples:
  - id: "basic"
  - id: "controlled"
propDefaults: {}
a11y:
  keyboard:
    - "Escape dismisses the dialog; Tab is trapped inside."
  notes:
    - "Dialog requires a Title for its accessible name."
theming:
  classes:
    - ".xui-dialog-body"
    - ".xui-dialog-close"
    - ".xui-dialog-content"
    - ".xui-dialog-description"
    - ".xui-dialog-footer"
    - ".xui-dialog-header"
    - ".xui-dialog-overlay"
    - ".xui-dialog-title"
  dataAttributes: []
  cssVariables:
    - "--dialog-bg"
    - "--dialog-overlay-bg"
related:
  - "popover"
  - "tooltip"
  - "dropdown-menu"
  - "context-menu"
---

## Overview

Dialog is a modal surface that traps focus and locks background interaction. It needs a Title and usually a Description.

`Dialog.Root` owns open state. Leave it uncontrolled with `defaultOpen` for the common case, or control it with `open` plus `onOpenChange(open)`. `Dialog.Trigger` and `Dialog.Close` update that state. Escape dismisses the dialog and returns focus to the trigger; Tab is trapped inside. `Dialog.Content` renders in a portal, so the trigger and content do not need to be adjacent.

## Usage

```tsx
import { useState } from 'react'
import { Dialog } from '@xui/react'

// Uncontrolled
<Dialog.Root>
  <Dialog.Trigger>Edit trade</Dialog.Trigger>
  <Dialog.Content>
    <Dialog.Header><Dialog.Title>Edit trade</Dialog.Title></Dialog.Header>
    <Dialog.Body>Quantity: 10 shares</Dialog.Body>
    <Dialog.Footer><Dialog.Close>Cancel</Dialog.Close></Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>

// Controlled
const [open, setOpen] = useState(false)
<Dialog.Root open={open} onOpenChange={setOpen}>
  <Dialog.Trigger>Open</Dialog.Trigger>
  <Dialog.Content>…</Dialog.Content>
</Dialog.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/dialog`. Only components that own browser state need a client boundary.

## Props

### `Dialog.Root`

Props type: `DialogRootProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `open` | `boolean` | yes | — |
| `defaultOpen` | `boolean` | yes | — |
| `onOpenChange` | `((open: boolean) => void)` | yes | — |
| `children` | `ReactNode` | yes | — |

### `Dialog.Trigger`

Props type: `DialogTriggerProps`. Renders `<button>`.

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

### `Dialog.Content`

Props type: `DialogContentProps`. Renders `<div>`.

No component-specific props. It accepts the native props listed below.

#### Native `<div>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `role` | ARIA role. |
| `onClick` | Click handler. |
| `children` | Element children. |

### `Dialog.Header`

Props type: `DialogHeaderProps`. Renders `<div>`.

No component-specific props. It accepts the native props listed below.

#### Native `<div>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `role` | ARIA role. |
| `onClick` | Click handler. |
| `children` | Element children. |

### `Dialog.Body`

Props type: `DialogBodyProps`. Renders `<div>`.

No component-specific props. It accepts the native props listed below.

#### Native `<div>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `role` | ARIA role. |
| `onClick` | Click handler. |
| `children` | Element children. |

### `Dialog.Footer`

Props type: `DialogFooterProps`. Renders `<div>`.

No component-specific props. It accepts the native props listed below.

#### Native `<div>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `role` | ARIA role. |
| `onClick` | Click handler. |
| `children` | Element children. |

### `Dialog.Title`

Props type: `DialogTitleProps`. Renders `<h2>`.

No component-specific props. It accepts the native props listed below.

#### Native `<h2>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `children` | Element children. |

### `Dialog.Description`

Props type: `DialogDescriptionProps`. Renders `<p>`.

No component-specific props. It accepts the native props listed below.

#### Native `<p>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `children` | Element children. |

### `Dialog.Close`

Props type: `DialogCloseProps`. Renders `<button>`.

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

- Escape dismisses the dialog; Tab is trapped inside.

**Notes**

- Dialog requires a Title for its accessible name.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-dialog-body`
- `.xui-dialog-close`
- `.xui-dialog-content`
- `.xui-dialog-description`
- `.xui-dialog-footer`
- `.xui-dialog-header`
- `.xui-dialog-overlay`
- `.xui-dialog-title`

**Data attributes**

_None._

**CSS variables**

- `--dialog-bg`
- `--dialog-overlay-bg`

## Examples

### `basic`

Published source: [`docs/examples/dialog/basic.tsx`](../examples/dialog/basic.tsx).

```tsx
import { Dialog } from '@xui/react'

export default function DialogBasic() {
  return (
    <div data-testid="example-dialog-basic">
      <Dialog.Root>
        <Dialog.Trigger>Edit trade</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Edit trade</Dialog.Title>
            <Dialog.Description>Update the quantity for this order.</Dialog.Description>
          </Dialog.Header>
          <Dialog.Body>Quantity: 10 shares</Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>Cancel</Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </div>
  )
}
```

### `controlled`

Published source: [`docs/examples/dialog/controlled.tsx`](../examples/dialog/controlled.tsx).

```tsx
import { useState } from 'react'
import { Dialog } from '@xui/react'

export default function DialogControlled() {
  const [open, setOpen] = useState(false)

  return (
    <div data-testid="example-dialog-controlled">
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger>Open controlled dialog</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Controlled dialog</Dialog.Title>
            <Dialog.Description>Escape calls onOpenChange(false).</Dialog.Description>
          </Dialog.Header>
          <Dialog.Body>The parent owns the open state.</Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>Close</Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
      <p role="status">{open ? 'Dialog is open' : 'Dialog is closed'}</p>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [ContextMenu](./context-menu.md) — Pointer-positioned menu opened by right click or the context-menu key.
- [DropdownMenu](./dropdown-menu.md) — Button-triggered menu with checkbox, radio, and nested submenus.
- [Popover](./popover.md) — Non-modal floating surface anchored to a trigger.
- [Tooltip](./tooltip.md) — Non-interactive floating hint shown on hover or focus.
