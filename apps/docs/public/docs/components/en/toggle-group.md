---
name: "ToggleGroup"
slug: "toggle-group"
category: "actions"
package: "@xui/react"
importPath: "@xui/react/toggle-group"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Groups toggles with single or multiple selection."
parts:
  - name: "ToggleGroup.Root (single)"
    props: "ToggleGroupSingleProps"
    element: "div"
  - name: "ToggleGroup.Root (multiple)"
    props: "ToggleGroupMultipleProps"
    element: "div"
  - name: "ToggleGroup.Item"
    props: "ToggleGroupItemProps"
    element: "button"
examples:
  - id: "basic"
  - id: "multiple"
propDefaults: {}
a11y:
  keyboard:
    - "Arrow keys move between items; Enter and Space toggle."
  notes:
    - "Single mode allows one pressed item; multiple mode allows any number."
theming:
  classes:
    - ".xui-toggle-group"
    - ".xui-toggle-group-item"
  dataAttributes:
    - "data-orientation"
    - "data-size"
    - "data-variant"
  cssVariables:
    - "--toggle-bg"
    - "--toggle-border"
    - "--toggle-fg"
related:
  - "button"
  - "icon-button"
  - "button-group"
  - "toggle"
---

## Overview

ToggleGroup coordinates pressed items. Single mode keeps one value; multiple mode keeps an array of values.

## Usage

```tsx
import { ToggleGroup } from '@xui/react'

<ToggleGroup.Root type="single" defaultValue="left">
  <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
</ToggleGroup.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/toggle-group`. Only components that own browser state need a client boundary.

## Props

### `ToggleGroup.Root (single)`

Props type: `ToggleGroupSingleProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `type` | Native input type. | `'single'` | — |
| `value` | Current value. | `string` | — |
| `defaultValue` | Initial value for uncontrolled usage. | `string` | — |
| `onValueChange` | Called with the next selected value. | `((value: string) => void)` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `ToggleGroup.Root (multiple)`

Props type: `ToggleGroupMultipleProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `type` | Native input type. | `'multiple'` | — |
| `value` | Current value. | `string[]` | — |
| `defaultValue` | Initial value for uncontrolled usage. | `string[]` | — |
| `onValueChange` | Called with the next selected value. | `((value: string[]) => void)` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `ToggleGroup.Item`

Props type: `ToggleGroupItemProps`. Renders `<button>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `value` | Current value. | `string` | — |
| `variant` | Visual variant. | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger'` | — |
| `size` | Control size. | `'xs' \| 'sm' \| 'md' \| 'lg'` | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Arrow keys move between items; Enter and Space toggle.**: Arrow keys move between items; Enter and Space toggle.

**Notes**

- Single mode allows one pressed item; multiple mode allows any number.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-toggle-group`
- `.xui-toggle-group-item`

**Data attributes**

- `data-orientation`
- `data-size`
- `data-variant`

**CSS variables**

- `--toggle-bg`
- `--toggle-border`
- `--toggle-fg`

## Examples

### basic

Published source: [`docs/examples/toggle-group/basic.tsx`](../examples/toggle-group/basic.tsx).

```tsx
import { ToggleGroup } from '@xui/react'

export default function ToggleGroupBasic() {
  return (
    <div data-testid="example-toggle-group-basic">
      <ToggleGroup.Root type="single" defaultValue="left" aria-label="Alignment">
        <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
        <ToggleGroup.Item value="center">Center</ToggleGroup.Item>
        <ToggleGroup.Item value="right">Right</ToggleGroup.Item>
      </ToggleGroup.Root>
    </div>
  )
}
```

### multiple

Published source: [`docs/examples/toggle-group/multiple.tsx`](../examples/toggle-group/multiple.tsx).

```tsx
import { ToggleGroup } from '@xui/react'

export default function ToggleGroupMultiple() {
  return (
    <div data-testid="example-toggle-group-multiple">
      <ToggleGroup.Root type="multiple" defaultValue={['bold', 'italic']} aria-label="Text style">
        <ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
        <ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
        <ToggleGroup.Item value="underline">Underline</ToggleGroup.Item>
      </ToggleGroup.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Button](../button.md) — Primary action control with five variants and four sizes.
- [ButtonGroup](../button-group.md) — Joins related buttons into one horizontal or vertical control group.
- [IconButton](../icon-button.md) — Square action control with a required accessible label.
- [Toggle](../toggle.md) — Two-state action button with a pressed state.
