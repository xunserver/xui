---
name: Kbd
slug: kbd
category: display
package: "@xunserver/xui"
importPath: "@xunserver/xui/kbd"
stability: stable
since: 1.0.0-rc.0
summary: Keyboard key label with monospace styling.
parts:
  - name: Kbd
    props: KbdProps
    element: kbd
examples:
  - id: basic
    title: Basic usage
    description: Show single keys and key combinations with monospace styling.
  - id: platforms
    title: Platform combinations
    description: macOS and Windows/Linux combinations plus long names such as PageDown.
propDefaults: {}
a11y:
  keyboard:
    - keys: Not focusable
      description: The key label itself is not in the tab order.
  notes:
    - Kbd only expresses text; the application must implement the actual shortcut.
theming:
  classes:
    - .x-kbd
  dataAttributes: []
  cssVariables:
    - --kbd-bg
    - --kbd-border
related:
  - badge
  - avatar
  - card
  - separator
whenToUse:
  - Use to show keyboard keys in documentation or hints.
  - Use when key names should be monospace and visually distinct from body text.
  - Use to keep combinations such as Ctrl + K legible.
notes:
  - Kbd is explanatory text; it does not listen for keys or register shortcuts.
  - The visual height stays at 20px with 11px text, mono type, a hairline border, and a light fill; the label is centered.
  - Match the platform behavior; do not mix macOS and Windows conventions.
  - Do not use Kbd as a button; use Button for clickable actions.
  - Long names such as PageDown and Backspace keep their natural width without shifting the baseline.
  - Screen readers treat Kbd as text; add context such as "press" when needed.
keywords:
  - kbd
  - key
  - shortcut
---

## Overview

Kbd renders a key or shortcut label at a 20px visual height with 11px mono text, a hairline border, and a light fill. It does not register keyboard handlers.

## Usage

```tsx
import { Kbd } from '@xunserver/xui'

<Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/kbd`. Only components that own browser state need a client boundary.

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

- **Not focusable**: The key label itself is not in the tab order.

**Notes**

- Kbd only expresses text; the application must implement the actual shortcut.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-kbd`

**Data attributes**

_None._

**CSS variables**

- `--kbd-bg`
- `--kbd-border`

## Examples

### Basic usage

Show single keys and key combinations with monospace styling.

Published source: [`docs/examples/kbd/basic.tsx`](../examples/kbd/basic.tsx).

```tsx
import { Kbd } from '@xunserver/xui'

export default function KbdBasic() {
  return (
    <div data-testid="example-kbd-basic">
      <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
    </div>
  )
}
```

### Platform combinations

macOS and Windows/Linux combinations plus long names such as PageDown.

Published source: [`docs/examples/kbd/platforms.tsx`](../examples/kbd/platforms.tsx).

```tsx
import { Kbd } from '@xunserver/xui'

export default function KbdPlatforms() {
  return (
    <div
      data-testid="example-kbd-platforms"
      style={{ display: 'grid', gap: 8, justifyItems: 'start' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <span>macOS</span>
        <Kbd>⌘</Kbd>
        <span aria-hidden="true">+</span>
        <Kbd>K</Kbd>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <span>Windows / Linux</span>
        <Kbd>Ctrl</Kbd>
        <span aria-hidden="true">+</span>
        <Kbd>K</Kbd>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <Kbd>PageDown</Kbd>
        <Kbd>Backspace</Kbd>
        <Kbd>Shift</Kbd>
        <span aria-hidden="true">+</span>
        <Kbd>Enter</Kbd>
      </div>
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
