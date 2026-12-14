---
name: Resizable
slug: resizable
category: desktop
package: "@xunserver/xui"
importPath: "@xunserver/xui/resizable"
stability: stable
since: 1.0.0-rc.0
summary: Split layout with explicit percentage or pixel panel sizes.
parts:
  - name: Resizable.Root
    props: ResizableRootProps
    element: div
  - name: Resizable.Panel
    props: ResizablePanelProps
    element: div
  - name: Resizable.Handle
    props: ResizableHandleProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Two panes with draggable sizing and explicit units.
  - id: nested
    title: Nested splits
    description: Nest splits inside a split for complex desktop layouts.
  - id: vertical
    title: Vertical split
    description: Two stacked panels whose handle direction matches the keyboard axis.
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      description: Resize the pane associated with the focused handle.
    - keys: Home / End
      description: Move the pane size to its minimum or maximum.
  notes:
    - Resize handles use separator semantics with aria-valuenow/min/max and must be keyboard adjustable.
theming:
  classes:
    - .x-resizable-handle
    - .x-resizable-panel
    - .x-resizable-root
  dataAttributes:
    - data-disabled
    - data-orientation
  cssVariables:
    - --resizable-handle-active-bg
    - --resizable-handle-bg
related:
  - toolbar
  - panel
whenToUse:
  - Use when users adjust pane sizes and the layout should be reported or remembered.
  - Use for panes with explicit percentage, pixel, or rem sizes.
  - Use for nested splits or collapsible panes.
notes:
  - Sizes require explicit units (%, px, rem); unitless numbers are not guessed.
  - Layout persistence belongs to the application; XUI does not store layouts.
  - Keyboard users must resize with arrow keys; Home/End move to the limits.
  - The resting handle is a 1px low-noise divider; the pointer target grows to about 9px without a thick cylinder or permanent highlight.
  - Adjacent panels share one seam; do not wrap every pane in another heavy card.
  - Do not use Resizable as a general grid; use Tailwind for fixed layouts.
keywords:
  - resizable
  - split
  - pane
  - layout
---

## Overview

Resizable splits space between panels. Every size is explicit and the application can observe layout changes. At rest it paints a 1px divider, the pointer target grows to about 9px, and horizontal, vertical, and nested splits share the same keyboard contract.

## Usage

```tsx
import { Resizable } from '@xunserver/xui'

<Resizable.Root>
  <Resizable.Panel id="left" initialSize="40%">Left</Resizable.Panel>
  <Resizable.Handle aria-label="Resize panels" />
  <Resizable.Panel id="right">Right</Resizable.Panel>
</Resizable.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/resizable`. Only components that own browser state need a client boundary.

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
