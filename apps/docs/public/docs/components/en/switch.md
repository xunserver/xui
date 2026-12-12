---
name: Switch
slug: switch
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/switch"
stability: stable
since: 1.0.0-rc.0
summary: Persistent on/off control with switch semantics.
parts:
  - name: Switch
    props: SwitchProps
    element: button
examples:
  - id: basic
    title: Basic usage
    description: Associate a label with a switch that applies immediately.
  - id: states
    title: States
    description: Show on, off, and disabled states.
propDefaults: {}
a11y:
  keyboard:
    - keys: Space
      description: Toggle the switch.
  notes:
    - Use role=switch and aria-checked; the label should explain the effect of enabling it.
theming:
  classes:
    - .x-switch
    - .x-switch-thumb
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --switch-bg
    - --switch-thumb
related:
  - field
  - input
  - input-group
  - textarea
whenToUse:
  - Use for a persistent toggle that applies immediately, such as enabling notifications.
  - Use when switch semantics fit better than choice semantics.
  - Use for controlled or uncontrolled boolean state.
notes:
  - Switch uses role=switch and has no indeterminate state; use Checkbox mixed for partial selection.
  - Use Checkbox when the choice should apply only after the user saves.
  - Associate a label with the switch and explain the effect of turning it on.
  - Toggle feedback should be immediate; roll back and explain when an async change fails.
  - In RTL the checked thumb moves left; both LTR and RTL keep both states inside the track.
keywords:
  - switch
  - toggle
  - on off
---

## Overview

Switch turns a persistent setting on or off. Use Checkbox for form choices and Toggle for pressed actions.

## Usage

```tsx
import { Switch } from '@xunserver/xui'

<Switch aria-label="Live updates" defaultChecked />
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/switch`. Only components that own browser state need a client boundary.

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

- **Space**: Toggle the switch.

**Notes**

- Use role=switch and aria-checked; the label should explain the effect of enabling it.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-switch`
- `.x-switch-thumb`

**Data attributes**

- `data-disabled`
- `data-invalid`

**CSS variables**

- `--switch-bg`
- `--switch-thumb`

## Examples

### Basic usage

Associate a label with a switch that applies immediately.

Published source: [`docs/examples/switch/basic.tsx`](../examples/switch/basic.tsx).

```tsx
import { Switch } from '@xunserver/xui'

export default function SwitchBasic() {
  return (
    <div data-testid="example-switch-basic">
      <Switch aria-label="Live updates" defaultChecked />
    </div>
  )
}
```

### States

Show on, off, and disabled states.

Published source: [`docs/examples/switch/states.tsx`](../examples/switch/states.tsx).

```tsx
import { Switch } from '@xunserver/xui'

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
