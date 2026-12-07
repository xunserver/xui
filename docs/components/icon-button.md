---
name: "IconButton"
slug: "icon-button"
category: "actions"
package: "@xui/react"
importPath: "@xui/react/icon-button"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Square action control with a required accessible label."
parts:
  - name: "IconButton"
    props: "IconButtonProps"
    element: "button"
examples:
  - id: "basic"
  - id: "states"
propDefaults: 
  variant: "secondary"
  size: "md"
a11y:
  keyboard:
    - "Enter and Space activate the button."
  notes:
    - "The label prop supplies the accessible name for icon-only content."
theming:
  classes:
    - ".xui-icon-button"
  dataAttributes:
    - "data-disabled"
    - "data-loading"
    - "data-size"
    - "data-variant"
  cssVariables:
    - "--icon-button-bg"
    - "--icon-button-border"
    - "--icon-button-fg"
related:
  - "button"
  - "button-group"
  - "toggle"
  - "toggle-group"
---

## Overview

IconButton is a compact button for a single icon. The required `label` prop is its accessible name.

## Usage

```tsx
import { IconButton } from '@xui/react'

<IconButton label="Close panel">×</IconButton>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/icon-button`. Only components that own browser state need a client boundary.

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
