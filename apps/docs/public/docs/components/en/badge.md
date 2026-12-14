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
  - id: long
    title: Long text and counts
    description: Long Chinese, long English, and counts keep a stable height.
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
    - .x-badge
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
  - The height stays at 20px with 11px text, a fine radius, and 6px inline padding; long text does not force it taller.
  - Keep badge copy short; move longer explanations to Alert or body text.
  - Pair color with text so tone is not the only signal.
  - Explain what a count badge counts; do not leave screen readers with a bare number.
  - The #80 `info` tone maps to the existing public `primary` union value; no `info` prop value is added.
keywords:
  - badge
  - status
  - count
  - tone
---

## Overview

Badge labels a short status or category with the neutral, primary, success, warning, and danger tones. It uses a 20px height, 11px text, low-saturation semantic surfaces, and never becomes taller for longer copy.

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

- `.x-badge`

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

### Long text and counts

Long Chinese, long English, and counts keep a stable height.

Published source: [`docs/examples/badge/long.tsx`](../examples/badge/long.tsx).

```tsx
import { Badge, useLocale } from '@xunserver/xui'

export default function BadgeLong() {
  const chinese = useLocale().startsWith('zh')
  const longCopy = chinese ? '\u7b49\u5f85\u4ea4\u6613\u6240\u786e\u8ba4' : 'Awaiting exchange confirmation'
  return (
    <div
      data-testid="example-badge-long"
      style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}
    >
      <Badge tone="neutral">1</Badge>
      <Badge tone="neutral">9</Badge>
      <Badge tone="neutral">99</Badge>
      <Badge tone="neutral">999+</Badge>
      <Badge tone="primary">{longCopy}</Badge>
      <Badge tone="warning">{longCopy}</Badge>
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
