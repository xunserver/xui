---
name: "Switch"
slug: "switch"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/switch"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Persistent on/off control with switch semantics."
parts:
  - name: "Switch"
    props: "SwitchProps"
    element: "button"
examples:
  - id: "basic"
  - id: "states"
propDefaults: {}
a11y:
  keyboard:
    - "Space toggles the switch."
  notes:
    - "Switch uses role=switch; it has no indeterminate state."
theming:
  classes:
    - ".xui-switch"
    - ".xui-switch-thumb"
  dataAttributes:
    - "data-disabled"
    - "data-invalid"
  cssVariables:
    - "--switch-bg"
    - "--switch-thumb"
related:
  - "field"
  - "input"
  - "input-group"
  - "textarea"
---

## Overview

Switch turns a persistent setting on or off. Use Checkbox for form choices and Toggle for pressed actions.

## Usage

```tsx
import { Switch } from '@xui/react'

<Switch aria-label="Live updates" defaultChecked />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/switch`. Only components that own browser state need a client boundary.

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
