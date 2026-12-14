---
name: Popover
slug: popover
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/popover"
stability: stable
since: 1.0.0-rc.0
summary: Non-modal floating surface anchored to a trigger.
parts:
  - name: Popover.Root
    props: PopoverRootProps
    element: div
  - name: Popover.Trigger
    props: PopoverTriggerProps
    element: button
  - name: Popover.Content
    props: PopoverContentProps
    element: div
  - name: Popover.Close
    props: PopoverCloseProps
    element: button
examples:
  - id: basic
    title: Basic usage
    description: Open an anchored panel with interactive content from a trigger.
  - id: controlled
    title: Controlled usage
    description: Control open state with open and onOpenChange, and mirror it outside.
  - id: placement
    title: Side placement
    description: Place the anchored panel to the right and let it avoid collisions on narrow screens.
  - id: filter
    title: Quick filter
    description: Compose checkbox rows and action buttons in a compact anchored panel for lightweight filtering.
propDefaults:
  side: bottom
  distance: "4"
  align: center
  viewportPadding: "8"
a11y:
  keyboard:
    - keys: Escape
      description: Dismiss the popover and return focus to the trigger.
    - keys: Tab
      description: Move focus through the non-modal content in normal order.
  notes:
    - Non-modal content must remain keyboard operable; the trigger should expose its expanded state.
theming:
  classes:
    - .x-popover-close
    - .x-popover-content
    - .x-popover-trigger
  dataAttributes: []
  cssVariables:
    - --popover-bg
    - --popover-border
related:
  - dialog
  - tooltip
  - dropdown-menu
  - context-menu
whenToUse:
  - Use when clicking a trigger should reveal interactive content such as filters, settings, or a short form.
  - Use when the content contains buttons, inputs, or links rather than plain text.
  - Use for a non-modal floating surface that lets users keep interacting with the page.
notes:
  - Use Tooltip for plain text hints and Dialog or Drawer for full modal tasks.
  - Popover is not a menu; use DropdownMenu or ContextMenu when menu keyboard semantics are required.
  - The surface avoids the viewport automatically; do not override it with fixed positioning.
  - The trigger must be keyboard operable and expose a clear expanded state.
keywords:
  - popover
  - floating
  - anchored
---

## Overview

Popover anchors an interactive floating panel to a trigger. Use Tooltip for non-interactive hints and Dialog for modal tasks.

## Usage

```tsx
import { Popover } from '@xunserver/xui'

<Popover.Root>
  <Popover.Trigger>Details</Popover.Trigger>
  <Popover.Content>Account details</Popover.Content>
</Popover.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/popover`. Only components that own browser state need a client boundary.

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
