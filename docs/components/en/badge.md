---
name: "Badge"
slug: "badge"
category: "display"
package: "@xui/react"
importPath: "@xui/react/badge"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Compact status label with five tones."
parts:
  - name: "Badge"
    props: "BadgeProps"
    element: "span"
examples:
  - id: "basic"
propDefaults: 
  tone: "neutral"
a11y:
  keyboard:
    - "Badge is not focusable."
  notes:
    - "Badge is static text and does not imply interactivity."
theming:
  classes:
    - ".xui-badge"
  dataAttributes:
    - "data-tone"
  cssVariables:
    - "--badge-bg"
    - "--badge-border"
    - "--badge-fg"
related:
  - "avatar"
  - "card"
  - "kbd"
  - "separator"
---

## Overview

Badge labels a short status or category. Tones are neutral, primary, success, warning, and danger.

## Usage

```tsx
import { Badge } from '@xui/react'

<Badge tone="success">Filled</Badge>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/badge`. Only components that own browser state need a client boundary.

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
