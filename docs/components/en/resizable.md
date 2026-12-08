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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
