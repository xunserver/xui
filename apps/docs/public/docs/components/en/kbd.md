---
name: "Kbd"
slug: "kbd"
category: "display"
package: "@xui/react"
importPath: "@xui/react/kbd"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Keyboard key label with monospace styling."
parts:
  - name: "Kbd"
    props: "KbdProps"
    element: "kbd"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Kbd is not focusable."
  notes:
    - "Kbd is explanatory text, not a shortcut handler."
theming:
  classes:
    - ".xui-kbd"
  dataAttributes: []
  cssVariables:
    - "--kbd-bg"
    - "--kbd-border"
related:
  - "badge"
  - "avatar"
  - "card"
  - "separator"
---

## Overview

Kbd renders a key or shortcut label. It does not register keyboard handlers.

## Usage

```tsx
import { Kbd } from '@xui/react'

<Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/kbd`. Only components that own browser state need a client boundary.

## Props

### `Kbd`

Props type: `KbdProps`. Renders `<kbd>`.

No component-specific props. It accepts the native props listed below.

#### Native `<kbd>` props

| Prop | Notes |
| --- | --- |
| `className` | Additional class names. |
| `children` | Element children. |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Kbd is not focusable.**: Kbd is not focusable.

**Notes**

- Kbd is explanatory text, not a shortcut handler.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-kbd`

**Data attributes**

_None._

**CSS variables**

- `--kbd-bg`
- `--kbd-border`

## Examples

### basic

Published source: [`docs/examples/kbd/basic.tsx`](../examples/kbd/basic.tsx).

```tsx
import { Kbd } from '@xui/react'

export default function KbdBasic() {
  return (
    <div data-testid="example-kbd-basic">
      <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Avatar](../avatar.md) — User image with initials fallback, three sizes, and two shapes.
- [Badge](../badge.md) — Compact status label with five tones.
- [Card](../card.md) — Surface composition with header, title, description, content, and footer.
- [Separator](../separator.md) — Horizontal or vertical rule with optional decorative semantics.
