---
name: "NativeSelect"
slug: "native-select"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/native-select"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Native select element with the XUI control surface."
parts:
  - name: "NativeSelect"
    props: "NativeSelectProps"
    element: "select"
examples:
  - id: "basic"
  - id: "states"
propDefaults: {}
a11y:
  keyboard:
    - "Uses native select keyboard behavior."
  notes:
    - "NativeSelect is the native select; use it when platform behavior matters."
theming:
  classes:
    - ".xui-native-select"
  dataAttributes:
    - "data-disabled"
    - "data-invalid"
  cssVariables:
    - "--native-select-bg"
    - "--native-select-border"
    - "--native-select-fg"
related:
  - "field"
  - "input"
  - "input-group"
  - "textarea"
---

## Overview

NativeSelect keeps the platform dropdown. Use Select when you need a styled listbox.

## Usage

```tsx
import { NativeSelect } from '@xui/react'

<NativeSelect aria-label="Side" defaultValue="buy">
  <option value="buy">Buy</option>
</NativeSelect>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/native-select`. Only components that own browser state need a client boundary.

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
