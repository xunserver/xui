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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
