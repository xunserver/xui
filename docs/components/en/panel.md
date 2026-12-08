---
name: Panel
slug: panel
category: desktop
package: "@xui/react"
importPath: "@xui/react/panel"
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
    description: A dense panel with a header and a scrolling body.
propDefaults: {}
a11y:
  keyboard:
    - keys: Tab
      description: Focus enters panel content in normal order.
  notes:
    - Use appropriate heading levels in the panel header; the scroll region must be keyboard reachable.
theming:
  classes:
    - .xui-panel
    - .xui-panel-body
    - .xui-panel-header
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
  - 面板
  - 容器
  - 滚动
  - panel
  - surface
  - layout
  - desktop
---

## Overview

Panel is a desktop surface with a header and a body that owns scrolling.

## Usage

```tsx
import { Panel } from '@xui/react'

<Panel.Root>
  <Panel.Header>Positions</Panel.Header>
  <Panel.Body>Rows</Panel.Body>
</Panel.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/panel`. Only components that own browser state need a client boundary.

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
