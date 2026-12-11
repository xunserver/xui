---
name: Checkbox
slug: checkbox
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/checkbox"
stability: stable
since: 1.0.0-rc.0
summary: Tri-state checkbox with boolean and indeterminate values.
parts:
  - name: Checkbox
    props: CheckboxProps
    element: button
examples:
  - id: basic
    title: Basic usage
    description: Associate a label with a togglable checkbox.
  - id: states
    title: States
    description: Show checked, unchecked, indeterminate, and disabled states.
propDefaults: {}
a11y:
  keyboard:
    - keys: Space
      description: Toggle the checked state.
  notes:
    - Use native checkbox semantics and aria-checked; expose the indeterminate state as mixed.
theming:
  classes:
    - .xui-checkbox
    - .xui-checkbox-indicator
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --checkbox-bg
    - --checkbox-border
    - --checkbox-indicator
related:
  - field
  - input
  - input-group
  - textarea
whenToUse:
  - Use when users independently select multiple items from a set.
  - Use when the interaction is a persistent choice rather than an immediate switch.
  - Use indeterminate when only some child items are selected.
notes:
  - Use Switch for immediate persistent toggles and RadioGroup for mutually exclusive choices.
  - Checkbox uses aria-checked; the indeterminate state is mixed, not a custom icon.
  - The label must be associated with the control and clicking it should toggle the value.
  - Do not use Checkbox for navigation or submission; it only expresses selection.
keywords:
  - checkbox
  - indeterminate
  - selection
---

## Overview

Checkbox is a tri-state control: checked, unchecked, or indeterminate. It is not a Switch or a Toggle.

## Usage

```tsx
import { Checkbox } from '@xunserver/xui'

<Checkbox aria-label="Hedge position" defaultChecked />
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/checkbox`. Only components that own browser state need a client boundary.

## Props

### `Checkbox`

Props type: `CheckboxProps`. Renders `<button>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `checked` | Controlled checked state. | `boolean \| 'indeterminate'` | — |
| `defaultChecked` | Initial checked state for uncontrolled usage. | `boolean \| 'indeterminate'` | — |
| `onCheckedChange` | Called with the next checked state. | `((checked: CheckboxState) => void)` | — |
| `required` | Marks the field as required and propagates the native attribute. | `boolean` | — |
| `name` | Form field name submitted with the form. | `string` | — |
| `form` | ID of the form that owns this control. | `string` | — |
| `value` | Current value. | `string` | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Space**: Toggle the checked state.

**Notes**

- Use native checkbox semantics and aria-checked; expose the indeterminate state as mixed.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-checkbox`
- `.xui-checkbox-indicator`

**Data attributes**

- `data-disabled`
- `data-invalid`

**CSS variables**

- `--checkbox-bg`
- `--checkbox-border`
- `--checkbox-indicator`

## Examples

### Basic usage

Associate a label with a togglable checkbox.

Published source: [`docs/examples/checkbox/basic.tsx`](../examples/checkbox/basic.tsx).

```tsx
import { Checkbox } from '@xunserver/xui'

export default function CheckboxBasic() {
  return (
    <div data-testid="example-checkbox-basic">
      <Checkbox aria-label="Hedge position" defaultChecked="indeterminate" />
    </div>
  )
}
```

### States

Show checked, unchecked, indeterminate, and disabled states.

Published source: [`docs/examples/checkbox/states.tsx`](../examples/checkbox/states.tsx).

```tsx
import { Checkbox } from '@xunserver/xui'

export default function CheckboxStates() {
  return (
    <div data-testid="example-checkbox-states" style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      <Checkbox aria-label="Unchecked" />
      <Checkbox aria-label="Checked" defaultChecked />
      <Checkbox aria-label="Indeterminate" defaultChecked="indeterminate" />
      <Checkbox aria-label="Disabled checked" defaultChecked disabled />
      <Checkbox aria-label="Disabled unchecked" disabled />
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
