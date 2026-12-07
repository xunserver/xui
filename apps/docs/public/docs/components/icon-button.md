---
name: "IconButton"
slug: "icon-button"
category: "actions"
package: "@xui/react"
importPath: "@xui/react/icon-button"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Square action control with a required accessible label."
parts:
  - name: "IconButton"
    props: "IconButtonProps"
    element: "button"
examples:
  - id: "basic"
  - id: "states"
propDefaults: 
  variant: "secondary"
  size: "md"
a11y:
  keyboard:
    - "Enter and Space activate the button."
  notes:
    - "The label prop supplies the accessible name for icon-only content."
theming:
  classes:
    - ".xui-icon-button"
  dataAttributes:
    - "data-disabled"
    - "data-loading"
    - "data-size"
    - "data-variant"
  cssVariables:
    - "--icon-button-bg"
    - "--icon-button-border"
    - "--icon-button-fg"
related:
  - "button"
  - "button-group"
  - "toggle"
  - "toggle-group"
---

## Overview

IconButton is a compact button for a single icon. The required `label` prop is its accessible name.

## Usage

```tsx
import { IconButton } from '@xui/react'

<IconButton label="Close panel">×</IconButton>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/icon-button`. Only components that own browser state need a client boundary.

## Props

### `IconButton`

Props type: `IconButtonProps`. Renders `<button>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `label` | `string` | no | — |
| `variant` | `uttonVaria \| } from '../ \| tton/butto \| js'; exp \| t interfa` | yes | `secondary` |
| `size` | `Omit \| ompon \| tProp \| ithou` | yes | `md` |
| `loading` | `boolean` | yes | — |
| `data-loading` | `string` | yes | — |
| `render` | `ReactElement<Record<string, unknown>>` | yes | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- Enter and Space activate the button.

**Notes**

- The label prop supplies the accessible name for icon-only content.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-icon-button`

**Data attributes**

- `data-disabled`
- `data-loading`
- `data-size`
- `data-variant`

**CSS variables**

- `--icon-button-bg`
- `--icon-button-border`
- `--icon-button-fg`

## Examples

### `basic`

Published source: [`docs/examples/icon-button/basic.tsx`](../examples/icon-button/basic.tsx).

```tsx
import { IconButton } from '@xui/react'

export default function IconButtonBasic() {
  return (
    <div data-testid="example-icon-button-basic">
      <IconButton label="Close panel">×</IconButton>
    </div>
  )
}
```

### `states`

Published source: [`docs/examples/icon-button/states.tsx`](../examples/icon-button/states.tsx).

```tsx
import { IconButton } from '@xui/react'

export default function IconButtonStates() {
  return (
    <div data-testid="example-icon-button-states" style={{ display: 'flex', gap: 8 }}>
      <IconButton label="Refresh" variant="outline">
        ↻
      </IconButton>
      <IconButton label="Saving" loading>
        ↻
      </IconButton>
      <IconButton label="Delete" variant="danger" disabled>
        ×
      </IconButton>
      <IconButton label="Close" size="sm">
        ×
      </IconButton>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Button](./button.md) — Primary action control with five variants and four sizes.
- [ButtonGroup](./button-group.md) — Joins related buttons into one horizontal or vertical control group.
- [Toggle](./toggle.md) — Two-state action button with a pressed state.
- [ToggleGroup](./toggle-group.md) — Groups toggles with single or multiple selection.
