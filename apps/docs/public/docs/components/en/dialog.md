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
  - id: header-close
    title: Text close action
    description: Use a longer text close action in the header while keeping title alignment.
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
  'Validated · 09:31:02',
  'Accepted · 09:31:02',
  'Routed · 09:31:03',
  'Partially filled · 09:31:08',
  'Filled · 09:31:14',
  'Amended · 09:31:20',
  'Cancelled/replaced · 09:31:22',
  'Pending risk · 09:31:30',
  'Risk cleared · 09:31:35',
  'Sent to venue · 09:31:36',
  'Acknowledged · 09:31:37',
  'Working · 09:31:38',
  'Partially executed · 09:31:44',
  'Executed · 09:31:50',
  'Allocated · 09:31:51',
  'Confirmed · 09:31:55',
  'Settled · 16:00:00',
  'Booked to ledger · 16:00:04',
  'Fee applied · 16:00:04',
  'Statement generated · 16:00:09',
  'Reconciled · 16:05:00',
  'Archived · 17:00:00',
  'Audit exported · 17:00:05',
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
import { Button, Combobox, Dialog, Field, IconButton, Input, Select, Textarea, Tooltip } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      trigger: '\u7f16\u8f91\u7b56\u7565',
      title: '\u7f16\u8f91\u7b56\u7565\u540d\u79f0',
      description: '\u4fdd\u5b58\u540e\u751f\u6548\u3002',
      close: '\u5173\u95ed',
      name: '\u540d\u79f0',
      nameValue: '\u52a8\u91cf\u7b56\u7565 A',
      symbol: '\u6807\u7684',
      venue: '\u4ea4\u6613\u573a\u6240',
      notes: '\u5907\u6ce8',
      notesPlaceholder: '\u6dfb\u52a0\u6267\u884c\u5907\u6ce8',
      help: '\u5e2e\u52a9',
      tooltip: '\u5d4c\u5957 Tooltip \u4fdd\u6301\u5728\u6a21\u6001\u5c42\u5185\u3002',
      cancel: '\u53d6\u6d88',
      save: '\u4fdd\u5b58',
    },
  en: {
      trigger: 'Edit strategy',
      title: 'Edit strategy name',
      description: 'Changes take effect after saving.',
      close: 'Close',
      name: 'Name',
      nameValue: 'Momentum strategy A',
      symbol: 'Symbol',
      venue: 'Venue',
      notes: 'Notes',
      notesPlaceholder: 'Add an execution note',
      help: 'Help',
      tooltip: 'Nested tooltips stay inside the modal layer.',
      cancel: 'Cancel',
      save: 'Save',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function DialogForm() {
  const t = useP2Copy()
  return (
    <div data-testid="example-dialog-form">
      <Dialog.Root>
        <Dialog.Trigger>{t.trigger}</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>{t.title}</Dialog.Title>
            <Dialog.Description>{t.description}</Dialog.Description>
            <Dialog.Close aria-label={t.close}>×</Dialog.Close>
          </Dialog.Header>
          <Dialog.Body>
            <div style={{ display: 'grid', gap: 12 }}>
              <Field.Root>
                <Field.Label>{t.name}</Field.Label>
                <Input defaultValue={t.nameValue} />
              </Field.Root>
              <Field.Root>
                <Field.Label>{t.venue}</Field.Label>
                <Select.Root defaultValue="nasdaq">
                  <Select.Trigger aria-label={t.venue}>
                    <Select.Value placeholder={t.venue} />
                  </Select.Trigger>
                  <Select.Content>
                    <Select.Item value="nasdaq">NASDAQ</Select.Item>
                    <Select.Item value="nyse">NYSE</Select.Item>
                    <Select.Item value="arca">ARCA</Select.Item>
                  </Select.Content>
                </Select.Root>
              </Field.Root>
              <Field.Root>
                <Field.Label>{t.symbol}</Field.Label>
                <Combobox.Root defaultValue="AAPL" defaultInputValue="AAPL">
                  <Combobox.Input aria-label={t.symbol} placeholder={t.symbol} />
                  <Combobox.Content>
                    <Combobox.Item value="AAPL">AAPL</Combobox.Item>
                    <Combobox.Item value="MSFT">MSFT</Combobox.Item>
                    <Combobox.Item value="NVDA">NVDA</Combobox.Item>
                  </Combobox.Content>
                </Combobox.Root>
              </Field.Root>
              <Field.Root>
                <Field.Label>{t.notes}</Field.Label>
                <Textarea rows={3} placeholder={t.notesPlaceholder} />
              </Field.Root>
              <Tooltip.Root>
                <Tooltip.Trigger
                  render={
                    <IconButton label={t.help} variant="ghost" size="sm">
                      ?
                    </IconButton>
                  }
                />
                <Tooltip.Content>{t.tooltip}</Tooltip.Content>
              </Tooltip.Root>
            </div>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>{t.cancel}</Dialog.Close>
            <Button variant="primary">{t.save}</Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </div>
  )
}
```

### Text close action

Use a longer text close action in the header while keeping title alignment.

Published source: [`docs/examples/dialog/header-close.tsx`](../examples/dialog/header-close.tsx).

```tsx
import { Button, Dialog } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      trigger: '\u6253\u5f00\u5bf9\u8bdd\u6846',
      title: '\u5bf9\u8bdd\u6846\u6807\u9898',
      description: '\u5934\u90e8\u5173\u95ed\u6309\u94ae\u53ef\u4ee5\u627f\u8f7d\u8f83\u957f\u7684\u6587\u5b57\u6807\u7b7e\u3002',
      close: '\u53d6\u6d88\u5e76\u8fd4\u56de\u4e0a\u4e00\u9875',
      body: '\u5173\u95ed\u6309\u94ae\u4e0e\u6807\u9898\u9996\u884c\u5bf9\u9f50\uff0c\u957f\u6807\u7b7e\u5728\u7a84\u5c4f\u4e0a\u81ea\u7136\u6362\u884c\uff0c\u4e0d\u4f1a\u8986\u76d6\u6807\u9898\u3002',
      footerCancel: '\u53d6\u6d88',
      save: '\u4fdd\u5b58',
      drawerTrigger: '\u6253\u5f00\u62bd\u5c49',
      drawerTitle: '\u62bd\u5c49\u6807\u9898',
      drawerClose: '\u53d6\u6d88\u5e76\u5173\u95ed\u62bd\u5c49',
      drawerBody: '\u62bd\u5c49\u5934\u90e8\u7684\u6587\u5b57\u5173\u95ed\u6309\u94ae\u4e0e\u6807\u9898\u5171\u4eab\u7f51\u683c\u5217\uff0c\u957f\u6807\u7b7e\u4e0d\u4f1a\u8d8a\u51fa\u6309\u94ae\u3002',
      drawerSave: '\u4fdd\u5b58\u8bbe\u7f6e',
    },
  en: {
      trigger: 'Open dialog',
      title: 'Dialog title',
      description: 'The header close action can carry a longer text label.',
      close: 'Cancel and go back',
      body: 'The close action aligns to the first title line, wraps naturally on narrow screens, and never covers the title.',
      footerCancel: 'Cancel',
      save: 'Save',
      drawerTrigger: 'Open drawer',
      drawerTitle: 'Drawer title',
      drawerClose: 'Cancel and close drawer',
      drawerBody: 'The text close action shares the header grid with the title, so a long label stays inside the button.',
      drawerSave: 'Save settings',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function DialogHeaderClose() {
  const t = useP2Copy()
  return (
    <div data-testid="example-dialog-header-close">
      <Dialog.Root>
        <Dialog.Trigger>{t.trigger}</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>{t.title}</Dialog.Title>
            <Dialog.Description>{t.description}</Dialog.Description>
            <Dialog.Close data-testid="dialog-header-close">{t.close}</Dialog.Close>
          </Dialog.Header>
          <Dialog.Body>{t.body}</Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>{t.footerCancel}</Dialog.Close>
            <Button variant="primary">{t.save}</Button>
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
