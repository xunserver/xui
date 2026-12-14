---
name: Panel
slug: panel
category: desktop
package: "@xunserver/xui"
importPath: "@xunserver/xui/panel"
stability: stable
since: 1.0.0-rc.0
summary: Dense surface with an optional header and a scrolling body.
parts:
  - name: Panel.Root
    props: PanelRootProps
    element: div
  - name: Panel.Header
    props: PanelHeaderProps
    element: div
  - name: Panel.Body
    props: PanelBodyProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: A 480×360 panel with a title, Badge, and trailing actions in the header and a list body.
  - id: scrolling
    title: Body owns scrolling
    description: Fifty rows scroll inside the body while the header stays visible.
  - id: no-header
    title: Body only
    description: No header means no phantom height or double padding.
  - id: header-actions
    title: Header actions
    description: Five header actions stay reachable in a narrow container on the same baseline as the title.
propDefaults: {}
a11y:
  keyboard:
    - keys: Tab
      description: Focus enters panel content in normal order.
  notes:
    - Use appropriate heading levels in the panel header; the scroll region must be keyboard reachable.
theming:
  classes:
    - .x-panel
    - .x-panel-body
    - .x-panel-header
  dataAttributes: []
  cssVariables:
    - --panel-bg
    - --panel-border
    - --panel-header-bg
related:
  - toolbar
  - resizable
whenToUse:
  - Use for dense desktop surfaces with an optional header.
  - Use when the body should scroll independently while the header stays visible.
  - Use to divide complex content into regions without going modal.
notes:
  - Panel.Body owns its scroll region; do not wrap it in another scroll container.
  - Panel is a persistent layout container; use Drawer for slide-in content.
  - Keep header actions clearly ranked so they do not compete with the body.
  - Compose Panel with Resizable when the split must be adjustable.
keywords:
  - panel
  - surface
  - layout
  - desktop
---

## Overview

Panel is a desktop surface with a header and a body that owns scrolling.

Panel, Header, and Body share one continuous `--x-surface` without a Card-style outer stroke or heavy shadow. The header uses `--x-chrome-row-height` (36/40/44px) and `--x-panel-header-padding-inline`; the body aligns to the same left axis and owns `overflow: auto; min-height: 0` in CSS, with no inline overflow.

## Usage

```tsx
import { Panel } from '@xunserver/xui'

<Panel.Root>
  <Panel.Header>Positions</Panel.Header>
  <Panel.Body>Rows</Panel.Body>
</Panel.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/panel`. Only components that own browser state need a client boundary.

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
