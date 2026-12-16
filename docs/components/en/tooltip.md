---
name: Tooltip
slug: tooltip
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/tooltip"
stability: stable
since: 1.0.0-rc.0
summary: Non-interactive floating hint shown on hover or focus.
parts:
  - name: Tooltip.Provider
    props: TooltipProviderProps
    element: div
  - name: Tooltip.Root
    props: TooltipRootProps
    element: div
  - name: Tooltip.Trigger
    props: TooltipTriggerProps
    element: button
  - name: Tooltip.Content
    props: TooltipContentProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Show a short hint when the trigger is hovered or focused.
  - id: sides
    title: Four sides
    description: Use side to place the hint above, right, below, or left of the trigger.
  - id: alignment
    title: Alignment and offset
    description: Use align for placement and a start alignment with alignmentOffset to demonstrate a 24px offset.
  - id: edge
    title: Edge avoidance
    description: Show a long hint at the leading and trailing edges and keep the arrow inside the trigger after shift or flip.
propDefaults:
  side: top
  distance: "4"
  align: center
  viewportPadding: "8"
a11y:
  keyboard:
    - keys: Focus
      description: Show the tooltip when the trigger receives focus.
    - keys: Escape
      description: Dismiss the tooltip.
  notes:
    - The tooltip is associated through aria-describedby; its content is not interactive.
theming:
  classes:
    - .x-tooltip-arrow
    - .x-tooltip-content
    - .x-tooltip-trigger
  dataAttributes:
    - data-side
  cssVariables:
    - --tooltip-bg
    - --tooltip-border
    - --tooltip-fg
related:
  - popover
  - dialog
  - dropdown-menu
  - context-menu
whenToUse:
  - Use to add a short explanation on hover or focus.
  - Use to explain icon buttons or unfamiliar controls.
  - Use for non-interactive hints that do not block the current task.
notes:
  - Tooltip content is not interactive; use Popover for buttons or inputs.
  - Do not put critical information or the only label in a Tooltip; touch users may never see it.
  - The trigger must be focusable for keyboard users to receive the Tooltip.
  - Escape should dismiss the Tooltip so it does not cover content.
keywords:
  - tooltip
  - hint
  - hover
---

## Overview

Tooltip supplies a short, non-interactive hint. Wrap the application once in Tooltip.Provider.

## Usage

```tsx
import { Tooltip } from '@xunserver/xui'

<Tooltip.Root>
  <Tooltip.Trigger>Hover for help</Tooltip.Trigger>
  <Tooltip.Content>Short hint</Tooltip.Content>
</Tooltip.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/tooltip`. Only components that own browser state need a client boundary.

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
