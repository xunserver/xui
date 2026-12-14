---
name: Toolbar
slug: toolbar
category: desktop
package: "@xunserver/xui"
importPath: "@xunserver/xui/toolbar"
stability: stable
since: 1.0.0-rc.0
summary: Roving-focus toolbar for desktop action groups.
parts:
  - name: Toolbar.Root
    props: ToolbarRootProps
    element: div
  - name: Toolbar.Item
    props: ToolbarItemProps
    element: button
  - name: Toolbar.Link
    props: ToolbarLinkProps
    element: a
  - name: Toolbar.Separator
    props: ToolbarSeparatorProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: A desktop action group with arrow-key movement between buttons.
  - id: states
    title: States
    description: Show disabled and pressed states in a toolbar.
  - id: vertical
    title: Vertical toolbar
    description: Five icon actions move with up/down arrows, and separators follow the orientation.
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      description: Move the roving focus between toolbar actions.
    - keys: Home / End
      description: Jump to the first or last action.
  notes:
    - The toolbar needs an aria-label; roving focus leaves one tab stop.
theming:
  classes:
    - .x-toolbar
    - .x-toolbar-item
    - .x-toolbar-link
    - .x-toolbar-separator
  dataAttributes:
    - data-orientation
  cssVariables:
    - --toolbar-bg
    - --toolbar-border
related:
  - panel
  - resizable
whenToUse:
  - Use to organize desktop actions into a toolbar with roving focus.
  - Use when arrow keys should move between actions and only one tab stop should remain.
  - Use to gather formatting, view, or editing commands in one row.
notes:
  - Toolbar.Root requires an aria-label that explains the toolbar purpose.
  - A single toolbar row uses `--x-chrome-row-height` (36/40/44px) and actions use `--x-control-height-md` (28/32/36px).
  - Keep 2–4px gaps inside groups and use a low-noise Separator between groups; actions stay transparent or neutral by default.
  - Toolbars are for actions, not form fields or long content; place a search input in an adjacent region.
  - Use ButtonGroup for joined layout without roving focus.
  - Keep disabled items out of the focus order and explain why they are unavailable.
keywords:
  - toolbar
  - roving focus
  - actions
---

## Overview

Toolbar groups desktop actions with one roving tab stop. A single row is 36/40/44px by density, actions use the 28/32/36px `md` size, gaps inside groups stay at 2–4px, and a low-noise Separator divides groups. It is designed for dense application chrome.

## Usage

```tsx
import { Toolbar } from '@xunserver/xui'

<Toolbar.Root aria-label="Editor toolbar">
  <Toolbar.Item>Bold</Toolbar.Item>
</Toolbar.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/toolbar`. Only components that own browser state need a client boundary.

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
