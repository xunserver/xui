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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
