---
name: "ToggleGroup"
slug: "toggle-group"
category: "actions"
package: "@xui/react"
importPath: "@xui/react/toggle-group"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Groups toggles with single or multiple selection."
parts:
  - name: "ToggleGroup.Root (single)"
    props: "ToggleGroupSingleProps"
    element: "div"
  - name: "ToggleGroup.Root (multiple)"
    props: "ToggleGroupMultipleProps"
    element: "div"
  - name: "ToggleGroup.Item"
    props: "ToggleGroupItemProps"
    element: "button"
examples:
  - id: "basic"
  - id: "multiple"
propDefaults: {}
a11y:
  keyboard:
    - "Arrow keys move between items; Enter and Space toggle."
  notes:
    - "Single mode allows one pressed item; multiple mode allows any number."
theming:
  classes:
    - ".xui-toggle-group"
    - ".xui-toggle-group-item"
  dataAttributes:
    - "data-orientation"
    - "data-size"
    - "data-variant"
  cssVariables:
    - "--toggle-bg"
    - "--toggle-border"
    - "--toggle-fg"
related:
  - "button"
  - "icon-button"
  - "button-group"
  - "toggle"
---

## Overview

ToggleGroup coordinates pressed items. Single mode keeps one value; multiple mode keeps an array of values.

## Usage

```tsx
import { ToggleGroup } from '@xui/react'

<ToggleGroup.Root type="single" defaultValue="left">
  <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
</ToggleGroup.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/toggle-group`. Only components that own browser state need a client boundary.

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
