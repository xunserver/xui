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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
