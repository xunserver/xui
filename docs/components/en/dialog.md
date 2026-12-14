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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
