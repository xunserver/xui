---
name: Select
slug: select
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/select"
stability: stable
since: 1.0.0-rc.0
summary: Custom single-select listbox with a controlled value.
parts:
  - name: Select.Root
    props: SelectRootProps
    element: div
  - name: Select.Trigger
    props: SelectTriggerProps
    element: button
  - name: Select.Value
    props: SelectValueProps
    element: span
  - name: Select.Content
    props: SelectContentProps
    element: div
  - name: Select.Item
    props: SelectItemProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Provide an uncontrolled initial value with defaultValue and name the trigger.
  - id: controlled
    title: Controlled usage
    description: Control the value with value and onValueChange, and mirror the current state outside.
propDefaults:
  side: bottom
  distance: "4"
  align: center
  viewportPadding: "8"
a11y:
  keyboard:
    - keys: Enter / Space
      description: Open the list and commit the active option.
    - keys: Arrow keys
      description: Move between options.
    - keys: Escape
      description: Close the list and return focus to the trigger.
  notes:
    - The trigger must have an accessible name; keep option values separate from display text.
theming:
  classes:
    - .xui-select-content
    - .xui-select-item
    - .xui-select-item-indicator
    - .xui-select-trigger
    - .xui-select-value
    - .xui-select-viewport
  dataAttributes:
    - data-invalid
  cssVariables:
    - --select-bg
    - --select-border
    - --select-content-bg
    - --select-content-border
related:
  - field
  - input
  - input-group
  - textarea
whenToUse:
  - Use for a single choice from a short, fixed list of options.
  - Use when you need full control over the trigger and option rendering.
  - Use when the list is long but still browsable without typing a filter.
notes:
  - Use Combobox when users must filter by typing; use NativeSelect for native form submission or mobile-first flows.
  - Select is single-select; multiple selection is not part of the current public contract.
  - The trigger must have an accessible name, usually from Field.Label or aria-label.
  - Option values must be stable strings; do not use display text as the value.
keywords:
  - select
  - listbox
  - option
  - dropdown
---

## Overview

Select is a styled single-select listbox. It separates value, open state, and positioning from the trigger.

## Usage

```tsx
import { Select } from '@xunserver/xui'

<Select.Root defaultValue="aapl">
  <Select.Trigger aria-label="Symbol"><Select.Value /></Select.Trigger>
  <Select.Content><Select.Item value="aapl">Apple</Select.Item></Select.Content>
</Select.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/select`. Only components that own browser state need a client boundary.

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
