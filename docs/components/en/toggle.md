---
name: Toggle
slug: toggle
category: actions
package: "@xunserver/xui"
importPath: "@xunserver/xui/toggle"
stability: stable
since: 1.0.0-rc.0
summary: Two-state action button with a pressed state.
parts:
  - name: Toggle
    props: ToggleProps
    element: button
examples:
  - id: basic
    title: Basic usage
    description: Use button styling to express a persistent pressed state.
  - id: states
    title: States
    description: Show pressed, unpressed, and disabled states.
propDefaults:
  variant: secondary
  size: md
a11y:
  keyboard:
    - keys: Enter / Space
      description: Toggle the pressed state.
  notes:
    - Expose state with aria-pressed and distinguish pressed visually.
theming:
  classes:
    - .xui-toggle
  dataAttributes:
    - data-size
    - data-variant
  cssVariables:
    - --toggle-bg
    - --toggle-border
    - --toggle-fg
related:
  - button
  - icon-button
  - button-group
  - toggle-group
whenToUse:
  - Use for a persistent pressed state such as bold, pinned, or favorite.
  - Use when the control looks like a button but the semantics are a toggle.
  - Use when it should share Button variants and sizes and expose pressed state.
notes:
  - Toggle uses aria-pressed, not checkbox semantics; use Checkbox for form values.
  - Use Button for one-shot actions; do not disguise them as Toggle.
  - The pressed state needs visual feedback, not just screen-reader semantics.
  - Use ToggleGroup for several related toggles instead of scattered Toggle controls.
keywords:
  - toggle
  - pressed
  - stateful button
---

## Overview

Toggle is a button that stays pressed. Use it for formatting or view modes; use Switch for a persistent setting.

## Usage

```tsx
import { Toggle } from '@xunserver/xui'

<Toggle defaultPressed>Bold</Toggle>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/toggle`. Only components that own browser state need a client boundary.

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
