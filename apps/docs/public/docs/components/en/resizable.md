---
name: "Resizable"
slug: "resizable"
category: "desktop"
package: "@xui/react"
importPath: "@xui/react/resizable"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Split layout with explicit percentage or pixel panel sizes."
parts:
  - name: "Resizable.Root"
    props: "ResizableRootProps"
    element: "div"
  - name: "Resizable.Panel"
    props: "ResizablePanelProps"
    element: "div"
  - name: "Resizable.Handle"
    props: "ResizableHandleProps"
    element: "div"
examples:
  - id: "basic"
  - id: "nested"
propDefaults: {}
a11y:
  keyboard:
    - "Arrow keys resize a focused handle; Home and End move to the limit."
  notes:
    - "Sizes accept explicit units only: %, px, or rem."
theming:
  classes:
    - ".xui-resizable-handle"
    - ".xui-resizable-panel"
    - ".xui-resizable-root"
  dataAttributes:
    - "data-disabled"
    - "data-orientation"
  cssVariables:
    - "--resizable-handle-active-bg"
    - "--resizable-handle-bg"
related:
  - "toolbar"
  - "panel"
---

## Overview

Resizable splits space between panels. Every size is explicit and the application can observe layout changes.

## Usage

```tsx
import { Resizable } from '@xui/react'

<Resizable.Root>
  <Resizable.Panel id="left" initialSize="40%">Left</Resizable.Panel>
  <Resizable.Handle aria-label="Resize panels" />
  <Resizable.Panel id="right">Right</Resizable.Panel>
</Resizable.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/resizable`. Only components that own browser state need a client boundary.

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

- **Arrow keys resize a focused handle; Home and End move to the limit.**: Arrow keys resize a focused handle; Home and End move to the limit.

**Notes**

- Sizes accept explicit units only: %, px, or rem.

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

### basic

Published source: [`docs/examples/resizable/basic.tsx`](../examples/resizable/basic.tsx).

```tsx
import { Resizable } from '@xui/react'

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

### nested

Published source: [`docs/examples/resizable/nested.tsx`](../examples/resizable/nested.tsx).

```tsx
import { Resizable } from '@xui/react'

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
