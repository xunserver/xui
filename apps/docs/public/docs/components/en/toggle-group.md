---
name: ToggleGroup
slug: toggle-group
category: actions
package: "@xunserver/xui"
importPath: "@xunserver/xui/toggle-group"
stability: stable
since: 1.0.0-rc.0
summary: Groups toggles with single or multiple selection.
parts:
  - name: ToggleGroup.Root (single)
    props: ToggleGroupSingleProps
    element: div
  - name: ToggleGroup.Root (multiple)
    props: ToggleGroupMultipleProps
    element: div
  - name: ToggleGroup.Item
    props: ToggleGroupItemProps
    element: button
examples:
  - id: basic
    title: Basic usage
    description: A single-select toggle group with one pressed button at a time.
  - id: multiple
    title: Multiple selection
    description: Multiple mode allows several pressed buttons at once.
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      description: Move focus within the group.
    - keys: Enter / Space
      description: Toggle the pressed state of the focused item.
  notes:
    - Each toggle uses aria-pressed; the group needs an accessible name.
theming:
  classes:
    - .xui-toggle-group
    - .xui-toggle-group-item
  dataAttributes:
    - data-orientation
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
  - toggle
whenToUse:
  - Use to organize a set of toggle buttons into single or multiple selection.
  - Use when arrow keys should move within the group and pressed state should persist.
  - Use ToggleGroup for state; use Tabs when panels must switch.
notes:
  - Single mode allows one pressed item; multiple mode allows any number.
  - ToggleGroup does not own panel content; use Tabs to switch views.
  - Every toggle needs an accessible name, especially icon-only items.
  - Do not use ToggleGroup as a toolbar; use Toolbar for roving-focus action groups.
keywords:
  - toggle group
  - segmented
  - pressed
---

## Overview

ToggleGroup coordinates pressed items. Single mode keeps one value; multiple mode keeps an array of values.

## Usage

```tsx
import { ToggleGroup } from '@xunserver/xui'

<ToggleGroup.Root type="single" defaultValue="left">
  <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
</ToggleGroup.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/toggle-group`. Only components that own browser state need a client boundary.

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

- **Arrow keys**: Move focus within the group.
- **Enter / Space**: Toggle the pressed state of the focused item.

**Notes**

- Each toggle uses aria-pressed; the group needs an accessible name.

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

### Basic usage

A single-select toggle group with one pressed button at a time.

Published source: [`docs/examples/toggle-group/basic.tsx`](../examples/toggle-group/basic.tsx).

```tsx
import { ToggleGroup } from '@xunserver/xui'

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

### Multiple selection

Multiple mode allows several pressed buttons at once.

Published source: [`docs/examples/toggle-group/multiple.tsx`](../examples/toggle-group/multiple.tsx).

```tsx
import { ToggleGroup } from '@xunserver/xui'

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
