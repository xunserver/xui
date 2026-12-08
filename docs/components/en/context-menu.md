---
name: "ContextMenu"
slug: "context-menu"
category: "overlay"
package: "@xui/react"
importPath: "@xui/react/context-menu"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Pointer-positioned menu opened by right click or the context-menu key."
parts:
  - name: "ContextMenu.Root"
    props: "ContextMenuRootProps"
    element: "div"
  - name: "ContextMenu.Trigger"
    props: "ContextMenuTriggerProps"
    element: "span"
  - name: "ContextMenu.Content"
    props: "ContextMenuContentProps"
    element: "div"
  - name: "ContextMenu.Group"
    props: "ContextMenuGroupProps"
    element: "div"
  - name: "ContextMenu.Label"
    props: "ContextMenuLabelProps"
    element: "div"
  - name: "ContextMenu.Item"
    props: "ContextMenuItemProps"
    element: "div"
  - name: "ContextMenu.CheckboxItem"
    props: "ContextMenuCheckboxItemProps"
    element: "div"
  - name: "ContextMenu.RadioGroup"
    props: "ContextMenuRadioGroupProps"
    element: "div"
  - name: "ContextMenu.RadioItem"
    props: "ContextMenuRadioItemProps"
    element: "div"
  - name: "ContextMenu.Separator"
    props: "ContextMenuSeparatorProps"
    element: "div"
  - name: "ContextMenu.Sub"
    props: "ContextMenuSubProps"
    element: "div"
  - name: "ContextMenu.SubTrigger"
    props: "ContextMenuSubTriggerProps"
    element: "div"
  - name: "ContextMenu.SubContent"
    props: "ContextMenuSubContentProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "The context-menu key opens the menu; Arrow keys and Escape work as in DropdownMenu."
  notes:
    - "ContextMenu is pointer-positioned and exposes no positioning props."
theming:
  classes:
    - ".xui-menu-checkbox-item"
    - ".xui-menu-content"
    - ".xui-menu-item"
    - ".xui-menu-item-indicator"
    - ".xui-menu-label"
    - ".xui-menu-radio-item"
    - ".xui-menu-separator"
    - ".xui-menu-sub-content"
    - ".xui-menu-sub-trigger"
    - ".xui-menu-trigger"
  dataAttributes: []
  cssVariables:
    - "--menu-bg"
    - "--menu-border"
    - "--menu-item-highlight-bg"
related:
  - "popover"
  - "dialog"
  - "tooltip"
  - "dropdown-menu"
---

## Overview

ContextMenu opens at the pointer or at the focused region. It shares item behavior with DropdownMenu but has no positioning props.

## Usage

```tsx
import { ContextMenu } from '@xui/react'

<ContextMenu.Root>
  <ContextMenu.Trigger>Right-click this region</ContextMenu.Trigger>
  <ContextMenu.Content><ContextMenu.Item>Copy</ContextMenu.Item></ContextMenu.Content>
</ContextMenu.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/context-menu`. Only components that own browser state need a client boundary.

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
