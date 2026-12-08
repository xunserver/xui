---
name: IconButton
slug: icon-button
category: actions
package: "@xui/react"
importPath: "@xui/react/icon-button"
stability: stable
since: 1.0.0-rc.0
summary: Square action control with a required accessible label.
parts:
  - name: IconButton
    props: IconButtonProps
    element: button
examples:
  - id: basic
    title: Basic usage
    description: An icon-only control with a required accessible label.
  - id: states
    title: Disabled and loading
    description: Disabled and loading states keep the square target stable.
propDefaults:
  variant: secondary
  size: md
a11y:
  keyboard:
    - keys: Enter / Space
      description: Activate the icon button.
  notes:
    - The label prop supplies the accessible name; the icon must not be the only source of meaning.
theming:
  classes:
    - .xui-icon-button
  dataAttributes:
    - data-disabled
    - data-loading
    - data-size
    - data-variant
  cssVariables:
    - --icon-button-bg
    - --icon-button-border
    - --icon-button-fg
related:
  - button
  - button-group
  - toggle
  - toggle-group
whenToUse:
  - Use when space is tight and a conventional icon clearly conveys the action, such as close, more, or previous.
  - Use in toolbars or table rows that need a square hit target.
  - Use when an icon-only control should share the Button variant and size vocabulary.
notes:
  - Always provide an accessible name through label or aria-label; an unnamed icon button is unusable to screen readers.
  - Pair unfamiliar icons with a Tooltip instead of relying on the glyph alone.
  - Use Button when text and icon appear together, and Toggle or ToggleGroup when the action keeps a pressed state.
  - Do not treat IconButton as decoration; it is always focusable and activatable.
keywords:
  - 图标按钮
  - 图标
  - 关闭
  - 更多
  - icon
  - square
  - toolbar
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

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `label` | Visible label text. | `string` | — |
| `variant` | Visual variant. | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger'` | `secondary` |
| `size` | Control size. | `'xs' \| 'sm' \| 'md' \| 'lg'` | `md` |
| `loading` | Shows a loading state and blocks activation where applicable. | `boolean` | — |
| `data-loading` | Marks the element as loading for styling and state queries. | `string` | — |
| `render` | Element used to render the component instead of its default element. | `ReactElement<Record<string, unknown>>` | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Enter / Space**: Activate the icon button.

**Notes**

- The label prop supplies the accessible name; the icon must not be the only source of meaning.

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

### Basic usage

An icon-only control with a required accessible label.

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

### Disabled and loading

Disabled and loading states keep the square target stable.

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

- [Button](../button.md) — Primary action control with five variants and four sizes.
- [ButtonGroup](../button-group.md) — Joins related buttons into one horizontal or vertical control group.
- [Toggle](../toggle.md) — Two-state action button with a pressed state.
- [ToggleGroup](../toggle-group.md) — Groups toggles with single or multiple selection.
