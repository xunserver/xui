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
    - .xui-resizable-handle
    - .xui-resizable-panel
    - .xui-resizable-root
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
  - Do not use Resizable as a general grid; use Tailwind for fixed layouts.
keywords:
  - resizable
  - split
  - pane
  - layout
---

## Overview

Resizable splits space between panels. Every size is explicit and the application can observe layout changes.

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

### `Resizable.Root`

Props type: `ResizableRootProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `orientation` | Layout orientation of the component. | `ResizableOrientation` | — |
| `initialLayout` | Initial panel sizes for an uncontrolled split layout. | `Readonly<Record<string, `${number}%`>>` | — |
| `onLayoutChange` | Called continuously while panels are resized. | `((layout: ResizableLayout) => void)` | — |
| `onLayoutCommit` | Called once when a resize interaction ends. | `((layout: ResizableLayout, detail: { isUserInteraction: boolean; }) => void)` | — |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `Resizable.Panel`

Props type: `ResizablePanelProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `id` | Element identifier. | `string` | — |
| `initialSize` | Initial size of the panel. | ``${number}%` \| `${number}px` \| `${number}rem`` | — |
| `minimum` | Minimum allowed value. | ``${number}%` \| `${number}px` \| `${number}rem`` | — |
| `maximum` | Maximum allowed value. | ``${number}%` \| `${number}px` \| `${number}rem`` | — |
| `allowCollapse` | Whether the active panel may collapse to leave all panels closed. | `boolean` | — |
| `collapsed` | Controlled collapsed state of the panel. | ``${number}%` \| `${number}px` \| `${number}rem`` | — |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `Resizable.Handle`

Props type: `ResizableHandleProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Arrow keys**: Resize the pane associated with the focused handle.
- **Home / End**: Move the pane size to its minimum or maximum.

**Notes**

- Resize handles use separator semantics with aria-valuenow/min/max and must be keyboard adjustable.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-resizable-handle`
- `.xui-resizable-panel`
- `.xui-resizable-root`

**Data attributes**

- `data-disabled`
- `data-orientation`

**CSS variables**

- `--resizable-handle-active-bg`
- `--resizable-handle-bg`

## Examples

### Basic usage

Two panes with draggable sizing and explicit units.

Published source: [`docs/examples/resizable/basic.tsx`](../examples/resizable/basic.tsx).

```tsx
import { Resizable } from '@xunserver/xui'

export default function ResizableBasic() {
  return (
    <div data-testid="example-resizable-basic" style={{ height: 220 }}>
      <Resizable.Root style={{ height: '100%' }}>
        <Resizable.Panel id="sidebar" initialSize="40%">
          Sidebar
        </Resizable.Panel>
        <Resizable.Handle aria-label="Resize sidebar" />
        <Resizable.Panel id="main">Main</Resizable.Panel>
      </Resizable.Root>
    </div>
  )
}
```

### Nested splits

Nest splits inside a split for complex desktop layouts.

Published source: [`docs/examples/resizable/nested.tsx`](../examples/resizable/nested.tsx).

```tsx
import { Resizable } from '@xunserver/xui'

export default function ResizableNested() {
  return (
    <div data-testid="example-resizable-nested" style={{ height: 220 }}>
      <Resizable.Root style={{ height: '100%' }}>
        <Resizable.Panel id="left" initialSize="50%">
          <Resizable.Root orientation="vertical" style={{ height: '100%' }}>
            <Resizable.Panel id="top" initialSize="50%">
              Top
            </Resizable.Panel>
            <Resizable.Handle aria-label="Resize top panel" />
            <Resizable.Panel id="bottom">Bottom</Resizable.Panel>
          </Resizable.Root>
        </Resizable.Panel>
        <Resizable.Handle aria-label="Resize left panel" />
        <Resizable.Panel id="right" disabled>
          Disabled
        </Resizable.Panel>
      </Resizable.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Panel](../panel.md) — Dense surface with an optional header and a scrolling body.
- [Toolbar](../toolbar.md) — Roving-focus toolbar for desktop action groups.
