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
  - id: "states"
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

Input is a native `<input>` with XUI styling. Labels and descriptions belong to Field. It forwards the native input API unchanged, including `value`, `defaultValue`, `onChange`, `onBlur`, `onFocus`, `name`, `placeholder`, `type`, `disabled`, `readOnly`, `required`, `autoComplete`, `inputMode`, `pattern`, `min`, `max`, `step`, and `form`.

Use `type` for native validation and keyboard behavior (`email`, `password`, `search`, `number`, …). Use `Field.Root invalid` to set `aria-invalid` and connect `Field.Error`; use `disabled` or `readOnly` directly on Input. Input does not own the value.

## Usage

```tsx
import { Field, Input } from '@xui/react'

<Field.Root>
  <Field.Label>Email</Field.Label>
  <Input type="email" name="email" placeholder="desk@example.com" />
</Field.Root>

<Input aria-label="Disabled" disabled />
<Input aria-label="Read only" readOnly defaultValue="Locked" />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/input`. Only components that own browser state need a client boundary.

## Props

### `Input`

Props type: `InputProps`. Renders `<input>`.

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

- Uses native text-input keyboard behavior.

**Notes**

- Input is a native input; use native React onChange.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-input`

**Data attributes**

- `data-disabled`
- `data-invalid`

**CSS variables**

- `--input-bg`
- `--input-border`
- `--input-fg`
- `--input-group-bg`
- `--input-group-border`

## Examples

### `basic`

Published source: [`docs/examples/input/basic.tsx`](../examples/input/basic.tsx).

```tsx
import { Input } from '@xui/react'

export default function InputBasic() {
  return (
    <div data-testid="example-input-basic">
      <Input aria-label="Search instruments" placeholder="Search instruments" />
    </div>
  )
}
```

### `states`

Published source: [`docs/examples/input/states.tsx`](../examples/input/states.tsx).

```tsx
import { Field, Input } from '@xui/react'

export default function InputStates() {
  return (
    <div data-testid="example-input-states" style={{ display: 'grid', gap: 12, maxWidth: 320 }}>
      <Input aria-label="Disabled input" disabled defaultValue="Disabled" />
      <Input aria-label="Read-only input" readOnly defaultValue="Read only" />
      <Field.Root invalid hasError>
        <Field.Label>Invalid input</Field.Label>
        <Input defaultValue="not-an-email" type="email" required />
        <Field.Error>Enter a valid email address.</Field.Error>
      </Field.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Field](./field.md) — Composes a label, control, description, and error with shared ids and ARIA.
- [InputGroup](./input-group.md) — Adds prefixes, suffixes, addons, and actions around an input.
- [NumberField](./number-field.md) — Numeric input with native number semantics.
- [Textarea](./textarea.md) — Native multi-line text control.
