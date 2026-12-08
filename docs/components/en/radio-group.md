---
name: "RadioGroup"
slug: "radio-group"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/radio-group"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Single-choice group with roving focus and Radio items."
parts:
  - name: "RadioGroup"
    props: "RadioGroupProps"
    element: "div"
  - name: "Radio"
    props: "RadioProps"
    element: "button"
examples:
  - id: "basic"
  - id: "states"
propDefaults: {}
a11y:
  keyboard:
    - "Arrow keys move and select within the group."
  notes:
    - "The group owns value; Radio only supplies a value."
theming:
  classes:
    - ".xui-radio"
    - ".xui-radio-field"
    - ".xui-radio-group"
    - ".xui-radio-indicator"
    - ".xui-radio-label"
  dataAttributes:
    - "data-disabled"
    - "data-invalid"
    - "data-orientation"
  cssVariables:
    - "--radio-bg"
    - "--radio-border"
    - "--radio-indicator"
related:
  - "field"
  - "input"
  - "input-group"
  - "textarea"
---

## Overview

RadioGroup owns the selected value and arrow-key navigation. Radio renders one choice inside the group.

## Usage

```tsx
import { Radio, RadioGroup } from '@xui/react'

<RadioGroup defaultValue="free" aria-label="Plan">
  <Radio value="free">Free</Radio>
  <Radio value="pro">Pro</Radio>
</RadioGroup>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/radio-group`. Only components that own browser state need a client boundary.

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
