---
name: "VisuallyHidden"
slug: "visually-hidden"
category: "utility"
package: "@xui/react"
importPath: "@xui/react/visually-hidden"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Hides content visually while keeping it available to assistive technology."
parts:
  - name: "VisuallyHidden"
    props: "VisuallyHiddenProps"
    element: "span"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Visually hidden content is not focusable unless it contains focusable elements."
  notes:
    - "Use it for screen-reader-only labels; never use it to hide content from everyone."
theming:
  classes:
    - ".xui-visually-hidden"
  dataAttributes: []
  cssVariables: []
related: []
---

## Overview

VisuallyHidden removes content from the visual layout without removing it from the accessibility tree.

## Usage

```tsx
import { VisuallyHidden } from '@xui/react'

<VisuallyHidden>Open settings</VisuallyHidden>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/visually-hidden`. Only components that own browser state need a client boundary.

## Props

### `VisuallyHidden`

Props type: `VisuallyHiddenProps`. Renders `<span>`.

No component-specific props. It accepts the native props listed below.

#### Native `<span>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `children` | Element children. |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Visually hidden content is not focusable unless it contains focusable elements.**: Visually hidden content is not focusable unless it contains focusable elements.

**Notes**

- Use it for screen-reader-only labels; never use it to hide content from everyone.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-visually-hidden`

**Data attributes**

_None._

**CSS variables**

_None._

## Examples

### basic

Published source: [`docs/examples/visually-hidden/basic.tsx`](../examples/visually-hidden/basic.tsx).

```tsx
import { VisuallyHidden } from '@xui/react'

export default function VisuallyHiddenBasic() {
  return (
    <div data-testid="example-visually-hidden-basic">
      <button type="button" className="xui-icon-button">
        <span aria-hidden="true">⚙</span>
        <VisuallyHidden>Open settings</VisuallyHidden>
      </button>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

_None._
