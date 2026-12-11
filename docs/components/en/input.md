---
name: Input
slug: input
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/input"
stability: stable
since: 1.0.0-rc.0
summary: Native text input with the XUI control surface.
parts:
  - name: Input
    props: InputProps
    element: input
examples:
  - id: basic
    title: Basic usage
    description: Compose with Field and use the native value and onChange API.
  - id: states
    title: Disabled and read-only
    description: Disabled and read-only states; read-only values remain focusable and copyable.
propDefaults: {}
a11y:
  keyboard:
    - keys: Native text input
      description: Use the browser text input, selection, and editing keyboard behavior.
  notes:
    - An invalid state must include a visible error message associated through Field.
theming:
  classes:
    - .xui-input
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --input-bg
    - --input-border
    - --input-fg
    - --input-group-bg
    - --input-group-border
related:
  - field
  - input-group
  - textarea
  - number-field
whenToUse:
  - Use for single-line text, search, email, password, and other native input cases.
  - Use with Field to provide a label, description, and error message.
  - Use InputGroup when you need prefixes, suffixes, or attached actions instead of hand-written wrappers.
notes:
  - Input is a native input; control it with value or defaultValue and native onChange.
  - Use Textarea for multiple lines, Select or NativeSelect for fixed options, and NumberField for numeric constraints.
  - Express validation with invalid and a visible error message; do not rely on a red border alone.
  - Use readOnly for values that must stay readable and copyable; disabled removes the control from the focus order.
keywords:
  - input
  - text
  - email
  - password
  - search
---

## Overview

Input is a native `<input>` with XUI styling. Labels and descriptions belong to Field. It forwards the native input API unchanged, including `value`, `defaultValue`, `onChange`, `onBlur`, `onFocus`, `name`, `placeholder`, `type`, `disabled`, `readOnly`, `required`, `autoComplete`, `inputMode`, `pattern`, `min`, `max`, `step`, and `form`.

Use `type` for native validation and keyboard behavior (`email`, `password`, `search`, `number`, …). Use `Field.Root invalid` to set `aria-invalid` and connect `Field.Error`; use `disabled` or `readOnly` directly on Input. Input does not own the value.

## Usage

```tsx
import { Field, Input } from '@xunserver/xui'

<Field.Root>
  <Field.Label>Email</Field.Label>
  <Input type="email" name="email" placeholder="desk@example.com" />
</Field.Root>

<Input aria-label="Disabled" disabled />
<Input aria-label="Read only" readOnly defaultValue="Locked" />
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/input`. Only components that own browser state need a client boundary.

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
