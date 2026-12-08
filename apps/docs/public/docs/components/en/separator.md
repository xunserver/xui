---
name: "Separator"
slug: "separator"
category: "display"
package: "@xui/react"
importPath: "@xui/react/separator"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Horizontal or vertical rule with optional decorative semantics."
parts:
  - name: "Separator"
    props: "SeparatorProps"
    element: "hr"
examples:
  - id: "basic"
propDefaults: 
  orientation: "horizontal"
  decorative: "false"
a11y:
  keyboard:
    - "Separator is not focusable."
  notes:
    - "Set decorative when the rule carries no semantic separation."
theming:
  classes:
    - ".xui-separator"
    - ".xui-separator-horizontal"
    - ".xui-separator-vertical"
  dataAttributes:
    - "data-orientation"
  cssVariables:
    - "--separator-color"
related:
  - "badge"
  - "avatar"
  - "card"
  - "kbd"
---

## Overview

Separator divides content. Non-decorative separators expose a separator role.

## Usage

```tsx
import { Separator } from '@xui/react'

<Separator />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/separator`. Only components that own browser state need a client boundary.

## Props

### `Separator`

Props type: `SeparatorProps`. Renders `<hr>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `orientation` | Layout orientation of the component. | `'horizontal' \| 'vertical'` | `horizontal` |
| `decorative` | Hides the separator from assistive technology when true. | `boolean` | `false` |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Separator is not focusable.**: Separator is not focusable.

**Notes**

- Set decorative when the rule carries no semantic separation.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-separator`
- `.xui-separator-horizontal`
- `.xui-separator-vertical`

**Data attributes**

- `data-orientation`

**CSS variables**

- `--separator-color`

## Examples

### basic

Published source: [`docs/examples/separator/basic.tsx`](../examples/separator/basic.tsx).

```tsx
import { Separator } from '@xui/react'

export default function SeparatorBasic() {
  return (
    <div data-testid="example-separator-basic" style={{ display: 'flex', gap: 12 }}>
      <span>Left</span>
      <Separator orientation="vertical" />
      <span>Right</span>
      <Separator />
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Avatar](../avatar.md) — User image with initials fallback, three sizes, and two shapes.
- [Badge](../badge.md) — Compact status label with five tones.
- [Card](../card.md) — Surface composition with header, title, description, content, and footer.
- [Kbd](../kbd.md) — Keyboard key label with monospace styling.
