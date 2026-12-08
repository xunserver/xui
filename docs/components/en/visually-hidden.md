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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
