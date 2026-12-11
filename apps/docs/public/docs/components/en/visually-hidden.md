---
name: VisuallyHidden
slug: visually-hidden
category: utility
package: "@xunserver/xui"
importPath: "@xunserver/xui/visually-hidden"
stability: stable
since: 1.0.0-rc.0
summary: Hides content visually while keeping it available to assistive technology.
parts:
  - name: VisuallyHidden
    props: VisuallyHiddenProps
    element: span
examples:
  - id: basic
    title: Basic usage
    description: Provide text that only assistive technology can read.
propDefaults: {}
a11y:
  keyboard:
    - keys: Does not change order
      description: Focusable elements inside remain in the tab order.
  notes:
    - Hidden only from sight; focusable children remain in the focus order.
theming:
  classes:
    - .xui-visually-hidden
  dataAttributes: []
  cssVariables: []
related: []
whenToUse:
  - Use to give icon buttons, inputs, or regions a name that only screen readers hear.
  - Use to add context without repeating copy visually.
  - Use for skip links or status text that only assistive technology needs.
notes:
  - Do not use it to hide content nobody should see; do not render that content at all.
  - Links and buttons inside VisuallyHidden remain focusable; watch the focus order.
  - Use a different utility when content should be visually hidden but keep layout space.
  - Do not put essential guidance only in VisuallyHidden; sighted users need to understand the UI too.
keywords:
  - sr only
  - visually hidden
  - accessible name
---

## Overview

VisuallyHidden removes content from the visual layout without removing it from the accessibility tree.

## Usage

```tsx
import { VisuallyHidden } from '@xunserver/xui'

<VisuallyHidden>Open settings</VisuallyHidden>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/visually-hidden`. Only components that own browser state need a client boundary.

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

- **Does not change order**: Focusable elements inside remain in the tab order.

**Notes**

- Hidden only from sight; focusable children remain in the focus order.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-visually-hidden`

**Data attributes**

_None._

**CSS variables**

_None._

## Examples

### Basic usage

Provide text that only assistive technology can read.

Published source: [`docs/examples/visually-hidden/basic.tsx`](../examples/visually-hidden/basic.tsx).

```tsx
import { VisuallyHidden } from '@xunserver/xui'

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
