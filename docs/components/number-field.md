---
name: "NumberField"
slug: "number-field"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/number-field"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Numeric input with native number semantics."
parts:
  - name: "NumberField"
    props: "NumberFieldProps"
    element: "input"
examples:
  - id: "basic"
  - id: "states"
propDefaults: {}
a11y:
  keyboard:
    - "Arrow keys step the value where the browser supports it."
  notes:
    - "NumberField is a generic numeric control; it carries no trading semantics."
theming:
  classes:
    - ".xui-number-field"
  dataAttributes:
    - "data-disabled"
    - "data-invalid"
  cssVariables:
    - "--number-field-bg"
    - "--number-field-border"
    - "--number-field-fg"
related:
  - "field"
  - "input"
  - "input-group"
  - "textarea"
---

## Overview

NumberField is a numeric native input. It owns no formatting or market behavior.

## Usage

```tsx
import { NumberField } from '@xui/react'

<NumberField aria-label="Quantity" defaultValue={10} />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/number-field`. Only components that own browser state need a client boundary.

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
