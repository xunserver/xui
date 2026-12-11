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

### `RadioGroup`

Props type: `RadioGroupProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `value` | Current value. | `string` | — |
| `defaultValue` | Initial value for uncontrolled usage. | `string` | — |
| `onValueChange` | Called with the next selected value. | `((value: string) => void)` | — |
| `orientation` | Layout orientation of the component. | `'horizontal' \| 'vertical'` | — |
| `dir` | Text direction for the subtree. | `'ltr' \| 'rtl'` | — |
| `required` | Marks the field as required and propagates the native attribute. | `boolean` | — |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `Radio`

Props type: `RadioProps`. Renders `<button>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `value` | Current value. | `string` | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Arrow keys**: Move and select within the group.

**Notes**

- The group uses radiogroup semantics; every Radio has an accessible name.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-radio`
- `.xui-radio-field`
- `.xui-radio-group`
- `.xui-radio-indicator`
- `.xui-radio-label`

**Data attributes**

- `data-disabled`
- `data-invalid`
- `data-orientation`

**CSS variables**

- `--radio-bg`
- `--radio-border`
- `--radio-indicator`

## Examples

### Basic usage

A set of mutually exclusive options with arrow-key selection.

Published source: [`docs/examples/radio-group/basic.tsx`](../examples/radio-group/basic.tsx).

```tsx
import { Radio, RadioGroup } from '@xunserver/xui'

export default function RadioGroupBasic() {
  return (
    <div data-testid="example-radio-group-basic">
      <RadioGroup defaultValue="free" aria-label="Plan">
        <Radio value="free">Free</Radio>
        <Radio value="pro">Pro</Radio>
      </RadioGroup>
    </div>
  )
}
```

### States

Show selected, unselected, and disabled states.

Published source: [`docs/examples/radio-group/states.tsx`](../examples/radio-group/states.tsx).

```tsx
import { Radio, RadioGroup } from '@xunserver/xui'

export default function RadioGroupStates() {
  return (
    <div data-testid="example-radio-group-states" style={{ display: 'grid', gap: 12 }}>
      <RadioGroup defaultValue="limit" aria-label="Order type">
        <Radio value="market">Market</Radio>
        <Radio value="limit">Limit</Radio>
        <Radio value="stop">Stop</Radio>
      </RadioGroup>
      <RadioGroup defaultValue="day" disabled aria-label="Disabled order type">
        <Radio value="day">Day</Radio>
        <Radio value="gtc">GTC</Radio>
      </RadioGroup>
      <RadioGroup orientation="horizontal" defaultValue="buy" aria-label="Side">
        <Radio value="buy">Buy</Radio>
        <Radio value="sell">Sell</Radio>
      </RadioGroup>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Field](../field.md) — Composes a label, control, description, and error with shared ids and ARIA.
- [Input](../input.md) — Native text input with the XUI control surface.
- [InputGroup](../input-group.md) — Adds prefixes, suffixes, addons, and actions around an input.
- [Textarea](../textarea.md) — Native multi-line text control.
