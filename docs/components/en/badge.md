---
name: Badge
slug: badge
category: display
package: "@xui/react"
importPath: "@xui/react/badge"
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
    - keys: 不可聚焦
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
  - 徽标
  - 状态
  - 标签
  - badge
  - status
  - count
  - tone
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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
