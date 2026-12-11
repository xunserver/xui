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

### `NumberField`

Props type: `NumberFieldProps`. Renders `<input>`.

No component-specific props. It accepts the native props listed below.

#### Native `<input>` props

| Prop | Notes |
| --- | --- |
| `value` | Current value. Pair with `onChange` (or the component controlled prop). |
| `defaultValue` | Initial value for uncontrolled usage. |
| `onChange` | Native change handler. |
| `onBlur` | Native blur handler. |
| `onFocus` | Native focus handler. |
| `name` | Form field name. |
| `placeholder` | Placeholder text. |
| `type` | Native input type. |
| `disabled` | Disables the control. |
| `readOnly` | Makes the value read-only. |
| `required` | Native required flag; participates in browser form validation. |
| `autoComplete` | Autofill hint. |
| `inputMode` | Virtual-keyboard hint. |
| `pattern` | Native validation pattern. |
| `min` | Minimum value. |
| `max` | Maximum value. |
| `step` | Numeric step. |
| `title` | Native tooltip text. |
| `form` | Associated form id. |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Arrow keys**: Step the value where the browser supports it.

**Notes**

- Keep native number semantics; explain range and step in visible guidance.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-number-field`

**Data attributes**

- `data-disabled`
- `data-invalid`

**CSS variables**

- `--number-field-bg`
- `--number-field-border`
- `--number-field-fg`

## Examples

### Basic usage

Enter a number with native number semantics, step, and range constraints.

Published source: [`docs/examples/number-field/basic.tsx`](../examples/number-field/basic.tsx).

```tsx
import { NumberField } from '@xunserver/xui'

export default function NumberFieldBasic() {
  return (
    <div data-testid="example-number-field-basic">
      <NumberField aria-label="Quantity" defaultValue={10} min={0} step={1} />
    </div>
  )
}
```

### States

Show disabled and read-only states.

Published source: [`docs/examples/number-field/states.tsx`](../examples/number-field/states.tsx).

```tsx
import { Field, NumberField } from '@xunserver/xui'

export default function NumberFieldStates() {
  return (
    <div data-testid="example-number-field-states" style={{ display: 'grid', gap: 12, maxWidth: 320 }}>
      <NumberField aria-label="Disabled quantity" disabled defaultValue={10} />
      <NumberField aria-label="Read-only quantity" readOnly defaultValue={25} />
      <Field.Root invalid hasError>
        <Field.Label>Invalid quantity</Field.Label>
        <NumberField defaultValue={-1} min={0} required />
        <Field.Error>Quantity must be zero or greater.</Field.Error>
      </Field.Root>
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
