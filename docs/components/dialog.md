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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
