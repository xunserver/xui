---
name: "Button"
slug: "button"
category: "actions"
package: "@xui/react"
importPath: "@xui/react/button"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Primary action control with five variants and four sizes."
parts:
  - name: "Button"
    props: "ButtonProps"
    element: "button"
examples:
  - id: "basic"
  - id: "variants"
  - id: "states"
propDefaults: 
  variant: "secondary"
  size: "md"
a11y:
  keyboard:
    - "Enter and Space activate the button."
  notes:
    - "Loading sets aria-busy and blocks activation."
theming:
  classes:
    - ".xui-button"
  dataAttributes:
    - "data-disabled"
    - "data-loading"
    - "data-size"
    - "data-variant"
  cssVariables:
    - "--button-bg"
    - "--button-border"
    - "--button-fg"
related:
  - "icon-button"
  - "button-group"
  - "toggle"
  - "toggle-group"
---

## Overview

Button is the standard action control. It renders a native button unless you compose a different element with `render`.

## Usage

```tsx
import { Button } from '@xui/react'

<Button variant="primary">Save changes</Button>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/button`. Only components that own browser state need a client boundary.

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
