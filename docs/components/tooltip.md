---
name: "Tooltip"
slug: "tooltip"
category: "overlay"
package: "@xui/react"
importPath: "@xui/react/tooltip"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Non-interactive floating hint shown on hover or focus."
parts:
  - name: "Tooltip.Provider"
    props: "TooltipProviderProps"
    element: "div"
  - name: "Tooltip.Root"
    props: "TooltipRootProps"
    element: "div"
  - name: "Tooltip.Trigger"
    props: "TooltipTriggerProps"
    element: "button"
  - name: "Tooltip.Content"
    props: "TooltipContentProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: 
  side: "top"
  distance: "4"
  align: "center"
  viewportPadding: "8"
a11y:
  keyboard:
    - "Focus shows the tooltip; Escape dismisses it."
  notes:
    - "Tooltip content is non-interactive and never holds actions."
theming:
  classes:
    - ".xui-tooltip-content"
  dataAttributes: []
  cssVariables:
    - "--tooltip-bg"
    - "--tooltip-border"
    - "--tooltip-fg"
related:
  - "popover"
  - "dialog"
  - "dropdown-menu"
  - "context-menu"
---

## Overview

Tooltip supplies a short, non-interactive hint. Wrap the application once in Tooltip.Provider.

## Usage

```tsx
import { Tooltip } from '@xui/react'

<Tooltip.Root>
  <Tooltip.Trigger>Hover for help</Tooltip.Trigger>
  <Tooltip.Content>Short hint</Tooltip.Content>
</Tooltip.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/tooltip`. Only components that own browser state need a client boundary.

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
