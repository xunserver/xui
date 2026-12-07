---
name: "Button"
slug: "button"
category: "actions"
package: "@xui/react"
importPath: "@xui/react/button"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Primary action control with five variants and four sizes."
parts:
  - name: "Button"
    props: "ButtonProps"
    element: "button"
examples:
  - id: "basic"
  - id: "variants"
  - id: "states"
propDefaults: 
  variant: "secondary"
  size: "md"
a11y:
  keyboard:
    - "Enter and Space activate the button."
  notes:
    - "Loading sets aria-busy and blocks activation."
theming:
  classes:
    - ".xui-button"
  dataAttributes:
    - "data-disabled"
    - "data-loading"
    - "data-size"
    - "data-variant"
  cssVariables:
    - "--button-bg"
    - "--button-border"
    - "--button-fg"
related:
  - "icon-button"
  - "button-group"
  - "toggle"
  - "toggle-group"
---

## Overview

Button is the standard action control. It renders a native button unless you compose a different element with `render`.

## Usage

```tsx
import { Button } from '@xui/react'

<Button variant="primary">Save changes</Button>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/button`. Only components that own browser state need a client boundary.

## Props

### `Button`

Props type: `ButtonProps`. Renders `<button>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `variant` | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger'` | yes | `secondary` |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | yes | `md` |
| `loading` | `boolean` | yes | — |
| `data-loading` | `string` | yes | — |
| `render` | `ReactElement<Record<string, unknown>>` | yes | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- Enter and Space activate the button.

**Notes**

- Loading sets aria-busy and blocks activation.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-button`

**Data attributes**

- `data-disabled`
- `data-loading`
- `data-size`
- `data-variant`

**CSS variables**

- `--button-bg`
- `--button-border`
- `--button-fg`

## Examples

### `basic`

Published source: [`docs/examples/button/basic.tsx`](../examples/button/basic.tsx).

```tsx
import { Button } from '@xui/react'

export default function ButtonBasic() {
  return (
    <div data-testid="example-button-basic">
      <Button>Save changes</Button>
    </div>
  )
}
```

### `states`

Published source: [`docs/examples/button/states.tsx`](../examples/button/states.tsx).

```tsx
import { Button } from '@xui/react'

export default function ButtonStates() {
  return (
    <div data-testid="example-button-states" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <Button loading>Saving</Button>
      <Button disabled>Disabled</Button>
      <Button variant="outline" loading>
        Loading outline
      </Button>
      <Button variant="danger" disabled>
        Disabled danger
      </Button>
    </div>
  )
}
```

### `variants`

Published source: [`docs/examples/button/variants.tsx`](../examples/button/variants.tsx).

```tsx
import { Button } from '@xui/react'

export default function ButtonVariants() {
  return (
    <div data-testid="example-button-variants" style={{ display: 'grid', gap: 12 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Danger</Button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
        <Button size="xs">Extra small</Button>
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
      </div>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [ButtonGroup](./button-group.md) — Joins related buttons into one horizontal or vertical control group.
- [IconButton](./icon-button.md) — Square action control with a required accessible label.
- [Toggle](./toggle.md) — Two-state action button with a pressed state.
- [ToggleGroup](./toggle-group.md) — Groups toggles with single or multiple selection.
