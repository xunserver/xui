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
propDefaults: {}
a11y:
  keyboard:
    - "Tab reaches the labelled control."
  notes:
    - "Field owns ids, aria-describedby, aria-invalid, and required wiring. It does not own value or validation state."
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

## Usage

```tsx
import { Field, Input } from '@xui/react'

<Field.Root>
  <Field.Label>Email</Field.Label>
  <Input type="email" />
</Field.Root>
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
