---
name: Checkbox
slug: checkbox
category: forms
package: "@xui/react"
importPath: "@xui/react/checkbox"
stability: stable
since: 1.0.0-rc.0
summary: Tri-state checkbox with boolean and indeterminate values.
parts:
  - name: Checkbox
    props: CheckboxProps
    element: button
examples:
  - id: basic
    title: Basic usage
    description: Associate a label with a togglable checkbox.
  - id: states
    title: States
    description: Show checked, unchecked, indeterminate, and disabled states.
propDefaults: {}
a11y:
  keyboard:
    - keys: Space
      description: Toggle the checked state.
  notes:
    - Use native checkbox semantics and aria-checked; expose the indeterminate state as mixed.
theming:
  classes:
    - .xui-checkbox
    - .xui-checkbox-indicator
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --checkbox-bg
    - --checkbox-border
    - --checkbox-indicator
related:
  - field
  - input
  - input-group
  - textarea
whenToUse:
  - Use when users independently select multiple items from a set.
  - Use when the interaction is a persistent choice rather than an immediate switch.
  - Use indeterminate when only some child items are selected.
notes:
  - Use Switch for immediate persistent toggles and RadioGroup for mutually exclusive choices.
  - Checkbox uses aria-checked; the indeterminate state is mixed, not a custom icon.
  - The label must be associated with the control and clicking it should toggle the value.
  - Do not use Checkbox for navigation or submission; it only expresses selection.
keywords:
  - 复选框
  - 多选
  - 勾选
  - checkbox
  - indeterminate
  - selection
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
