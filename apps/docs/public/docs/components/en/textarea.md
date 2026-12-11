---
name: Textarea
slug: textarea
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/textarea"
stability: stable
since: 1.0.0-rc.0
summary: Native multi-line text control.
parts:
  - name: Textarea
    props: TextareaProps
    element: textarea
examples:
  - id: basic
    title: Basic usage
    description: Enter multiple lines with a native textarea.
  - id: states
    title: States
    description: Show disabled and read-only states.
propDefaults: {}
a11y:
  keyboard:
    - keys: Native text input
      description: Use the browser multi-line text editing behavior.
  notes:
    - Provide a label through Field or aria-label; associate error text with the control.
theming:
  classes:
    - .xui-textarea
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --textarea-bg
    - --textarea-border
    - --textarea-fg
related:
  - field
  - input
  - input-group
  - number-field
whenToUse:
  - Use for multi-line text such as notes, descriptions, or messages.
  - Use when native textarea wrapping, selection, and form behavior are required.
  - Use with Field to provide a label, description, and error.
notes:
  - Use Input for single-line text, Select for fixed options, and NumberField for numbers.
  - Textarea is native; control it with value/defaultValue and native onChange.
  - When limiting length, show a remaining count instead of relying only on maxLength.
  - If users can resize it, make sure the layout does not break adjacent content.
keywords:
  - textarea
  - multiline
  - text
---

## Overview

Textarea is a native multi-line input with the XUI control surface.

## Usage

```tsx
import { Textarea } from '@xunserver/xui'

<Textarea aria-label="Notes" rows={3} />
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/textarea`. Only components that own browser state need a client boundary.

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

- **Native text input**: Use the browser multi-line text editing behavior.

**Notes**

- Provide a label through Field or aria-label; associate error text with the control.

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

### Basic usage

Enter multiple lines with a native textarea.

Published source: [`docs/examples/textarea/basic.tsx`](../examples/textarea/basic.tsx).

```tsx
import { Textarea } from '@xunserver/xui'

export default function TextareaBasic() {
  return (
    <div data-testid="example-textarea-basic">
      <Textarea aria-label="Desk note" rows={3} defaultValue="Watch the open." />
    </div>
  )
}
```

### States

Show disabled and read-only states.

Published source: [`docs/examples/textarea/states.tsx`](../examples/textarea/states.tsx).

```tsx
import { Field, Textarea } from '@xunserver/xui'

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
