---
name: Badge
slug: badge
category: display
package: "@xunserver/xui"
importPath: "@xunserver/xui/badge"
stability: stable
since: 1.0.0-rc.0
summary: Compact status label with five tones.
parts:
  - name: Badge
    props: BadgeProps
    element: span
examples:
  - id: basic
    title: Basic usage
    description: Show status badges in different tones next to text.
propDefaults:
  tone: neutral
a11y:
  keyboard:
    - keys: Not focusable
      description: The badge itself is not in the tab order.
  notes:
    - Do not rely on color alone; badge text should explain the status.
theming:
  classes:
    - .xui-badge
  dataAttributes:
    - data-tone
  cssVariables:
    - --badge-bg
    - --badge-border
    - --badge-fg
related:
  - avatar
  - card
  - kbd
  - separator
whenToUse:
  - Use to show a short status next to a name, icon, or list item.
  - Use the five tones for success, warning, danger, info, or neutral state.
  - Use for counts or categories that add no interaction.
notes:
  - Badge is static text, not a control; use a button or link when interaction is needed.
  - Keep badge copy short; move longer explanations to Alert or body text.
  - Pair color with text so tone is not the only signal.
  - Explain what a count badge counts; do not leave screen readers with a bare number.
keywords:
  - badge
  - status
  - count
  - tone
---

## Overview

Badge labels a short status or category. Tones are neutral, primary, success, warning, and danger.

## Usage

```tsx
import { Badge } from '@xunserver/xui'

<Badge tone="success">Filled</Badge>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/badge`. Only components that own browser state need a client boundary.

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

- **Not focusable**: The badge itself is not in the tab order.

**Notes**

- Do not rely on color alone; badge text should explain the status.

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

### Basic usage

Show status badges in different tones next to text.

Published source: [`docs/examples/badge/basic.tsx`](../examples/badge/basic.tsx).

```tsx
import { Badge } from '@xunserver/xui'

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
