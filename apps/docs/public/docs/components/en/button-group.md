---
name: ButtonGroup
slug: button-group
category: actions
package: "@xunserver/xui"
importPath: "@xunserver/xui/button-group"
stability: stable
since: 1.0.0-rc.0
summary: Joins related buttons into one horizontal or vertical control group.
parts:
  - name: ButtonGroup
    props: ButtonGroupProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Join related buttons into one group with shared borders and spacing.
propDefaults:
  orientation: horizontal
a11y:
  keyboard:
    - keys: Tab
      description: Move between buttons in the group in normal tab order.
  notes:
    - Give the group a visible title or aria-label that explains the set of actions.
theming:
  classes:
    - .xui-button-group
  dataAttributes:
    - data-orientation
  cssVariables: []
related:
  - button
  - icon-button
  - toggle
  - toggle-group
whenToUse:
  - Use to join closely related actions into one group with shared spacing and borders.
  - Use orientation for horizontal or vertical arrangement.
  - Use when users should perceive the actions as one set.
notes:
  - ButtonGroup is layout only; it does not change button semantics or own selection.
  - Do not mix unrelated actions or conflicting hierarchy in one group.
  - Use ToggleGroup for pressed state and DropdownMenu for menus.
  - Keep hierarchy clear; do not make every button primary just because they are joined.
keywords:
  - button group
  - segmented
  - actions
---

## Overview

ButtonGroup removes the doubled border between adjacent buttons. It is presentational and does not own selection state.

## Usage

```tsx
import { Button, ButtonGroup } from '@xunserver/xui'

<ButtonGroup>
  <Button>Day</Button>
  <Button>Week</Button>
</ButtonGroup>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/button-group`. Only components that own browser state need a client boundary.

## Props

### `ButtonGroup`

Props type: `ButtonGroupProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `orientation` | Layout orientation of the component. | `'horizontal' \| 'vertical'` | `horizontal` |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Tab**: Move between buttons in the group in normal tab order.

**Notes**

- Give the group a visible title or aria-label that explains the set of actions.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-button-group`

**Data attributes**

- `data-orientation`

**CSS variables**

_None._

## Examples

### Basic usage

Join related buttons into one group with shared borders and spacing.

Published source: [`docs/examples/button-group/basic.tsx`](../examples/button-group/basic.tsx).

```tsx
import { Button, ButtonGroup } from '@xunserver/xui'

export default function ButtonGroupBasic() {
  return (
    <div data-testid="example-button-group-basic">
      <ButtonGroup aria-label="Range">
        <Button>Day</Button>
        <Button>Week</Button>
        <Button>Month</Button>
      </ButtonGroup>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Button](../button.md) — Primary action control with five variants and four sizes.
- [IconButton](../icon-button.md) — Square action control with a required accessible label.
- [Toggle](../toggle.md) — Two-state action button with a pressed state.
- [ToggleGroup](../toggle-group.md) — Groups toggles with single or multiple selection.
