---
name: IconButton
slug: icon-button
category: actions
package: "@xui/react"
importPath: "@xui/react/icon-button"
stability: stable
since: 1.0.0-rc.0
summary: Square action control with a required accessible label.
parts:
  - name: IconButton
    props: IconButtonProps
    element: button
examples:
  - id: basic
    title: Basic usage
    description: An icon-only control with a required accessible label.
  - id: states
    title: Disabled and loading
    description: Disabled and loading states keep the square target stable.
propDefaults:
  variant: secondary
  size: md
a11y:
  keyboard:
    - keys: Enter / Space
      description: Activate the icon button.
  notes:
    - The label prop supplies the accessible name; the icon must not be the only source of meaning.
theming:
  classes:
    - .xui-icon-button
  dataAttributes:
    - data-disabled
    - data-loading
    - data-size
    - data-variant
  cssVariables:
    - --icon-button-bg
    - --icon-button-border
    - --icon-button-fg
related:
  - button
  - button-group
  - toggle
  - toggle-group
whenToUse:
  - Use when space is tight and a conventional icon clearly conveys the action, such as close, more, or previous.
  - Use in toolbars or table rows that need a square hit target.
  - Use when an icon-only control should share the Button variant and size vocabulary.
notes:
  - Always provide an accessible name through label or aria-label; an unnamed icon button is unusable to screen readers.
  - Pair unfamiliar icons with a Tooltip instead of relying on the glyph alone.
  - Use Button when text and icon appear together, and Toggle or ToggleGroup when the action keeps a pressed state.
  - Do not treat IconButton as decoration; it is always focusable and activatable.
keywords:
  - 图标按钮
  - 图标
  - 关闭
  - 更多
  - icon
  - square
  - toolbar
---

## Overview

IconButton is a compact button for a single icon. The required `label` prop is its accessible name.

## Usage

```tsx
import { IconButton } from '@xui/react'

<IconButton label="Close panel">×</IconButton>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/icon-button`. Only components that own browser state need a client boundary.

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
