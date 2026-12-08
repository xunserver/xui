---
name: ButtonGroup
slug: button-group
category: actions
package: "@xui/react"
importPath: "@xui/react/button-group"
stability: stable
since: 1.0.0-rc.0
summary: Joins related buttons into one horizontal or vertical control group.
parts:
  - name: ButtonGroup
    props: ButtonGroupProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Join related buttons into one group with shared borders and spacing.
propDefaults:
  orientation: horizontal
a11y:
  keyboard:
    - keys: Tab
      description: Move between buttons in the group in normal tab order.
  notes:
    - Give the group a visible title or aria-label that explains the set of actions.
theming:
  classes:
    - .xui-button-group
  dataAttributes:
    - data-orientation
  cssVariables: []
related:
  - button
  - icon-button
  - toggle
  - toggle-group
whenToUse:
  - Use to join closely related actions into one group with shared spacing and borders.
  - Use orientation for horizontal or vertical arrangement.
  - Use when users should perceive the actions as one set.
notes:
  - ButtonGroup is layout only; it does not change button semantics or own selection.
  - Do not mix unrelated actions or conflicting hierarchy in one group.
  - Use ToggleGroup for pressed state and DropdownMenu for menus.
  - Keep hierarchy clear; do not make every button primary just because they are joined.
keywords:
  - 按钮组
  - 分组
  - 工具栏
  - button group
  - segmented
  - actions
---

## Overview

ButtonGroup removes the doubled border between adjacent buttons. It is presentational and does not own selection state.

## Usage

```tsx
import { Button, ButtonGroup } from '@xui/react'

<ButtonGroup>
  <Button>Day</Button>
  <Button>Week</Button>
</ButtonGroup>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/button-group`. Only components that own browser state need a client boundary.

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
