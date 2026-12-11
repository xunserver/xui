---
name: NumberField
slug: number-field
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/number-field"
stability: stable
since: 1.0.0-rc.0
summary: Numeric input with native number semantics.
parts:
  - name: NumberField
    props: NumberFieldProps
    element: input
examples:
  - id: basic
    title: Basic usage
    description: Enter a number with native number semantics, step, and range constraints.
  - id: states
    title: States
    description: Show disabled and read-only states.
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      description: Step the value where the browser supports it.
  notes:
    - Keep native number semantics; explain range and step in visible guidance.
theming:
  classes:
    - .xui-number-field
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --number-field-bg
    - --number-field-border
    - --number-field-fg
related:
  - field
  - input
  - input-group
  - textarea
whenToUse:
  - Use when users enter a number and native number semantics should remain.
  - Use when min, max, or step constraints are needed.
  - Use for numeric keyboard hints and native validation.
notes:
  - NumberField carries no trading semantics; pricing and quantity rules belong to the application.
  - Formatting such as thousands separators or currency belongs to the application or a wrapper.
  - Do not use NumberField as a slider or stepper; it remains a text input.
  - Floating-point precision is the application’s concern; the component does not change native numeric behavior.
keywords:
  - number
  - numeric
  - stepper
  - input
---

## Overview

NumberField is a numeric native input. It owns no formatting or market behavior.

## Usage

```tsx
import { NumberField } from '@xunserver/xui'

<NumberField aria-label="Quantity" defaultValue={10} />
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/number-field`. Only components that own browser state need a client boundary.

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
