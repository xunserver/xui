---
name: Toggle
slug: toggle
category: actions
package: "@xunserver/xui"
importPath: "@xunserver/xui/toggle"
stability: stable
since: 1.0.0-rc.0
summary: Two-state action button with a pressed state.
parts:
  - name: Toggle
    props: ToggleProps
    element: button
examples:
  - id: basic
    title: Basic usage
    description: Use button styling to express a persistent pressed state.
  - id: states
    title: States
    description: Show pressed, unpressed, and disabled states.
propDefaults:
  variant: secondary
  size: md
a11y:
  keyboard:
    - keys: Enter / Space
      description: Toggle the pressed state.
  notes:
    - Expose state with aria-pressed and distinguish pressed visually.
theming:
  classes:
    - .xui-toggle
  dataAttributes:
    - data-size
    - data-variant
  cssVariables:
    - --toggle-bg
    - --toggle-border
    - --toggle-fg
related:
  - button
  - icon-button
  - button-group
  - toggle-group
whenToUse:
  - Use for a persistent pressed state such as bold, pinned, or favorite.
  - Use when the control looks like a button but the semantics are a toggle.
  - Use when it should share Button variants and sizes and expose pressed state.
notes:
  - Toggle uses aria-pressed, not checkbox semantics; use Checkbox for form values.
  - Use Button for one-shot actions; do not disguise them as Toggle.
  - The pressed state needs visual feedback, not just screen-reader semantics.
  - Use ToggleGroup for several related toggles instead of scattered Toggle controls.
keywords:
  - toggle
  - pressed
  - stateful button
---

## Overview

Toggle is a button that stays pressed. Use it for formatting or view modes; use Switch for a persistent setting.

## Usage

```tsx
import { Toggle } from '@xunserver/xui'

<Toggle defaultPressed>Bold</Toggle>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/toggle`. Only components that own browser state need a client boundary.

## Props

### `Toggle`

Props type: `ToggleProps`. Renders `<button>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `pressed` | Controlled pressed state. | `boolean` | — |
| `defaultPressed` | Initial pressed state for uncontrolled usage. | `boolean` | — |
| `onPressedChange` | Called with the next pressed state. | `((pressed: boolean) => void)` | — |
| `variant` | Visual variant. | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger'` | `secondary` |
| `size` | Control size. | `'xs' \| 'sm' \| 'md' \| 'lg'` | `md` |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Enter / Space**: Toggle the pressed state.

**Notes**

- Expose state with aria-pressed and distinguish pressed visually.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-toggle`

**Data attributes**

- `data-size`
- `data-variant`

**CSS variables**

- `--toggle-bg`
- `--toggle-border`
- `--toggle-fg`

## Examples

### Basic usage

Use button styling to express a persistent pressed state.

Published source: [`docs/examples/toggle/basic.tsx`](../examples/toggle/basic.tsx).

```tsx
import { Toggle } from '@xunserver/xui'

export default function ToggleBasic() {
  return (
    <div data-testid="example-toggle-basic">
      <Toggle defaultPressed>Bold</Toggle>
    </div>
  )
}
```

### States

Show pressed, unpressed, and disabled states.

Published source: [`docs/examples/toggle/states.tsx`](../examples/toggle/states.tsx).

```tsx
import { Toggle } from '@xunserver/xui'

export default function ToggleStates() {
  return (
    <div data-testid="example-toggle-states" style={{ display: 'flex', gap: 8 }}>
      <Toggle defaultPressed>Bold</Toggle>
      <Toggle>Italic</Toggle>
      <Toggle variant="outline" defaultPressed>
        Outline on
      </Toggle>
      <Toggle disabled>Disabled</Toggle>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Button](../button.md) — Primary action control with five variants and four sizes.
- [ButtonGroup](../button-group.md) — Joins related buttons into one horizontal or vertical control group.
- [IconButton](../icon-button.md) — Square action control with a required accessible label.
- [ToggleGroup](../toggle-group.md) — Groups toggles with single or multiple selection.
