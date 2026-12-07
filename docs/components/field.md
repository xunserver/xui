---
name: "Field"
slug: "field"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/field"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Composes a label, control, description, and error with shared ids and ARIA."
parts:
  - name: "Field.Root"
    props: "FieldRootProps"
    element: "div"
  - name: "Field.Label"
    props: "FieldLabelProps"
    element: "label"
  - name: "Field.Description"
    props: "FieldDescriptionProps"
    element: "div"
  - name: "Field.Error"
    props: "FieldErrorProps"
    element: "div"
examples:
  - id: "basic"
  - id: "validation"
propDefaults: {}
a11y:
  keyboard:
    - "Tab reaches the labelled control."
  notes:
    - "Field owns ids, aria-describedby, aria-invalid, and required wiring. It does not own value or validation state."
    - "invalid controls the error state; hasError tells Field that a Field.Error child exists; Field.Error renders only when invalid is true."
    - "Field.Root required propagates the native required attribute. Use form noValidate when you want onSubmit to run with XUI validation."
    - "In a Server Component, pass hasDescription and hasError explicitly because the client cannot detect server-rendered children."
theming:
  classes:
    - ".xui-field"
    - ".xui-field-description"
    - ".xui-field-error"
    - ".xui-field-label"
  dataAttributes:
    - "data-disabled"
    - "data-group"
    - "data-invalid"
    - "data-required"
  cssVariables: []
related:
  - "input"
  - "input-group"
  - "textarea"
  - "number-field"
---

## Overview

Field is the form layout primitive. It connects label, control, description, and error text without owning the value.

Field owns ids and ARIA wiring: `Field.Label` gets `htmlFor`, the control gets the generated id, and `Field.Description` / `Field.Error` are added to `aria-describedby` when present. It does not own the value or validation result; you pass `invalid` and render `Field.Error` when your validation fails.

`invalid` is the state you own. `hasError` tells the client composition that a `Field.Error` child exists so it can include the error id in `aria-describedby`. `Field.Error` itself renders only when `invalid` is true; outside that condition it returns `null`. Direct children are detected automatically in a Client Component. When a Server Component composes children, pass `hasDescription` and `hasError` explicitly because the client cannot inspect server-rendered children.

`Field.Root required` propagates the native `required` attribute to the control. That is desirable for native validation, but if your form uses XUI `invalid` plus `Field.Error` and you want `onSubmit` to run, set `noValidate` on the `<form>`. Otherwise the browser blocks submission before React sees it.

## Usage

```tsx
import { Field, Input } from '@xui/react'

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

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/field`. Only components that own browser state need a client boundary.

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
