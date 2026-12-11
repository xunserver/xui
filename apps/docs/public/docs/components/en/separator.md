---
name: Separator
slug: separator
category: display
package: "@xunserver/xui"
importPath: "@xunserver/xui/separator"
stability: stable
since: 1.0.0-rc.0
summary: Horizontal or vertical rule with optional decorative semantics.
parts:
  - name: Separator
    props: SeparatorProps
    element: hr
examples:
  - id: basic
    title: Basic usage
    description: Use horizontal and vertical rules to divide content.
propDefaults:
  orientation: horizontal
  decorative: "false"
a11y:
  keyboard:
    - keys: Not focusable
      description: The separator itself is not in the tab order.
  notes:
    - Decorative rules should set decorative to avoid meaningless semantics.
theming:
  classes:
    - .xui-separator
    - .xui-separator-horizontal
    - .xui-separator-vertical
  dataAttributes:
    - data-orientation
  cssVariables:
    - --separator-color
related:
  - badge
  - avatar
  - card
  - kbd
whenToUse:
  - Use to express a visual division between content blocks.
  - Use for horizontal or vertical rules that match the layout direction.
  - Use when two groups of content need a semantic separation, not decoration.
notes:
  - Set decorative on purely visual rules so screen readers do not announce a meaningless separator.
  - Separator does not own spacing; keep spacing in the layout.
  - Do not simulate table borders with multiple separators; use Table.
  - A vertical separator needs a parent with a defined height.
keywords:
  - separator
  - divider
  - rule
---

## Overview

Separator divides content. Non-decorative separators expose a separator role.

## Usage

```tsx
import { Separator } from '@xunserver/xui'

<Separator />
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/separator`. Only components that own browser state need a client boundary.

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

- **Not focusable**: The separator itself is not in the tab order.

**Notes**

- Decorative rules should set decorative to avoid meaningless semantics.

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

### Basic usage

Use horizontal and vertical rules to divide content.

Published source: [`docs/examples/separator/basic.tsx`](../examples/separator/basic.tsx).

```tsx
import { Separator } from '@xunserver/xui'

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
