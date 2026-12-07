---
name: "Input"
slug: "input"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/input"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Native text input with the XUI control surface."
parts:
  - name: "Input"
    props: "InputProps"
    element: "input"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Uses native text-input keyboard behavior."
  notes:
    - "Input is a native input; use native React onChange."
theming:
  classes:
    - ".xui-input"
  dataAttributes:
    - "data-disabled"
    - "data-invalid"
  cssVariables:
    - "--input-bg"
    - "--input-border"
    - "--input-fg"
    - "--input-group-bg"
    - "--input-group-border"
related:
  - "field"
  - "input-group"
  - "textarea"
  - "number-field"
---

## Overview

Input is a native `<input>` with XUI styling. Labels and descriptions belong to Field.

## Usage

```tsx
import { Input } from '@xui/react'

<Input aria-label="Search" placeholder="Search instruments" />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/input`. Only components that own browser state need a client boundary.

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
