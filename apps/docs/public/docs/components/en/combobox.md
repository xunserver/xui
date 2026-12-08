---
name: "Combobox"
slug: "combobox"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/combobox"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Filterable single-select input with separate query and value state."
parts:
  - name: "Combobox.Root"
    props: "ComboboxRootProps"
    element: "div"
  - name: "Combobox.Input"
    props: "ComboboxInputProps"
    element: "input"
  - name: "Combobox.Content"
    props: "ComboboxContentProps"
    element: "div"
  - name: "Combobox.Item"
    props: "ComboboxItemProps"
    element: "div"
examples:
  - id: "basic"
  - id: "controlled"
propDefaults: {}
a11y:
  keyboard:
    - "Arrow keys move through filtered options; Enter selects."
  notes:
    - "Combobox separates selected value, input text, and open state. Async fetching is application-owned."
theming:
  classes:
    - ".xui-combobox-content"
    - ".xui-combobox-input"
    - ".xui-combobox-item"
  dataAttributes:
    - "data-disabled"
    - "data-invalid"
  cssVariables:
    - "--combobox-bg"
    - "--combobox-border"
    - "--combobox-content-bg"
    - "--combobox-content-border"
related:
  - "field"
  - "input"
  - "input-group"
  - "textarea"
---

## Overview

Combobox filters a list as the user types. The application owns the option data and any async request.

## Usage

```tsx
import { Combobox } from '@xui/react'

<Combobox.Root>
  <Combobox.Input aria-label="Instrument" />
  <Combobox.Content><Combobox.Item value="aapl">Apple</Combobox.Item></Combobox.Content>
</Combobox.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/combobox`. Only components that own browser state need a client boundary.

## Props

### `Combobox.Root`

Props type: `ComboboxRootProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |
| `value` | Current value. | `string` | — |
| `defaultValue` | Initial value for uncontrolled usage. | `string` | — |
| `onValueChange` | Called with the next selected value. | `((value: string) => void)` | — |
| `inputValue` | Controlled query text. | `string` | — |
| `defaultInputValue` | Initial query text for uncontrolled usage. | `string` | — |
| `onInputValueChange` | Called with the next query text. | `((value: string) => void)` | — |
| `open` | Controlled open state. | `boolean` | — |
| `defaultOpen` | Initial open state for uncontrolled usage. | `boolean` | — |
| `onOpenChange` | Called with the next open state. | `((open: boolean) => void)` | — |
| `name` | Form field name submitted with the form. | `string` | — |
| `form` | ID of the form that owns this control. | `string` | — |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

### `Combobox.Input`

Props type: `ComboboxInputProps`. Renders `<input>`.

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

### `Combobox.Content`

Props type: `ComboboxContentProps`. Renders `<div>`.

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

### `Combobox.Item`

Props type: `ComboboxItemProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `value` | Current value. | `string` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Arrow keys move through filtered options; Enter selects.**: Arrow keys move through filtered options; Enter selects.

**Notes**

- Combobox separates selected value, input text, and open state. Async fetching is application-owned.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-combobox-content`
- `.xui-combobox-input`
- `.xui-combobox-item`

**Data attributes**

- `data-disabled`
- `data-invalid`

**CSS variables**

- `--combobox-bg`
- `--combobox-border`
- `--combobox-content-bg`
- `--combobox-content-border`

## Examples

### basic

Published source: [`docs/examples/combobox/basic.tsx`](../examples/combobox/basic.tsx).

```tsx
import { Combobox } from '@xui/react'

export default function ComboboxBasic() {
  return (
    <div data-testid="example-combobox-basic">
      <Combobox.Root>
        <Combobox.Input aria-label="Instrument" placeholder="Filter instruments" />
        <Combobox.Content>
          <Combobox.Item value="aapl">Apple</Combobox.Item>
          <Combobox.Item value="msft">Microsoft</Combobox.Item>
          <Combobox.Item value="nvda">NVIDIA</Combobox.Item>
        </Combobox.Content>
      </Combobox.Root>
    </div>
  )
}
```

### controlled

Published source: [`docs/examples/combobox/controlled.tsx`](../examples/combobox/controlled.tsx).

```tsx
import { useState } from 'react'
import { Combobox } from '@xui/react'

export default function ComboboxControlled() {
  const [value, setValue] = useState('')
  const [inputValue, setInputValue] = useState('')

  return (
    <div data-testid="example-combobox-controlled">
      <Combobox.Root
        value={value}
        onValueChange={setValue}
        inputValue={inputValue}
        onInputValueChange={setInputValue}
      >
        <Combobox.Input aria-label="Instrument" placeholder="Filter instruments" />
        <Combobox.Content>
          <Combobox.Item value="aapl">Apple</Combobox.Item>
          <Combobox.Item value="msft">Microsoft</Combobox.Item>
          <Combobox.Item value="nvda">NVIDIA</Combobox.Item>
        </Combobox.Content>
      </Combobox.Root>
      <p role="status">
        Query {inputValue || '(empty)'}; selected {value || '(none)'}
      </p>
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
