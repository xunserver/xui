---
name: AlertDialog
slug: alert-dialog
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/alert-dialog"
stability: stable
since: 1.0.0-rc.0
summary: Modal confirmation dialog for destructive or irreversible actions.
parts:
  - name: AlertDialog.Root
    props: AlertDialogRootProps
    element: div
  - name: AlertDialog.Trigger
    props: AlertDialogTriggerProps
    element: button
  - name: AlertDialog.Content
    props: AlertDialogContentProps
    element: div
  - name: AlertDialog.Header
    props: AlertDialogHeaderProps
    element: div
  - name: AlertDialog.Body
    props: AlertDialogBodyProps
    element: div
  - name: AlertDialog.Footer
    props: AlertDialogFooterProps
    element: div
  - name: AlertDialog.Title
    props: AlertDialogTitleProps
    element: h2
  - name: AlertDialog.Description
    props: AlertDialogDescriptionProps
    element: p
  - name: AlertDialog.Action
    props: AlertDialogActionProps
    element: button
  - name: AlertDialog.Cancel
    props: AlertDialogCancelProps
    element: button
examples:
  - id: basic
    title: Basic usage
    description: Require an explicit confirm or cancel before a destructive delete.
  - id: destructive
    title: Destructive action
    description: Present an irreversible action with a danger button and spell out the consequences.
  - id: long
    title: Long content and narrow screens
    description: Keep a long title, six lines of body copy, and the danger confirmation reachable at 320px and 200% zoom.
propDefaults: {}
a11y:
  keyboard:
    - keys: Escape
      description: Cancel and close the confirmation.
    - keys: Tab / Shift+Tab
      description: Cycle between the confirm and cancel actions.
  notes:
    - The title and description must explain the consequence; focus stays inside the dialog.
theming:
  classes:
    - .x-alert-dialog-action
    - .x-alert-dialog-body
    - .x-alert-dialog-cancel
    - .x-alert-dialog-content
    - .x-alert-dialog-description
    - .x-alert-dialog-footer
    - .x-alert-dialog-header
    - .x-alert-dialog-overlay
    - .x-alert-dialog-title
    - .x-alert-dialog-trigger
  dataAttributes: []
  cssVariables:
    - --alert-dialog-bg
    - --alert-dialog-border
related:
  - popover
  - dialog
  - tooltip
  - dropdown-menu
whenToUse:
  - Use for a second confirmation before an irreversible action such as delete, overwrite, or clear.
  - Use when confirm and cancel must be explicit and outside-click dismissal must be blocked.
  - Use when the risk explanation belongs in Description and should be announced with the dialog.
notes:
  - Do not use AlertDialog for ordinary information or reversible actions; it interrupts the user.
  - Provide a Title and make the Action copy state the consequence, such as "Delete record", not just "OK".
  - AlertDialog intentionally does not close on outside click.
  - Use Dialog or Drawer when the task needs form input; a confirmation box is not a form container.
keywords:
  - alert dialog
  - confirm
  - destructive
---

## Overview

AlertDialog forces a confirm or cancel decision. Use it for irreversible actions, not for general editing.

## Usage

```tsx
import { AlertDialog } from '@xunserver/xui'

<AlertDialog.Root>
  <AlertDialog.Trigger>Delete</AlertDialog.Trigger>
  <AlertDialog.Content><AlertDialog.Title>Delete trade?</AlertDialog.Title></AlertDialog.Content>
</AlertDialog.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/alert-dialog`. Only components that own browser state need a client boundary.

## Props

### `AlertDialog.Root`

Props type: `AlertDialogRootProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `open` | Controlled open state. | `boolean` | — |
| `defaultOpen` | Initial open state for uncontrolled usage. | `boolean` | — |
| `onOpenChange` | Called with the next open state. | `((open: boolean) => void)` | — |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

### `AlertDialog.Trigger`

Props type: `AlertDialogTriggerProps`. Renders `<button>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `render` | Element used to render the component instead of its default element. | `ReactElement<Record<string, unknown>>` | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

### `AlertDialog.Content`

Props type: `AlertDialogContentProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `onDismiss` | Called when the notification is dismissed. | `((reason: AlertDialogDismissReason) => void)` | — |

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

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `render` | Element used to render the component instead of its default element. | `ReactElement<Record<string, unknown>>` | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

### `AlertDialog.Cancel`

Props type: `AlertDialogCancelProps`. Renders `<button>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `render` | Element used to render the component instead of its default element. | `ReactElement<Record<string, unknown>>` | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Escape**: Cancel and close the confirmation.
- **Tab / Shift+Tab**: Cycle between the confirm and cancel actions.

**Notes**

- The title and description must explain the consequence; focus stays inside the dialog.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-alert-dialog-action`
- `.x-alert-dialog-body`
- `.x-alert-dialog-cancel`
- `.x-alert-dialog-content`
- `.x-alert-dialog-description`
- `.x-alert-dialog-footer`
- `.x-alert-dialog-header`
- `.x-alert-dialog-overlay`
- `.x-alert-dialog-title`
- `.x-alert-dialog-trigger`

**Data attributes**

_None._

**CSS variables**

- `--alert-dialog-bg`
- `--alert-dialog-border`

## Examples

### Basic usage

Require an explicit confirm or cancel before a destructive delete.

Published source: [`docs/examples/alert-dialog/basic.tsx`](../examples/alert-dialog/basic.tsx).

```tsx
import { AlertDialog } from '@xunserver/xui'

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

### Destructive action

Present an irreversible action with a danger button and spell out the consequences.

Published source: [`docs/examples/alert-dialog/destructive.tsx`](../examples/alert-dialog/destructive.tsx).

```tsx
import { AlertDialog, Button } from '@xunserver/xui'

export default function AlertDialogDestructive() {
  return (
    <div data-testid="example-alert-dialog-destructive">
      <AlertDialog.Root>
        <AlertDialog.Trigger>Close account</AlertDialog.Trigger>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>Close this account?</AlertDialog.Title>
            <AlertDialog.Description>
              Open orders are cancelled and remaining positions are liquidated.
            </AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Body>
            The account keeps read-only access to statements for 30 days.
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <AlertDialog.Cancel>Keep account</AlertDialog.Cancel>
            <AlertDialog.Action render={<Button variant="danger">Close account</Button>} />
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </div>
  )
}
```

### Long content and narrow screens

Keep a long title, six lines of body copy, and the danger confirmation reachable at 320px and 200% zoom.

Published source: [`docs/examples/alert-dialog/long.tsx`](../examples/alert-dialog/long.tsx).

```tsx
import { AlertDialog, Button } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      trigger: '\u5220\u9664 3 \u6761\u8bb0\u5f55',
      title: '\u5220\u9664\u8fd9\u4e09\u6761\u8bb0\u5f55\u53ca\u5176\u6267\u884c\u5386\u53f2\uff1f',
      description: '\u6b64\u64cd\u4f5c\u65e0\u6cd5\u64a4\u9500\u3002',
      body: '\u8fd9\u4e9b\u8bb0\u5f55\u4f1a\u4ece\u672c\u5730\u8bb0\u5f55\u7c3f\u79fb\u9664\uff0c\u672a\u6210\u4ea4\u8ba2\u5355\u5c06\u88ab\u53d6\u6d88\uff0c\u5173\u8054\u5ba1\u8ba1\u8bb0\u5f55\u4fdd\u7559\u53ea\u8bfb\u5f15\u7528\u4e09\u5341\u5929\u3002\u4e0b\u6e38\u5bf9\u8d26\u5355\u4ecd\u4f1a\u4fdd\u7559\u5df2\u5220\u9664\u6807\u8bc6\u7684\u5f15\u7528\uff0c\u4fbf\u4e8e\u6838\u5bf9\u53d8\u66f4\u3002',
      cancel: '\u53d6\u6d88',
      action: '\u5220\u9664\u8bb0\u5f55',
    },
  en: {
      trigger: 'Delete 3 records',
      title: 'Delete these three records and their execution history?',
      description: 'This cannot be undone.',
      body: 'The records are removed from the local blotter. Open orders are cancelled, and the linked audit entries remain read-only for thirty days. Downstream statements keep a reference to the deleted identifiers so reconciliation can still explain the change.',
      cancel: 'Cancel',
      action: 'Delete records',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function AlertDialogLong() {
  const t = useP2Copy()
  return (
    <div data-testid="example-alert-dialog-long">
      <AlertDialog.Root>
        <AlertDialog.Trigger>{t.trigger}</AlertDialog.Trigger>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>{t.title}</AlertDialog.Title>
            <AlertDialog.Description>{t.description}</AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Body>
            <p style={{ margin: 0 }}>{t.body}</p>
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <AlertDialog.Cancel>{t.cancel}</AlertDialog.Cancel>
            <AlertDialog.Action
              render={<Button variant="danger">{t.action}</Button>}
            />
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Dialog](../dialog.md) — Modal dialog with a focus trap and required title semantics.
- [DropdownMenu](../dropdown-menu.md) — Button-triggered menu with checkbox, radio, and nested submenus.
- [Popover](../popover.md) — Non-modal floating surface anchored to a trigger.
- [Tooltip](../tooltip.md) — Non-interactive floating hint shown on hover or focus.
