---
name: "Switch"
slug: "switch"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/switch"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Persistent on/off control with switch semantics."
parts:
  - name: "Switch"
    props: "SwitchProps"
    element: "button"
examples:
  - id: "basic"
  - id: "states"
propDefaults: {}
a11y:
  keyboard:
    - "Space toggles the switch."
  notes:
    - "Switch uses role=switch; it has no indeterminate state."
theming:
  classes:
    - ".xui-switch"
    - ".xui-switch-thumb"
  dataAttributes:
    - "data-disabled"
    - "data-invalid"
  cssVariables:
    - "--switch-bg"
    - "--switch-thumb"
related:
  - "field"
  - "input"
  - "input-group"
  - "textarea"
---

## Overview

Switch turns a persistent setting on or off. Use Checkbox for form choices and Toggle for pressed actions.

## Usage

```tsx
import { Switch } from '@xui/react'

<Switch aria-label="Live updates" defaultChecked />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/switch`. Only components that own browser state need a client boundary.

## Props

### `Switch`

Props type: `SwitchProps`. Renders `<button>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `checked` | Controlled checked state. | `boolean` | — |
| `defaultChecked` | Initial checked state for uncontrolled usage. | `boolean` | — |
| `onCheckedChange` | Called with the next checked state. | `((checked: boolean) => void)` | — |
| `required` | Marks the field as required and propagates the native attribute. | `boolean` | — |
| `name` | Form field name submitted with the form. | `string` | — |
| `form` | ID of the form that owns this control. | `string` | — |
| `value` | Current value. | `string` | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Space toggles the switch.**: Space toggles the switch.

**Notes**

- Switch uses role=switch; it has no indeterminate state.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-switch`
- `.xui-switch-thumb`

**Data attributes**

- `data-disabled`
- `data-invalid`

**CSS variables**

- `--switch-bg`
- `--switch-thumb`

## Examples

### basic

Published source: [`docs/examples/switch/basic.tsx`](../examples/switch/basic.tsx).

```tsx
import { Switch } from '@xui/react'

export default function SwitchBasic() {
  return (
    <div data-testid="example-switch-basic">
      <Switch aria-label="Live updates" defaultChecked />
    </div>
  )
}
```

### states

Published source: [`docs/examples/switch/states.tsx`](../examples/switch/states.tsx).

```tsx
import { Switch } from '@xui/react'

export default function SwitchStates() {
  return (
    <div data-testid="example-switch-states" style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      <Switch aria-label="Off" />
      <Switch aria-label="On" defaultChecked />
      <Switch aria-label="Disabled on" defaultChecked disabled />
      <Switch aria-label="Disabled off" disabled />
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
