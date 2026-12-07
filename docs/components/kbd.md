---
name: "Kbd"
slug: "kbd"
category: "display"
package: "@xui/react"
importPath: "@xui/react/kbd"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Keyboard key label with monospace styling."
parts:
  - name: "Kbd"
    props: "KbdProps"
    element: "kbd"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Kbd is not focusable."
  notes:
    - "Kbd is explanatory text, not a shortcut handler."
theming:
  classes:
    - ".xui-kbd"
  dataAttributes: []
  cssVariables:
    - "--kbd-bg"
    - "--kbd-border"
related:
  - "badge"
  - "avatar"
  - "card"
  - "separator"
---

## Overview

Kbd renders a key or shortcut label. It does not register keyboard handlers.

## Usage

```tsx
import { Kbd } from '@xui/react'

<Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/kbd`. Only components that own browser state need a client boundary.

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
