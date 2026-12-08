---
name: "Badge"
slug: "badge"
category: "display"
package: "@xui/react"
importPath: "@xui/react/badge"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Compact status label with five tones."
parts:
  - name: "Badge"
    props: "BadgeProps"
    element: "span"
examples:
  - id: "basic"
propDefaults: 
  tone: "neutral"
a11y:
  keyboard:
    - "Badge is not focusable."
  notes:
    - "Badge is static text and does not imply interactivity."
theming:
  classes:
    - ".xui-badge"
  dataAttributes:
    - "data-tone"
  cssVariables:
    - "--badge-bg"
    - "--badge-border"
    - "--badge-fg"
related:
  - "avatar"
  - "card"
  - "kbd"
  - "separator"
---

## Overview

Badge labels a short status or category. Tones are neutral, primary, success, warning, and danger.

## Usage

```tsx
import { Badge } from '@xui/react'

<Badge tone="success">Filled</Badge>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/badge`. Only components that own browser state need a client boundary.

## Props

### `Badge`

Props type: `BadgeProps`. Renders `<span>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `tone` | Semantic color tone. | `'neutral' \| 'primary' \| 'success' \| 'warning' \| 'danger'` | `neutral` |

Also accepts native `<span>` props: `id`, `className`, `style`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Badge is not focusable.**: Badge is not focusable.

**Notes**

- Badge is static text and does not imply interactivity.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-badge`

**Data attributes**

- `data-tone`

**CSS variables**

- `--badge-bg`
- `--badge-border`
- `--badge-fg`

## Examples

### basic

Published source: [`docs/examples/badge/basic.tsx`](../examples/badge/basic.tsx).

```tsx
import { Badge } from '@xui/react'

export default function BadgeBasic() {
  return (
    <div data-testid="example-badge-basic">
      <Badge tone="neutral">Neutral</Badge> <Badge tone="primary">Primary</Badge>{' '}
      <Badge tone="success">Filled</Badge> <Badge tone="warning">Partial</Badge>{' '}
      <Badge tone="danger">Rejected</Badge>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Avatar](../avatar.md) — User image with initials fallback, three sizes, and two shapes.
- [Card](../card.md) — Surface composition with header, title, description, content, and footer.
- [Kbd](../kbd.md) — Keyboard key label with monospace styling.
- [Separator](../separator.md) — Horizontal or vertical rule with optional decorative semantics.
