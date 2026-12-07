---
name: "Checkbox"
slug: "checkbox"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/checkbox"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Tri-state checkbox with boolean and indeterminate values."
parts:
  - name: "Checkbox"
    props: "CheckboxProps"
    element: "button"
examples:
  - id: "basic"
  - id: "states"
propDefaults: {}
a11y:
  keyboard:
    - "Space toggles the checkbox."
  notes:
    - "Checkbox uses aria-checked and supports the mixed state."
theming:
  classes:
    - ".xui-checkbox"
    - ".xui-checkbox-indicator"
  dataAttributes:
    - "data-disabled"
    - "data-invalid"
  cssVariables:
    - "--checkbox-bg"
    - "--checkbox-border"
    - "--checkbox-indicator"
related:
  - "field"
  - "input"
  - "input-group"
  - "textarea"
---

## Overview

Checkbox is a tri-state control: checked, unchecked, or indeterminate. It is not a Switch or a Toggle.

## Usage

```tsx
import { Checkbox } from '@xui/react'

<Checkbox aria-label="Hedge position" defaultChecked />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/checkbox`. Only components that own browser state need a client boundary.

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
