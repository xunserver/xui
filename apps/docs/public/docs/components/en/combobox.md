---
name: Combobox
slug: combobox
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/combobox"
stability: stable
since: 1.0.0-rc.0
summary: Filterable single-select input with separate query and value state.
parts:
  - name: Combobox.Root
    props: ComboboxRootProps
    element: div
  - name: Combobox.Input
    props: ComboboxInputProps
    element: input
  - name: Combobox.Content
    props: ComboboxContentProps
    element: div
  - name: Combobox.Item
    props: ComboboxItemProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Type to filter options, then select one value.
  - id: long-list
    title: Long list
    description: Twenty-four options scroll inside the constrained popover; the last long label wraps and stays selectable.
  - id: controlled
    title: Controlled usage
    description: Control query text and selected value separately, and mirror the state outside.
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      description: Move through filtered options.
    - keys: Enter
      description: Select the active option.
    - keys: Escape
      description: Close the list and return focus to the input.
  notes:
    - The input uses combobox semantics and points to the active option with aria-activedescendant.
theming:
  classes:
    - .x-combobox-content
    - .x-combobox-input
    - .x-combobox-item
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --combobox-bg
    - --combobox-border
    - --combobox-icon
    - --combobox-content-bg
    - --combobox-content-border
related:
  - field
  - input
  - input-group
  - textarea
whenToUse:
  - Use when there are many options and users should type to filter before selecting one.
  - Use when query text and the committed value must stay separate.
  - Use when option rendering, empty results, or open state must be customized or controlled.
notes:
  - Use Select for short fixed lists and NativeSelect for native or mobile-first flows.
  - Combobox is single-select; multiple selection is not part of the current public contract.
  - The application owns async fetching; the component does not request or cache results.
  - inputValue is query text and value is the selection; do not conflate them.
keywords:
  - combobox
  - autocomplete
  - filter
  - typeahead
---

## Overview

Combobox filters a list as the user types. The application owns the option data and any async request.

## Usage

```tsx
import { Combobox } from '@xunserver/xui'

<Combobox.Root>
  <Combobox.Input aria-label="Instrument" />
  <Combobox.Content><Combobox.Item value="aapl">Apple</Combobox.Item></Combobox.Content>
</Combobox.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/combobox`. Only components that own browser state need a client boundary.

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

- **Arrow keys**: Move through filtered options.
- **Enter**: Select the active option.
- **Escape**: Close the list and return focus to the input.

**Notes**

- The input uses combobox semantics and points to the active option with aria-activedescendant.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-combobox-content`
- `.x-combobox-input`
- `.x-combobox-item`

**Data attributes**

- `data-disabled`
- `data-invalid`

**CSS variables**

- `--combobox-bg`
- `--combobox-border`
- `--combobox-content-bg`
- `--combobox-content-border`
- `--combobox-icon`

## Examples

### Basic usage

Type to filter options, then select one value.

Published source: [`docs/examples/combobox/basic.tsx`](../examples/combobox/basic.tsx).

```tsx
import { Combobox } from '@xunserver/xui'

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

### Long list

Twenty-four options scroll inside the constrained popover; the last long label wraps and stays selectable.

Published source: [`docs/examples/combobox/long-list.tsx`](../examples/combobox/long-list.tsx).

```tsx
import { Combobox } from '@xunserver/xui'

const instruments = Array.from({ length: 24 }, (_, index) => ({
  value: `instrument-${index + 1}`,
  label:
    index === 23
      ? 'A very long instrument name used to verify narrow viewport scrolling and wrapping'
      : `Instrument ${index + 1}`,
}))

export default function ComboboxLongList() {
  return (
    <div data-testid="example-combobox-long-list" style={{ maxWidth: 320 }}>
      <Combobox.Root>
        <Combobox.Input aria-label="Long list instrument" placeholder="Filter 24 instruments" />
        <Combobox.Content>
          {instruments.map((instrument) => (
            <Combobox.Item key={instrument.value} value={instrument.value}>
              {instrument.label}
            </Combobox.Item>
          ))}
        </Combobox.Content>
      </Combobox.Root>
    </div>
  )
}
```

### Controlled usage

Control query text and selected value separately, and mirror the state outside.

Published source: [`docs/examples/combobox/controlled.tsx`](../examples/combobox/controlled.tsx).

```tsx
import { useState } from 'react'
import { Combobox } from '@xunserver/xui'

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
