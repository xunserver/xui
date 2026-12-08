---
name: "ButtonGroup"
slug: "button-group"
category: "actions"
package: "@xui/react"
importPath: "@xui/react/button-group"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Joins related buttons into one horizontal or vertical control group."
parts:
  - name: "ButtonGroup"
    props: "ButtonGroupProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: 
  orientation: "horizontal"
a11y:
  keyboard:
    - "Tab moves between the buttons in the group."
  notes:
    - "The group is layout-only and does not change button semantics."
theming:
  classes:
    - ".xui-button-group"
  dataAttributes:
    - "data-orientation"
  cssVariables: []
related:
  - "button"
  - "icon-button"
  - "toggle"
  - "toggle-group"
---

## Overview

ButtonGroup removes the doubled border between adjacent buttons. It is presentational and does not own selection state.

## Usage

```tsx
import { Button, ButtonGroup } from '@xui/react'

<ButtonGroup>
  <Button>Day</Button>
  <Button>Week</Button>
</ButtonGroup>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/button-group`. Only components that own browser state need a client boundary.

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

- **Tab moves between the buttons in the group.**: Tab moves between the buttons in the group.

**Notes**

- The group is layout-only and does not change button semantics.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-button-group`

**Data attributes**

- `data-orientation`

**CSS variables**

_None._

## Examples

### basic

Published source: [`docs/examples/button-group/basic.tsx`](../examples/button-group/basic.tsx).

```tsx
import { Button, ButtonGroup } from '@xui/react'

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
