---
name: "Popover"
slug: "popover"
category: "overlay"
package: "@xui/react"
importPath: "@xui/react/popover"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Non-modal floating surface anchored to a trigger."
parts:
  - name: "Popover.Root"
    props: "PopoverRootProps"
    element: "div"
  - name: "Popover.Trigger"
    props: "PopoverTriggerProps"
    element: "button"
  - name: "Popover.Content"
    props: "PopoverContentProps"
    element: "div"
  - name: "Popover.Close"
    props: "PopoverCloseProps"
    element: "button"
examples:
  - id: "basic"
  - id: "controlled"
propDefaults: 
  side: "bottom"
  distance: "4"
  align: "center"
  viewportPadding: "8"
a11y:
  keyboard:
    - "Escape dismisses the popover; focus returns to the trigger."
  notes:
    - "Popover is non-modal and may contain interactive content."
theming:
  classes:
    - ".xui-popover-close"
    - ".xui-popover-content"
  dataAttributes: []
  cssVariables:
    - "--popover-bg"
    - "--popover-border"
related:
  - "dialog"
  - "tooltip"
  - "dropdown-menu"
  - "context-menu"
---

## Overview

Popover anchors an interactive floating panel to a trigger. Use Tooltip for non-interactive hints and Dialog for modal tasks.

## Usage

```tsx
import { Popover } from '@xui/react'

<Popover.Root>
  <Popover.Trigger>Details</Popover.Trigger>
  <Popover.Content>Account details</Popover.Content>
</Popover.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/popover`. Only components that own browser state need a client boundary.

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
