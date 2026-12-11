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
  - panel
  - surface
  - layout
  - desktop
---

## Overview

Panel is a desktop surface with a header and a body that owns scrolling.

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

### `Panel.Root`

Props type: `PanelRootProps`. Renders `<div>`.

No component-specific props. It accepts the native props listed below.

#### Native `<div>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `role` | ARIA role. |
| `onClick` | Click handler. |
| `children` | Element children. |

### `Panel.Header`

Props type: `PanelHeaderProps`. Renders `<div>`.

No component-specific props. It accepts the native props listed below.

#### Native `<div>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `role` | ARIA role. |
| `onClick` | Click handler. |
| `children` | Element children. |

### `Panel.Body`

Props type: `PanelBodyProps`. Renders `<div>`.

No component-specific props. It accepts the native props listed below.

#### Native `<div>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `role` | ARIA role. |
| `onClick` | Click handler. |
| `children` | Element children. |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Tab**: Focus enters panel content in normal order.

**Notes**

- Use appropriate heading levels in the panel header; the scroll region must be keyboard reachable.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-panel`
- `.xui-panel-body`
- `.xui-panel-header`

**Data attributes**

_None._

**CSS variables**

- `--panel-bg`
- `--panel-border`
- `--panel-header-bg`

## Examples

### Basic usage

A dense panel with a header and a scrolling body.

Published source: [`docs/examples/panel/basic.tsx`](../examples/panel/basic.tsx).

```tsx
import { Panel } from '@xunserver/xui'

export default function PanelBasic() {
  return (
    <div data-testid="example-panel-basic" style={{ height: 180 }}>
      <Panel.Root>
        <Panel.Header>Positions</Panel.Header>
        <Panel.Body>AAPL 10 · NVDA 4</Panel.Body>
      </Panel.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Resizable](../resizable.md) — Split layout with explicit percentage or pixel panel sizes.
- [Toolbar](../toolbar.md) — Roving-focus toolbar for desktop action groups.
