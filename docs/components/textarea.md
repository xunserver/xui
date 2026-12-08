---
name: "Textarea"
nameZh: "多行文本框"
slug: "textarea"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/textarea"
stability: "stable"
since: "1.0.0-rc.0"
summary: "采用 XUI 控件外观的原生多行文本输入控件。"
parts:
  - name: "Textarea"
    props: "TextareaProps"
    element: "textarea"
examples:
  - id: "basic"
  - id: "states"
propDefaults: {}
a11y:
  keyboard:
    - "Uses native textarea keyboard behavior."
  notes:
    - "Textarea is a native textarea; use native React onChange."
theming:
  classes:
    - ".xui-textarea"
  dataAttributes:
    - "data-disabled"
    - "data-invalid"
  cssVariables:
    - "--textarea-bg"
    - "--textarea-border"
    - "--textarea-fg"
related:
  - "field"
  - "input"
  - "input-group"
  - "number-field"
---

## Overview

Textarea is a native multi-line input with the XUI control surface.

## Usage

```tsx
import { Textarea } from '@xui/react'

<Textarea aria-label="Notes" rows={3} />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/textarea`. Only components that own browser state need a client boundary.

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
