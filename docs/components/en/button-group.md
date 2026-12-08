---
name: "ButtonGroup"
slug: "button-group"
category: "actions"
package: "@xui/react"
importPath: "@xui/react/button-group"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Joins related buttons into one horizontal or vertical control group."
parts:
  - name: "ButtonGroup"
    props: "ButtonGroupProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: 
  orientation: "horizontal"
a11y:
  keyboard:
    - "Tab moves between the buttons in the group."
  notes:
    - "The group is layout-only and does not change button semantics."
theming:
  classes:
    - ".xui-button-group"
  dataAttributes:
    - "data-orientation"
  cssVariables: []
related:
  - "button"
  - "icon-button"
  - "toggle"
  - "toggle-group"
---

## Overview

ButtonGroup removes the doubled border between adjacent buttons. It is presentational and does not own selection state.

## Usage

```tsx
import { Button, ButtonGroup } from '@xui/react'

<ButtonGroup>
  <Button>Day</Button>
  <Button>Week</Button>
</ButtonGroup>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/button-group`. Only components that own browser state need a client boundary.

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
