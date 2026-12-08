---
name: "DropdownMenu"
slug: "dropdown-menu"
category: "overlay"
package: "@xui/react"
importPath: "@xui/react/dropdown-menu"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Button-triggered menu with checkbox, radio, and nested submenus."
parts:
  - name: "DropdownMenu.Root"
    props: "DropdownMenuRootProps"
    element: "div"
  - name: "DropdownMenu.Trigger"
    props: "DropdownMenuTriggerProps"
    element: "button"
  - name: "DropdownMenu.Content"
    props: "DropdownMenuContentProps"
    element: "div"
  - name: "DropdownMenu.Group"
    props: "DropdownMenuGroupProps"
    element: "div"
  - name: "DropdownMenu.Label"
    props: "DropdownMenuLabelProps"
    element: "div"
  - name: "DropdownMenu.Item"
    props: "DropdownMenuItemProps"
    element: "div"
  - name: "DropdownMenu.CheckboxItem"
    props: "DropdownMenuCheckboxItemProps"
    element: "div"
  - name: "DropdownMenu.RadioGroup"
    props: "DropdownMenuRadioGroupProps"
    element: "div"
  - name: "DropdownMenu.RadioItem"
    props: "DropdownMenuRadioItemProps"
    element: "div"
  - name: "DropdownMenu.Separator"
    props: "DropdownMenuSeparatorProps"
    element: "div"
  - name: "DropdownMenu.Sub"
    props: "DropdownMenuSubProps"
    element: "div"
  - name: "DropdownMenu.SubTrigger"
    props: "DropdownMenuSubTriggerProps"
    element: "div"
  - name: "DropdownMenu.SubContent"
    props: "DropdownMenuSubContentProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: 
  side: "bottom"
  distance: "4"
  align: "start"
  viewportPadding: "8"
a11y:
  keyboard:
    - "Arrow keys move, Enter activates, Escape closes, typeahead jumps to items."
  notes:
    - "Menu items are not links; compose a link with render when navigation is needed."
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
  - "context-menu"
---

## Overview

DropdownMenu is an action menu attached to a button. It supports checkbox items, radio groups, and nested submenus.

## Usage

```tsx
import { DropdownMenu } from '@xui/react'

<DropdownMenu.Root>
  <DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
  <DropdownMenu.Content><DropdownMenu.Item>Buy</DropdownMenu.Item></DropdownMenu.Content>
</DropdownMenu.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/dropdown-menu`. Only components that own browser state need a client boundary.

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
