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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
