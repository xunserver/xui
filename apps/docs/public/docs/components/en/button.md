---
name: Button
slug: button
category: actions
package: "@xui/react"
importPath: "@xui/react/button"
stability: stable
since: 1.0.0-rc.0
summary: Primary action control with five variants and four sizes.
parts:
  - name: Button
    props: ButtonProps
    element: button
examples:
  - id: basic
    title: Basic usage
    description: The smallest action control, using the default secondary variant.
  - id: variants
    title: Variants
    description: Use variants to express hierarchy; reserve primary for the most important action in the region.
  - id: states
    title: Disabled and loading
    description: Disabled and loading states; loading keeps the width and blocks repeat submission.
propDefaults:
  variant: secondary
  size: md
a11y:
  keyboard:
    - keys: Enter / Space
      description: Activate the button default action.
  notes:
    - Loading sets aria-busy and blocks activation.
    - Icon-only buttons must provide an accessible name.
theming:
  classes:
    - .xui-button
  dataAttributes:
    - data-disabled
    - data-loading
    - data-size
    - data-variant
  cssVariables:
    - --button-bg
    - --button-border
    - --button-fg
related:
  - icon-button
  - button-group
  - toggle
  - toggle-group
whenToUse:
  - Use for submitting a form, confirming an action, or starting an immediate operation; keep one primary action per region.
  - Use to express hierarchy across primary, secondary, outline, ghost, and danger variants.
  - Use the xs, sm, md, and lg sizes to match toolbars, forms, or panel density.
  - Use loading for in-flight actions instead of disabling the button and adding separate copy.
notes:
  - Use IconButton for icon-only actions; it requires an accessible name and keeps a square target.
  - Use ButtonGroup for tightly joined related actions and Toggle when the action keeps a pressed state.
  - Reserve danger for destructive actions such as delete or clear; do not use it for ordinary emphasis.
  - Do not use Button to imitate a link; use a link element or compose a router component with render.
  - Do not stack several primary buttons at the same level; users cannot tell which action is primary.
keywords:
  - 按钮
  - 主按钮
  - 操作
  - submit
  - action
  - primary
  - danger
  - loading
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

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `variant` | Visual variant. | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger'` | `secondary` |
| `size` | Control size. | `'xs' \| 'sm' \| 'md' \| 'lg'` | `md` |
| `loading` | Shows a loading state and blocks activation where applicable. | `boolean` | — |
| `data-loading` | Marks the element as loading for styling and state queries. | `string` | — |
| `render` | Element used to render the component instead of its default element. | `ReactElement<Record<string, unknown>>` | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Enter / Space**: Activate the button default action.

**Notes**

- Loading sets aria-busy and blocks activation.
- Icon-only buttons must provide an accessible name.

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

### Basic usage

The smallest action control, using the default secondary variant.

Published source: [`docs/examples/button/basic.tsx`](../examples/button/basic.tsx).

```tsx
import { Button } from '@xui/react'

export default function ButtonBasic() {
  return (
    <div data-testid="example-button-basic">
      {/* 主操作按钮 */}
      <Button>Save changes</Button>
    </div>
  )
}
```

### Variants

Use variants to express hierarchy; reserve primary for the most important action in the region.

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

### Disabled and loading

Disabled and loading states; loading keeps the width and blocks repeat submission.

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

## Related

Related components are listed on the component page.

- [ButtonGroup](../button-group.md) — Joins related buttons into one horizontal or vertical control group.
- [IconButton](../icon-button.md) — Square action control with a required accessible label.
- [Toggle](../toggle.md) — Two-state action button with a pressed state.
- [ToggleGroup](../toggle-group.md) — Groups toggles with single or multiple selection.
