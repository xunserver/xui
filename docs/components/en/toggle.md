---
name: "Toggle"
slug: "toggle"
category: "actions"
package: "@xui/react"
importPath: "@xui/react/toggle"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Two-state action button with a pressed state."
parts:
  - name: "Toggle"
    props: "ToggleProps"
    element: "button"
examples:
  - id: "basic"
  - id: "states"
propDefaults: 
  variant: "secondary"
  size: "md"
a11y:
  keyboard:
    - "Enter and Space toggle the pressed state."
  notes:
    - "Toggle uses aria-pressed, not checkbox semantics."
theming:
  classes:
    - ".xui-toggle"
  dataAttributes:
    - "data-size"
    - "data-variant"
  cssVariables:
    - "--toggle-bg"
    - "--toggle-border"
    - "--toggle-fg"
related:
  - "button"
  - "icon-button"
  - "button-group"
  - "toggle-group"
---

## Overview

Toggle is a button that stays pressed. Use it for formatting or view modes; use Switch for a persistent setting.

## Usage

```tsx
import { Toggle } from '@xui/react'

<Toggle defaultPressed>Bold</Toggle>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/toggle`. Only components that own browser state need a client boundary.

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
