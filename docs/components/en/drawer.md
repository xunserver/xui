---
name: Drawer
slug: drawer
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/drawer"
stability: stable
since: 1.0.0-rc.0
summary: Edge-anchored modal panel that slides in from any side.
parts:
  - name: Drawer.Root
    props: DrawerRootProps
    element: div
  - name: Drawer.Trigger
    props: DrawerTriggerProps
    element: button
  - name: Drawer.Content
    props: DrawerContentProps
    element: div
  - name: Drawer.Header
    props: DrawerHeaderProps
    element: div
  - name: Drawer.Body
    props: DrawerBodyProps
    element: div
  - name: Drawer.Footer
    props: DrawerFooterProps
    element: div
  - name: Drawer.Title
    props: DrawerTitleProps
    element: h2
  - name: Drawer.Description
    props: DrawerDescriptionProps
    element: p
  - name: Drawer.Close
    props: DrawerCloseProps
    element: button
examples:
  - id: basic
    title: Basic usage
    description: Open a detail panel from the right while keeping page context.
  - id: form-combobox
    title: Form and combobox
    description: Compose Field and Combobox inside a drawer to show overlay behavior in a modal.
  - id: left
    title: Left drawer
    description: Use side to open from the other edge while keeping the flush layout.
  - id: sides
    title: Four sides
    description: Verify top, right, bottom, and left edges, including scrolling and the close action.
  - id: header-close
    title: Text close action
    description: Use a longer text close action in the header while keeping title alignment.
propDefaults: {}
a11y:
  keyboard:
    - keys: Escape
      description: Dismiss the drawer and return focus to the trigger.
    - keys: Tab / Shift+Tab
      description: Cycle focus inside the drawer.
  notes:
    - A Title is required; focus returns to the trigger after closing.
theming:
  classes:
    - .x-drawer-body
    - .x-drawer-close
    - .x-drawer-content
    - .x-drawer-description
    - .x-drawer-footer
    - .x-drawer-header
    - .x-drawer-overlay
    - .x-drawer-title
    - .x-drawer-trigger
  dataAttributes: []
  cssVariables:
    - --drawer-bg
    - --drawer-border
related:
  - popover
  - dialog
  - tooltip
  - dropdown-menu
whenToUse:
  - Use to show details, filters, or a form from an edge while keeping page context.
  - Use when the content is long and needs its own scroll region.
  - Use on desktop when you need a wider editing panel than Dialog provides.
notes:
  - Use Dialog for short tasks that block progress and AlertDialog for destructive confirmation.
  - Provide a Title and keep a close control or Escape reachable from every side.
  - The application decides whether submitting the drawer form closes it; the component does not store drafts.
  - Do not use Drawer as a permanent sidebar; use Panel or Resizable for persistent layouts.
keywords:
  - drawer
  - sheet
  - side panel
---

## Overview

Drawer is a modal panel anchored to an edge. Use it for filters or details that should keep the page context.

## Usage

```tsx
import { Drawer } from '@xunserver/xui'

<Drawer.Root>
  <Drawer.Trigger>Filters</Drawer.Trigger>
  <Drawer.Content side="right"><Drawer.Title>Filters</Drawer.Title></Drawer.Content>
</Drawer.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/drawer`. Only components that own browser state need a client boundary.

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
