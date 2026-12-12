---
name: Combobox
slug: combobox
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/combobox"
stability: stable
since: 1.0.0-rc.0
summary: Filterable single-select input with separate query and value state.
parts:
  - name: Combobox.Root
    props: ComboboxRootProps
    element: div
  - name: Combobox.Input
    props: ComboboxInputProps
    element: input
  - name: Combobox.Content
    props: ComboboxContentProps
    element: div
  - name: Combobox.Item
    props: ComboboxItemProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Type to filter options, then select one value.
  - id: long-list
    title: Long list
    description: Twenty-four options scroll inside the constrained popover; the last long label wraps and stays selectable.
  - id: controlled
    title: Controlled usage
    description: Control query text and selected value separately, and mirror the state outside.
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      description: Move through filtered options.
    - keys: Enter
      description: Select the active option.
    - keys: Escape
      description: Close the list and return focus to the input.
  notes:
    - The input uses combobox semantics and points to the active option with aria-activedescendant.
theming:
  classes:
    - .x-combobox-content
    - .x-combobox-input
    - .x-combobox-item
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --combobox-bg
    - --combobox-border
    - --combobox-icon
    - --combobox-content-bg
    - --combobox-content-border
related:
  - field
  - input
  - input-group
  - textarea
whenToUse:
  - Use when there are many options and users should type to filter before selecting one.
  - Use when query text and the committed value must stay separate.
  - Use when option rendering, empty results, or open state must be customized or controlled.
notes:
  - Use Select for short fixed lists and NativeSelect for native or mobile-first flows.
  - Combobox is single-select; multiple selection is not part of the current public contract.
  - The application owns async fetching; the component does not request or cache results.
  - inputValue is query text and value is the selection; do not conflate them.
keywords:
  - combobox
  - autocomplete
  - filter
  - typeahead
---

## Overview

Combobox filters a list as the user types. The application owns the option data and any async request.

## Usage

```tsx
import { Combobox } from '@xunserver/xui'

<Combobox.Root>
  <Combobox.Input aria-label="Instrument" />
  <Combobox.Content><Combobox.Item value="aapl">Apple</Combobox.Item></Combobox.Content>
</Combobox.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/combobox`. Only components that own browser state need a client boundary.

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
