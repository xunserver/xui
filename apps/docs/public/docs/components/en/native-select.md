---
name: NativeSelect
slug: native-select
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/native-select"
stability: stable
since: 1.0.0-rc.0
summary: Native select element with the XUI control surface.
parts:
  - name: NativeSelect
    props: NativeSelectProps
    element: select
examples:
  - id: basic
    title: Basic usage
    description: Use native select semantics to show a fixed set of options.
  - id: states
    title: States
    description: Show disabled and invalid states.
propDefaults: {}
a11y:
  keyboard:
    - keys: Native select
      description: Use the browser select keyboard behavior.
  notes:
    - Keep native select semantics; provide a label through Field or aria-label.
theming:
  classes:
    - .xui-native-select
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --native-select-bg
    - --native-select-border
    - --native-select-fg
    - --native-select-icon
related:
  - field
  - input
  - input-group
  - textarea
whenToUse:
  - Use when native select behavior matters, such as mobile pickers, form submission, or autofill.
  - Use for short option lists that do not need a custom overlay.
  - Use when native semantics and XUI styling should meet in the middle.
notes:
  - Use Select or Combobox for custom option rendering, filtering, or complex positioning.
  - NativeSelect is still a native select; control it with value/defaultValue and onChange.
  - Do not use native select to imitate complex interactions; multiple selection is not in the current contract.
  - Associate a label through Field or aria-label.
keywords:
  - select
  - native
  - option
  - form
---

## Overview

NativeSelect keeps the platform dropdown. Use Select when you need a styled listbox.

## Usage

```tsx
import { NativeSelect } from '@xunserver/xui'

<NativeSelect aria-label="Side" defaultValue="buy">
  <option value="buy">Buy</option>
</NativeSelect>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/native-select`. Only components that own browser state need a client boundary.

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

- **Native select**: Use the browser select keyboard behavior.

**Notes**

- Keep native select semantics; provide a label through Field or aria-label.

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
- `--native-select-icon`

## Examples

### Basic usage

Use native select semantics to show a fixed set of options.

Published source: [`docs/examples/native-select/basic.tsx`](../examples/native-select/basic.tsx).

```tsx
import { NativeSelect } from '@xunserver/xui'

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

### States

Show disabled and invalid states.

Published source: [`docs/examples/native-select/states.tsx`](../examples/native-select/states.tsx).

```tsx
import { Field, NativeSelect } from '@xunserver/xui'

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
