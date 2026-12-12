---
name: Field
slug: field
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/field"
stability: stable
since: 1.0.0-rc.0
summary: Composes a label, control, description, and error with shared ids and ARIA.
parts:
  - name: Field.Root
    props: FieldRootProps
    element: div
  - name: Field.Label
    props: FieldLabelProps
    element: label
  - name: Field.Description
    props: FieldDescriptionProps
    element: div
  - name: Field.Error
    props: FieldErrorProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Compose a label, input, and description with automatic id and ARIA wiring.
  - id: validation
    title: Validation and errors
    description: Use invalid and Field.Error, and submit a noValidate form.
propDefaults: {}
a11y:
  keyboard:
    - keys: Tab
      description: Focus moves to the control associated with the Field.
  notes:
    - Field connects ids, aria-describedby, aria-invalid, and required; error text must be announced.
theming:
  classes:
    - .x-field
    - .x-field-description
    - .x-field-error
    - .x-field-label
  dataAttributes:
    - data-disabled
    - data-group
    - data-invalid
    - data-required
  cssVariables: []
related:
  - input
  - input-group
  - textarea
  - number-field
whenToUse:
  - Use to combine a label, control, description, and error into one accessible field.
  - Use when Field should generate and connect ids, aria-describedby, aria-invalid, and required.
  - Use in Server Components when composing form controls and passing hasDescription/hasError explicitly.
notes:
  - Field does not own the value or validation state; the control owns the value and invalid is the app result.
  - invalid controls the error state, hasError tells the client composition that a Field.Error child exists, and Field.Error renders only when invalid is true.
  - Field.Root required propagates native required and renders a visible required marker after the label; the marker follows the label's own Field context and does not leak into nested or wrapped optional fields. Set noValidate on the form when onSubmit should run XUI validation.
  - In Server Components the client cannot inspect server-rendered children, so pass hasDescription and hasError explicitly.
  - Use InputGroup for prefixes or attached actions instead of hand-wiring ids and ARIA around Field.
keywords:
  - field
  - label
  - validation
  - aria
---

## Overview

Field is the form layout primitive. It connects label, control, description, and error text without owning the value.

Field owns ids and ARIA wiring: `Field.Label` gets `htmlFor`, the control gets the generated id, and `Field.Description` / `Field.Error` are added to `aria-describedby` when present. It does not own the value or validation result; you pass `invalid` and render `Field.Error` when your validation fails.

`invalid` is the state you own. `hasError` tells the client composition that a `Field.Error` child exists so it can include the error id in `aria-describedby`. `Field.Error` itself renders only when `invalid` is true; outside that condition it returns `null`. Direct children are detected automatically in a Client Component. When a Server Component composes children, pass `hasDescription` and `hasError` explicitly because the client cannot inspect server-rendered children.

`Field.Root required` propagates the native `required` attribute to the control. That is desirable for native validation, but if your form uses XUI `invalid` plus `Field.Error` and you want `onSubmit` to run, set `noValidate` on the `<form>`. Otherwise the browser blocks submission before React sees it.

## Usage

```tsx
import { Field, Input } from '@xunserver/xui'

<Field.Root>
  <Field.Label>Email</Field.Label>
  <Input type="email" />
  <Field.Description>We never share your address.</Field.Description>
</Field.Root>
```

State-driven validation with a controlled value, native `onChange`, `onSubmit`, `invalid`, `Field.Error`, and `hasError`:

```tsx
<form noValidate onSubmit={handleSubmit}>
  <Field.Root invalid={invalid} hasError>
    <Field.Label>Email</Field.Label>
    <Input
      type="email"
      name="email"
      value={email}
      onChange={(event) => setEmail(event.target.value)}
      required
    />
    <Field.Error>Enter a valid email address.</Field.Error>
  </Field.Root>
</form>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/field`. Only components that own browser state need a client boundary.

## Props

### `Field.Root`

Props type: `FieldRootProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `invalid` | Marks the control as invalid for styling and assistive technology. | `boolean` | — |
| `required` | Marks the field as required and propagates the native attribute. | `boolean` | — |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |
| `group` | Groups related items for selection and styling. | `boolean` | — |
| `controlId` | ID of the control labelled by this field part. | `string` | — |
| `hasDescription` | Tells the client composition that a description child exists. | `boolean` | — |
| `hasError` | Tells the client composition that an error child exists. | `boolean` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `Field.Label`

Props type: `FieldLabelProps`. Renders `<label>`.

No component-specific props. It accepts the native props listed below.

#### Native `<label>` props

| Prop | Notes |
| --- | --- |
| `htmlFor` | Associated control id. |
| `className` | Additional class names. |
| `children` | Element children. |

### `Field.Description`

Props type: `FieldDescriptionProps`. Renders `<div>`.

No component-specific props. It accepts the native props listed below.

#### Native `<div>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `role` | ARIA role. |
| `onClick` | Click handler. |
| `children` | Element children. |

### `Field.Error`

Props type: `FieldErrorProps`. Renders `<div>`.

No component-specific props. It accepts the native props listed below.

#### Native `<div>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `role` | ARIA role. |
| `onClick` | Click handler. |
| `children` | Element children. |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Tab**: Focus moves to the control associated with the Field.

**Notes**

- Field connects ids, aria-describedby, aria-invalid, and required; error text must be announced.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-field`
- `.x-field-description`
- `.x-field-error`
- `.x-field-label`

**Data attributes**

- `data-disabled`
- `data-group`
- `data-invalid`
- `data-required`

**CSS variables**

_None._

## Examples

### Basic usage

Compose a label, input, and description with automatic id and ARIA wiring.

Published source: [`docs/examples/field/basic.tsx`](../examples/field/basic.tsx).

```tsx
import { Field, Input } from '@xunserver/xui'

export default function FieldBasic() {
  return (
    <div data-testid="example-field-basic">
      <Field.Root invalid required>
        <Field.Label>Email</Field.Label>
        <Input type="email" defaultValue="not-an-email" />
        <Field.Description>We never share your address.</Field.Description>
        <Field.Error>Enter a valid email address.</Field.Error>
      </Field.Root>
    </div>
  )
}
```

### Validation and errors

Use invalid and Field.Error, and submit a noValidate form.

Published source: [`docs/examples/field/validation.tsx`](../examples/field/validation.tsx).

```tsx
import { useState, type FormEvent } from 'react'
import { Button, Field, Input } from '@xunserver/xui'

export default function FieldValidation() {
  const [email, setEmail] = useState('not-an-email')
  const [invalid, setInvalid] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const valid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
    setInvalid(!valid)
    setSubmitted(valid)
  }

  return (
    <div data-testid="example-field-validation">
      <form noValidate onSubmit={handleSubmit} style={{ display: 'grid', gap: 'var(--x-space-3)', justifyItems: 'start' }}>
        <Field.Root invalid={invalid} hasError>
          <Field.Label>Email</Field.Label>
          <Input
            type="email"
            name="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <Field.Description>Used for confirmations.</Field.Description>
          <Field.Error>Enter a valid email address.</Field.Error>
        </Field.Root>
        <Button type="submit" variant="primary">Save</Button>
        {submitted ? <p role="status">Saved.</p> : null}
      </form>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Input](../input.md) — Native text input with the XUI control surface.
- [InputGroup](../input-group.md) — Adds prefixes, suffixes, addons, and actions around an input.
- [NumberField](../number-field.md) — Numeric input with native number semantics.
- [Textarea](../textarea.md) — Native multi-line text control.
