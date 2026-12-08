---
name: "NativeSelect"
slug: "native-select"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/native-select"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Native select element with the XUI control surface."
parts:
  - name: "NativeSelect"
    props: "NativeSelectProps"
    element: "select"
examples:
  - id: "basic"
  - id: "states"
propDefaults: {}
a11y:
  keyboard:
    - "Uses native select keyboard behavior."
  notes:
    - "NativeSelect is the native select; use it when platform behavior matters."
theming:
  classes:
    - ".xui-native-select"
  dataAttributes:
    - "data-disabled"
    - "data-invalid"
  cssVariables:
    - "--native-select-bg"
    - "--native-select-border"
    - "--native-select-fg"
related:
  - "field"
  - "input"
  - "input-group"
  - "textarea"
---

## Overview

NativeSelect keeps the platform dropdown. Use Select when you need a styled listbox.

## Usage

```tsx
import { NativeSelect } from '@xui/react'

<NativeSelect aria-label="Side" defaultValue="buy">
  <option value="buy">Buy</option>
</NativeSelect>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/native-select`. Only components that own browser state need a client boundary.

## Props

### `NativeSelect`

Props type: `NativeSelectProps`. Renders `<select>`.

No component-specific props. It accepts the native props listed below.

#### Native `<select>` props

| Prop | Notes |
| --- | --- |
| `value` | Current value. Pair with `onChange` (or the component controlled prop). |
| `defaultValue` | Initial value for uncontrolled usage. |
| `onChange` | Native change handler. |
| `name` | Form field name. |
| `disabled` | Disables the control. |
| `required` | Native required flag; participates in browser form validation. |
| `size` | Native select size. |
| `form` | Associated form id. |
| `children` | Element children. |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Uses native select keyboard behavior.**: Uses native select keyboard behavior.

**Notes**

- NativeSelect is the native select; use it when platform behavior matters.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-native-select`

**Data attributes**

- `data-disabled`
- `data-invalid`

**CSS variables**

- `--native-select-bg`
- `--native-select-border`
- `--native-select-fg`

## Examples

### basic

Published source: [`docs/examples/native-select/basic.tsx`](../examples/native-select/basic.tsx).

```tsx
import { NativeSelect } from '@xui/react'

export default function NativeSelectBasic() {
  return (
    <div data-testid="example-native-select-basic">
      <NativeSelect aria-label="Side" defaultValue="buy">
        <option value="buy">Buy</option>
        <option value="sell">Sell</option>
      </NativeSelect>
    </div>
  )
}
```

### states

Published source: [`docs/examples/native-select/states.tsx`](../examples/native-select/states.tsx).

```tsx
import { Field, NativeSelect } from '@xui/react'

export default function NativeSelectStates() {
  return (
    <div data-testid="example-native-select-states" style={{ display: 'grid', gap: 12, maxWidth: 320 }}>
      <NativeSelect aria-label="Disabled side" defaultValue="buy" disabled>
        <option value="buy">Buy</option>
        <option value="sell">Sell</option>
      </NativeSelect>
      <Field.Root invalid hasError>
        <Field.Label>Venue</Field.Label>
        <NativeSelect defaultValue="" required aria-invalid>
          <option value="" disabled>
            Choose a venue
          </option>
          <option value="nasdaq">NASDAQ</option>
          <option value="nyse">NYSE</option>
        </NativeSelect>
        <Field.Error>Choose a venue.</Field.Error>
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
