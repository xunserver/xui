---
name: Button
slug: button
category: actions
package: "@xui/react"
importPath: "@xui/react/button"
stability: stable
since: 1.0.0-rc.0
summary: Primary action control with five variants and four sizes.
parts:
  - name: Button
    props: ButtonProps
    element: button
examples:
  - id: basic
    title: Basic usage
    description: The smallest action control, using the default secondary variant.
  - id: variants
    title: Variants
    description: Use variants to express hierarchy; reserve primary for the most important action in the region.
  - id: states
    title: Disabled and loading
    description: Disabled and loading states; loading keeps the width and blocks repeat submission.
propDefaults:
  variant: secondary
  size: md
a11y:
  keyboard:
    - keys: Enter / Space
      description: Activate the button default action.
  notes:
    - Loading sets aria-busy and blocks activation.
    - Icon-only buttons must provide an accessible name.
theming:
  classes:
    - .xui-button
  dataAttributes:
    - data-disabled
    - data-loading
    - data-size
    - data-variant
  cssVariables:
    - --button-bg
    - --button-border
    - --button-fg
related:
  - icon-button
  - button-group
  - toggle
  - toggle-group
whenToUse:
  - Use for submitting a form, confirming an action, or starting an immediate operation; keep one primary action per region.
  - Use to express hierarchy across primary, secondary, outline, ghost, and danger variants.
  - Use the xs, sm, md, and lg sizes to match toolbars, forms, or panel density.
  - Use loading for in-flight actions instead of disabling the button and adding separate copy.
notes:
  - Use IconButton for icon-only actions; it requires an accessible name and keeps a square target.
  - Use ButtonGroup for tightly joined related actions and Toggle when the action keeps a pressed state.
  - Reserve danger for destructive actions such as delete or clear; do not use it for ordinary emphasis.
  - Do not use Button to imitate a link; use a link element or compose a router component with render.
  - Do not stack several primary buttons at the same level; users cannot tell which action is primary.
keywords:
  - 按钮
  - 主按钮
  - 操作
  - submit
  - action
  - primary
  - danger
  - loading
---

## Overview

Button is the standard action control. It renders a native button unless you compose a different element with `render`.

## Usage

```tsx
import { Button } from '@xui/react'

<Button variant="primary">Save changes</Button>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/button`. Only components that own browser state need a client boundary.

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
