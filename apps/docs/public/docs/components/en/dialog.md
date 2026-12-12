---
name: Dialog
slug: dialog
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/dialog"
stability: stable
since: 1.0.0-rc.0
summary: Modal dialog with a focus trap and required title semantics.
parts:
  - name: Dialog.Root
    props: DialogRootProps
    element: div
  - name: Dialog.Trigger
    props: DialogTriggerProps
    element: button
  - name: Dialog.Content
    props: DialogContentProps
    element: div
  - name: Dialog.Header
    props: DialogHeaderProps
    element: div
  - name: Dialog.Body
    props: DialogBodyProps
    element: div
  - name: Dialog.Footer
    props: DialogFooterProps
    element: div
  - name: Dialog.Title
    props: DialogTitleProps
    element: h2
  - name: Dialog.Description
    props: DialogDescriptionProps
    element: p
  - name: Dialog.Close
    props: DialogCloseProps
    element: button
examples:
  - id: basic
    title: Basic usage
    description: An uncontrolled dialog with a title, description, and close action.
  - id: controlled
    title: Controlled usage
    description: Control open state with open and onOpenChange, and mirror it outside.
  - id: scroll
    title: Long scrolling content
    description: Scroll only the body when content exceeds the viewport and keep the title and footer visible.
  - id: form
    title: Form and nested overlays
    description: Compose Field, Select, Textarea, and Tooltip inside a dialog while focus stays inside the modal.
propDefaults: {}
a11y:
  keyboard:
    - keys: Escape
      description: Dismiss the dialog and return focus to the trigger.
    - keys: Tab / Shift+Tab
      description: Cycle focus inside the dialog.
  notes:
    - Dialog.Title is required; the description is announced alongside the title.
theming:
  classes:
    - .x-dialog-body
    - .x-dialog-close
    - .x-dialog-content
    - .x-dialog-description
    - .x-dialog-footer
    - .x-dialog-header
    - .x-dialog-overlay
    - .x-dialog-title
    - .x-dialog-trigger
  dataAttributes: []
  cssVariables:
    - --dialog-bg
    - --dialog-overlay-bg
related:
  - popover
  - tooltip
  - dropdown-menu
  - context-menu
whenToUse:
  - Use when the user must focus on one task and background interaction should pause.
  - Use for forms, confirmations, or detail editing that fit in a single modal surface.
  - Use when you need a focus trap, Escape dismissal, and focus restoration.
notes:
  - Use AlertDialog for destructive confirmation with explicit Action and Cancel; use Drawer for large side panels.
  - Dialog.Title is required; a modal without a title cannot get a reliable accessible name.
  - Let Dialog.Body scroll for long content instead of making the whole Content a scroll container.
  - Focus returns to the trigger on close; do not move it to an unrelated element.
keywords:
  - dialog
  - modal
  - focus trap
  - overlay
---

## Overview

Dialog is a modal surface that traps focus and locks background interaction. It needs a Title and usually a Description.

`Dialog.Root` owns open state. Leave it uncontrolled with `defaultOpen` for the common case, or control it with `open` plus `onOpenChange(open)`. `Dialog.Trigger` and `Dialog.Close` update that state. Escape dismisses the dialog and returns focus to the trigger; Tab is trapped inside. `Dialog.Content` renders in a portal, so the trigger and content do not need to be adjacent.

## Usage

```tsx
import { useState } from 'react'
import { Dialog } from '@xunserver/xui'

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

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/dialog`. Only components that own browser state need a client boundary.

## Props

### `Dialog.Root`

Props type: `DialogRootProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `open` | Controlled open state. | `boolean` | — |
| `defaultOpen` | Initial open state for uncontrolled usage. | `boolean` | — |
| `onOpenChange` | Called with the next open state. | `((open: boolean) => void)` | — |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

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

- **Escape**: Dismiss the dialog and return focus to the trigger.
- **Tab / Shift+Tab**: Cycle focus inside the dialog.

**Notes**

- Dialog.Title is required; the description is announced alongside the title.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-dialog-body`
- `.x-dialog-close`
- `.x-dialog-content`
- `.x-dialog-description`
- `.x-dialog-footer`
- `.x-dialog-header`
- `.x-dialog-overlay`
- `.x-dialog-title`
- `.x-dialog-trigger`

**Data attributes**

_None._

**CSS variables**

- `--dialog-bg`
- `--dialog-overlay-bg`

## Examples

### Basic usage

An uncontrolled dialog with a title, description, and close action.

Published source: [`docs/examples/dialog/basic.tsx`](../examples/dialog/basic.tsx).

```tsx
import { Dialog } from '@xunserver/xui'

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

### Controlled usage

Control open state with open and onOpenChange, and mirror it outside.

Published source: [`docs/examples/dialog/controlled.tsx`](../examples/dialog/controlled.tsx).

```tsx
import { useState } from 'react'
import { Dialog } from '@xunserver/xui'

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

### Long scrolling content

Scroll only the body when content exceeds the viewport and keep the title and footer visible.

Published source: [`docs/examples/dialog/scroll.tsx`](../examples/dialog/scroll.tsx).

```tsx
import { Dialog } from '@xunserver/xui'

const events = [
  'Submitted · 09:31:02',
  'Accepted · 09:31:02',
  'Partially filled · 09:31:08',
  'Filled · 09:31:14',
  'Settled · 16:00:00',
  'Booked to ledger · 16:00:04',
  'Fee applied · 16:00:04',
  'Statement generated · 16:00:09',
]

export default function DialogScroll() {
  return (
    <div data-testid="example-dialog-scroll">
      <Dialog.Root>
        <Dialog.Trigger>View order history</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Order history</Dialog.Title>
            <Dialog.Description>Every state change for order #4812.</Dialog.Description>
          </Dialog.Header>
          <Dialog.Body>
            <ol style={{ display: 'grid', gap: 8, margin: 0, paddingInlineStart: 20 }}>
              {events.map((event) => (
                <li key={event}>{event}</li>
              ))}
            </ol>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>Close</Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </div>
  )
}
```

### Form and nested overlays

Compose Field, Select, Textarea, and Tooltip inside a dialog while focus stays inside the modal.

Published source: [`docs/examples/dialog/form.tsx`](../examples/dialog/form.tsx).

```tsx
import { Button, Dialog, Field, Input, Select, Textarea, Tooltip } from '@xunserver/xui'
import { IconButton } from '@xunserver/xui'

export default function DialogForm() {
  return (
    <div data-testid="example-dialog-form">
      <Dialog.Root>
        <Dialog.Trigger>Edit strategy</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Edit strategy name</Dialog.Title>
            <Dialog.Description>Changes take effect after saving.</Dialog.Description>
            <Dialog.Close aria-label="Close">×</Dialog.Close>
          </Dialog.Header>
          <Dialog.Body>
            <div style={{ display: 'grid', gap: 12 }}>
              <Field.Root>
                <Field.Label>Name</Field.Label>
                <Input defaultValue="Momentum strategy A" />
              </Field.Root>
              <Field.Root>
                <Field.Label>Venue</Field.Label>
                <Select.Root defaultValue="nasdaq">
                  <Select.Trigger aria-label="Venue">
                    <Select.Value placeholder="Venue" />
                  </Select.Trigger>
                  <Select.Content>
                    <Select.Item value="nasdaq">NASDAQ</Select.Item>
                    <Select.Item value="nyse">NYSE</Select.Item>
                    <Select.Item value="arca">ARCA</Select.Item>
                  </Select.Content>
                </Select.Root>
              </Field.Root>
              <Field.Root>
                <Field.Label>Notes</Field.Label>
                <Textarea rows={3} placeholder="Add an execution note" />
              </Field.Root>
              <Tooltip.Root>
                <Tooltip.Trigger
                  render={
                    <IconButton label="Help" variant="ghost" size="sm">
                      ?
                    </IconButton>
                  }
                />
                <Tooltip.Content>Nested tooltips stay inside the modal layer.</Tooltip.Content>
              </Tooltip.Root>
            </div>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>Cancel</Dialog.Close>
            <Button variant="primary">Save</Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [ContextMenu](../context-menu.md) — Pointer-positioned menu opened by right click or the context-menu key.
- [DropdownMenu](../dropdown-menu.md) — Button-triggered menu with checkbox, radio, and nested submenus.
- [Popover](../popover.md) — Non-modal floating surface anchored to a trigger.
- [Tooltip](../tooltip.md) — Non-interactive floating hint shown on hover or focus.
