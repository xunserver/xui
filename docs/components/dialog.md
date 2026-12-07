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

## Usage

```tsx
import { Dialog } from '@xui/react'

<Dialog.Root>
  <Dialog.Trigger>Edit</Dialog.Trigger>
  <Dialog.Content><Dialog.Title>Edit trade</Dialog.Title></Dialog.Content>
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
