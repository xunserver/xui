---
name: "Textarea"
slug: "textarea"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/textarea"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Native multi-line text control."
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

### `Textarea`

Props type: `TextareaProps`. Renders `<textarea>`.

No component-specific props. It accepts the native props listed below.

#### Native `<textarea>` props

| Prop | Notes |
| --- | --- |
| `value` | Current value. Pair with `onChange` (or the component controlled prop). |
| `defaultValue` | Initial value for uncontrolled usage. |
| `onChange` | Native change handler. |
| `name` | Form field name. |
| `placeholder` | Placeholder text. |
| `rows` | Visible text rows. |
| `cols` | Visible text columns. |
| `disabled` | Disables the control. |
| `readOnly` | Makes the value read-only. |
| `required` | Native required flag; participates in browser form validation. |
| `maxLength` | Maximum text length. |
| `wrap` | Textarea wrapping mode. |
| `form` | Associated form id. |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Uses native textarea keyboard behavior.**: Uses native textarea keyboard behavior.

**Notes**

- Textarea is a native textarea; use native React onChange.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-textarea`

**Data attributes**

- `data-disabled`
- `data-invalid`

**CSS variables**

- `--textarea-bg`
- `--textarea-border`
- `--textarea-fg`

## Examples

### basic

Published source: [`docs/examples/textarea/basic.tsx`](../examples/textarea/basic.tsx).

```tsx
import { Textarea } from '@xui/react'

export default function TextareaBasic() {
  return (
    <div data-testid="example-textarea-basic">
      <Textarea aria-label="Desk note" rows={3} defaultValue="Watch the open." />
    </div>
  )
}
```

### states

Published source: [`docs/examples/textarea/states.tsx`](../examples/textarea/states.tsx).

```tsx
import { Field, Textarea } from '@xui/react'

export default function TextareaStates() {
  return (
    <div data-testid="example-textarea-states" style={{ display: 'grid', gap: 12, maxWidth: 340 }}>
      <Textarea aria-label="Disabled note" disabled defaultValue="Disabled" rows={2} />
      <Textarea aria-label="Read-only note" readOnly defaultValue="Read only" rows={2} />
      <Field.Root invalid hasError>
        <Field.Label>Invalid note</Field.Label>
        <Textarea defaultValue="Short" rows={2} required />
        <Field.Error>Use at least twenty characters.</Field.Error>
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
- [NumberField](../number-field.md) — Numeric input with native number semantics.
