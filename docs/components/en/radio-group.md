---
name: RadioGroup
slug: radio-group
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/radio-group"
stability: stable
since: 1.0.0-rc.0
summary: Single-choice group with roving focus and Radio items.
parts:
  - name: RadioGroup
    props: RadioGroupProps
    element: div
  - name: Radio
    props: RadioProps
    element: button
examples:
  - id: basic
    title: Basic usage
    description: A set of mutually exclusive options with arrow-key selection.
  - id: states
    title: States
    description: Show selected, unselected, and disabled states.
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      description: Move and select within the group.
  notes:
    - The group uses radiogroup semantics; every Radio has an accessible name.
theming:
  classes:
    - .xui-radio
    - .xui-radio-field
    - .xui-radio-group
    - .xui-radio-indicator
    - .xui-radio-label
  dataAttributes:
    - data-disabled
    - data-invalid
    - data-orientation
  cssVariables:
    - --radio-bg
    - --radio-border
    - --radio-indicator
related:
  - field
  - input
  - input-group
  - textarea
whenToUse:
  - Use when users must choose exactly one option from a set.
  - Use when the option count is small enough to show all choices at once.
  - Use when arrow keys should move and select within the group.
notes:
  - The group owns value; Radio only supplies an option value.
  - Use Select or Combobox for many options instead of filling the page with a long list.
  - Choose a default only when the business value is genuinely known.
  - Do not use RadioGroup for multiple selection; use Checkbox.
keywords:
  - radio group
  - radio
  - choice
---

## Overview

RadioGroup owns the selected value and arrow-key navigation. Radio renders one choice inside the group.

## Usage

```tsx
import { Radio, RadioGroup } from '@xunserver/xui'

<RadioGroup defaultValue="free" aria-label="Plan">
  <Radio value="free">Free</Radio>
  <Radio value="pro">Pro</Radio>
</RadioGroup>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/radio-group`. Only components that own browser state need a client boundary.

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
