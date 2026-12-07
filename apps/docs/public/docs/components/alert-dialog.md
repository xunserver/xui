---
name: "AlertDialog"
slug: "alert-dialog"
category: "overlay"
package: "@xui/react"
importPath: "@xui/react/alert-dialog"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Modal confirmation dialog for destructive or irreversible actions."
parts:
  - name: "AlertDialog.Root"
    props: "AlertDialogRootProps"
    element: "div"
  - name: "AlertDialog.Trigger"
    props: "AlertDialogTriggerProps"
    element: "button"
  - name: "AlertDialog.Content"
    props: "AlertDialogContentProps"
    element: "div"
  - name: "AlertDialog.Header"
    props: "AlertDialogHeaderProps"
    element: "div"
  - name: "AlertDialog.Body"
    props: "AlertDialogBodyProps"
    element: "div"
  - name: "AlertDialog.Footer"
    props: "AlertDialogFooterProps"
    element: "div"
  - name: "AlertDialog.Title"
    props: "AlertDialogTitleProps"
    element: "h2"
  - name: "AlertDialog.Description"
    props: "AlertDialogDescriptionProps"
    element: "p"
  - name: "AlertDialog.Action"
    props: "AlertDialogActionProps"
    element: "button"
  - name: "AlertDialog.Cancel"
    props: "AlertDialogCancelProps"
    element: "button"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Escape cancels; focus is trapped and returns to the trigger."
  notes:
    - "AlertDialog requires an explicit Action and Cancel; it is only for confirmation."
theming:
  classes:
    - ".xui-alert-dialog-action"
    - ".xui-alert-dialog-body"
    - ".xui-alert-dialog-cancel"
    - ".xui-alert-dialog-content"
    - ".xui-alert-dialog-description"
    - ".xui-alert-dialog-footer"
    - ".xui-alert-dialog-header"
    - ".xui-alert-dialog-overlay"
    - ".xui-alert-dialog-title"
  dataAttributes: []
  cssVariables:
    - "--alert-dialog-bg"
    - "--alert-dialog-border"
related:
  - "popover"
  - "dialog"
  - "tooltip"
  - "dropdown-menu"
---

## Overview

AlertDialog forces a confirm or cancel decision. Use it for irreversible actions, not for general editing.

## Usage

```tsx
import { AlertDialog } from '@xui/react'

<AlertDialog.Root>
  <AlertDialog.Trigger>Delete</AlertDialog.Trigger>
  <AlertDialog.Content><AlertDialog.Title>Delete trade?</AlertDialog.Title></AlertDialog.Content>
</AlertDialog.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/alert-dialog`. Only components that own browser state need a client boundary.

## Props

### `AlertDialog.Root`

Props type: `AlertDialogRootProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `open` | `boolean` | yes | — |
| `defaultOpen` | `boolean` | yes | — |
| `onOpenChange` | `((open: boolean) => void)` | yes | — |
| `children` | `ReactNode` | yes | — |

### `AlertDialog.Trigger`

Props type: `AlertDialogTriggerProps`. Renders `<button>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `render` | `ReactElement<Record<string, unknown>>` | yes | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

### `AlertDialog.Content`

Props type: `AlertDialogContentProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `onDismiss` | `((reason: AlertDialogDismissReason) => void)` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `AlertDialog.Header`

Props type: `AlertDialogHeaderProps`. Renders `<div>`.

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

### `AlertDialog.Body`

Props type: `AlertDialogBodyProps`. Renders `<div>`.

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

### `AlertDialog.Footer`

Props type: `AlertDialogFooterProps`. Renders `<div>`.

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

### `AlertDialog.Title`

Props type: `AlertDialogTitleProps`. Renders `<h2>`.

No component-specific props. It accepts the native props listed below.

#### Native `<h2>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `children` | Element children. |

### `AlertDialog.Description`

Props type: `AlertDialogDescriptionProps`. Renders `<p>`.

No component-specific props. It accepts the native props listed below.

#### Native `<p>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `children` | Element children. |

### `AlertDialog.Action`

Props type: `AlertDialogActionProps`. Renders `<button>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `render` | `ReactElement<Record<string, unknown>>` | yes | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

### `AlertDialog.Cancel`

Props type: `AlertDialogCancelProps`. Renders `<button>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `render` | `ReactElement<Record<string, unknown>>` | yes | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- Escape cancels; focus is trapped and returns to the trigger.

**Notes**

- AlertDialog requires an explicit Action and Cancel; it is only for confirmation.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-alert-dialog-action`
- `.xui-alert-dialog-body`
- `.xui-alert-dialog-cancel`
- `.xui-alert-dialog-content`
- `.xui-alert-dialog-description`
- `.xui-alert-dialog-footer`
- `.xui-alert-dialog-header`
- `.xui-alert-dialog-overlay`
- `.xui-alert-dialog-title`

**Data attributes**

_None._

**CSS variables**

- `--alert-dialog-bg`
- `--alert-dialog-border`

## Examples

### `basic`

Published source: [`docs/examples/alert-dialog/basic.tsx`](../examples/alert-dialog/basic.tsx).

```tsx
import { AlertDialog } from '@xui/react'

export default function AlertDialogBasic() {
  return (
    <div data-testid="example-alert-dialog-basic">
      <AlertDialog.Root>
        <AlertDialog.Trigger>Delete trade</AlertDialog.Trigger>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>Delete trade?</AlertDialog.Title>
            <AlertDialog.Description>This cannot be undone.</AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Body>Deleting removes the order from the blotter.</AlertDialog.Body>
          <AlertDialog.Footer>
            <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
            <AlertDialog.Action>Delete</AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Dialog](./dialog.md) — Modal dialog with a focus trap and required title semantics.
- [DropdownMenu](./dropdown-menu.md) — Button-triggered menu with checkbox, radio, and nested submenus.
- [Popover](./popover.md) — Non-modal floating surface anchored to a trigger.
- [Tooltip](./tooltip.md) — Non-interactive floating hint shown on hover or focus.
