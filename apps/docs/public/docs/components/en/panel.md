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

- `.x-panel`
- `.x-panel-body`
- `.x-panel-header`

**Data attributes**

_None._

**CSS variables**

- `--panel-bg`
- `--panel-border`
- `--panel-header-bg`

## Examples

### Basic usage

A 480×360 panel with a title, Badge, and trailing actions in the header and a list body.

Published source: [`docs/examples/panel/basic.tsx`](../examples/panel/basic.tsx).

```tsx
import { Badge, Button, IconButton, Panel } from '@xunserver/xui'

export default function PanelBasic() {
  return (
    <div data-testid="example-panel-basic" style={{ width: 480, maxWidth: '100%', height: 360 }}>
      <Panel.Root style={{ height: '100%' }}>
        <Panel.Header>
          <span>Strategies</span>
          <Badge tone="neutral">12</Badge>
          <span style={{ marginInlineStart: 'auto', display: 'inline-flex', gap: 4 }}>
            <IconButton label="Refresh" size="sm" variant="ghost">
              <span aria-hidden="true">↻</span>
            </IconButton>
            <Button size="sm" variant="outline">
              New
            </Button>
          </span>
        </Panel.Header>
        <Panel.Body>
          <ul style={{ display: 'grid', gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
            {['Mean reversion', 'Momentum', 'Spread monitor', 'Pairs'].map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </Panel.Body>
      </Panel.Root>
    </div>
  )
}
```

### Body owns scrolling

Fifty rows scroll inside the body while the header stays visible.

Published source: [`docs/examples/panel/scrolling.tsx`](../examples/panel/scrolling.tsx).

```tsx
import { Panel } from '@xunserver/xui'

const rows = Array.from({ length: 50 }, (_, index) => `Row ${index + 1}`)

export default function PanelScrolling() {
  return (
    <div data-testid="example-panel-scrolling" style={{ width: 480, maxWidth: '100%', height: 260 }}>
      <Panel.Root style={{ height: '100%' }}>
        <Panel.Header>Scrolling body</Panel.Header>
        <Panel.Body>
          <ol style={{ margin: 0, paddingInlineStart: 20 }}>
            {rows.map((row) => (
              <li key={row}>{row}</li>
            ))}
          </ol>
        </Panel.Body>
      </Panel.Root>
    </div>
  )
}
```

### Body only

No header means no phantom height or double padding.

Published source: [`docs/examples/panel/no-header.tsx`](../examples/panel/no-header.tsx).

```tsx
import { Panel } from '@xunserver/xui'

export default function PanelNoHeader() {
  return (
    <div data-testid="example-panel-no-header" style={{ width: 320 }}>
      <Panel.Root>
        <Panel.Body>A body-only panel has no phantom header or double padding.</Panel.Body>
      </Panel.Root>
    </div>
  )
}
```

### Header actions

Five header actions stay reachable in a narrow container on the same baseline as the title.

Published source: [`docs/examples/panel/header-actions.tsx`](../examples/panel/header-actions.tsx).

```tsx
import { IconButton, Panel, Separator } from '@xunserver/xui'

const actions = [
  { label: 'Refresh', glyph: '↻' },
  { label: 'Filter', glyph: '≡' },
  { label: 'Columns', glyph: '▤' },
  { label: 'Copy', glyph: '⧉' },
  { label: 'Export', glyph: '↥' },
]

export default function PanelHeaderActions() {
  return (
    <div data-testid="example-panel-header-actions" style={{ width: 480, maxWidth: '100%' }}>
      <Panel.Root>
        <Panel.Header>
          <span>Orders</span>
          <span style={{ marginInlineStart: 'auto', display: 'inline-flex', alignItems: 'center', gap: 2 }}>
            {actions.slice(0, 3).map((action) => (
              <IconButton key={action.label} label={action.label} size="sm" variant="ghost">
                <span aria-hidden="true">{action.glyph}</span>
              </IconButton>
            ))}
            <Separator orientation="vertical" decorative />
            {actions.slice(3).map((action) => (
              <IconButton key={action.label} label={action.label} size="sm" variant="ghost">
                <span aria-hidden="true">{action.glyph}</span>
              </IconButton>
            ))}
          </span>
        </Panel.Header>
        <Panel.Body>Five header actions stay reachable at narrow widths.</Panel.Body>
      </Panel.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Resizable](../resizable.md) — Split layout with explicit percentage or pixel panel sizes.
- [Toolbar](../toolbar.md) — Roving-focus toolbar for desktop action groups.
