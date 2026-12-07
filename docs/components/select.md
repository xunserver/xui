---
name: "Select"
slug: "select"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/select"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Custom single-select listbox with a controlled value."
parts:
  - name: "Select.Root"
    props: "SelectRootProps"
    element: "div"
  - name: "Select.Trigger"
    props: "SelectTriggerProps"
    element: "button"
  - name: "Select.Value"
    props: "SelectValueProps"
    element: "span"
  - name: "Select.Content"
    props: "SelectContentProps"
    element: "div"
  - name: "Select.Item"
    props: "SelectItemProps"
    element: "div"
examples:
  - id: "basic"
  - id: "controlled"
propDefaults: 
  side: "bottom"
  distance: "4"
  align: "center"
  viewportPadding: "8"
a11y:
  keyboard:
    - "Enter, Space, and Arrow keys open and move through options."
  notes:
    - "Select is single-select; use Combobox when users need to filter."
theming:
  classes:
    - ".xui-select-content"
    - ".xui-select-item"
    - ".xui-select-item-indicator"
    - ".xui-select-trigger"
    - ".xui-select-value"
    - ".xui-select-viewport"
  dataAttributes:
    - "data-invalid"
  cssVariables:
    - "--select-bg"
    - "--select-border"
    - "--select-content-bg"
    - "--select-content-border"
related:
  - "field"
  - "input"
  - "input-group"
  - "textarea"
---

## Overview

Select is a styled single-select listbox. It separates value, open state, and positioning from the trigger.

## Usage

```tsx
import { Select } from '@xui/react'

<Select.Root defaultValue="aapl">
  <Select.Trigger aria-label="Symbol"><Select.Value /></Select.Trigger>
  <Select.Content><Select.Item value="aapl">Apple</Select.Item></Select.Content>
</Select.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/select`. Only components that own browser state need a client boundary.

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
