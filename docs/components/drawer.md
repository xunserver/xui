---
name: "Drawer"
slug: "drawer"
category: "overlay"
package: "@xui/react"
importPath: "@xui/react/drawer"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Edge-anchored modal panel that slides in from any side."
parts:
  - name: "Drawer.Root"
    props: "DrawerRootProps"
    element: "div"
  - name: "Drawer.Trigger"
    props: "DrawerTriggerProps"
    element: "button"
  - name: "Drawer.Content"
    props: "DrawerContentProps"
    element: "div"
  - name: "Drawer.Header"
    props: "DrawerHeaderProps"
    element: "div"
  - name: "Drawer.Body"
    props: "DrawerBodyProps"
    element: "div"
  - name: "Drawer.Footer"
    props: "DrawerFooterProps"
    element: "div"
  - name: "Drawer.Title"
    props: "DrawerTitleProps"
    element: "h2"
  - name: "Drawer.Description"
    props: "DrawerDescriptionProps"
    element: "p"
  - name: "Drawer.Close"
    props: "DrawerCloseProps"
    element: "button"
examples:
  - id: "basic"
  - id: "form-combobox"
propDefaults: {}
a11y:
  keyboard:
    - "Escape dismisses; focus is trapped while open."
  notes:
    - "Drawer is modal and owns the edge position through side."
theming:
  classes:
    - ".xui-drawer-body"
    - ".xui-drawer-close"
    - ".xui-drawer-content"
    - ".xui-drawer-description"
    - ".xui-drawer-footer"
    - ".xui-drawer-header"
    - ".xui-drawer-overlay"
    - ".xui-drawer-title"
  dataAttributes: []
  cssVariables:
    - "--drawer-bg"
    - "--drawer-border"
related:
  - "popover"
  - "dialog"
  - "tooltip"
  - "dropdown-menu"
---

## Overview

Drawer is a modal panel anchored to an edge. Use it for filters or details that should keep the page context.

## Usage

```tsx
import { Drawer } from '@xui/react'

<Drawer.Root>
  <Drawer.Trigger>Filters</Drawer.Trigger>
  <Drawer.Content side="right"><Drawer.Title>Filters</Drawer.Title></Drawer.Content>
</Drawer.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/drawer`. Only components that own browser state need a client boundary.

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
