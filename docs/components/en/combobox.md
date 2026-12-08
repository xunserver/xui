---
name: "Combobox"
slug: "combobox"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/combobox"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Filterable single-select input with separate query and value state."
parts:
  - name: "Combobox.Root"
    props: "ComboboxRootProps"
    element: "div"
  - name: "Combobox.Input"
    props: "ComboboxInputProps"
    element: "input"
  - name: "Combobox.Content"
    props: "ComboboxContentProps"
    element: "div"
  - name: "Combobox.Item"
    props: "ComboboxItemProps"
    element: "div"
examples:
  - id: "basic"
  - id: "controlled"
propDefaults: {}
a11y:
  keyboard:
    - "Arrow keys move through filtered options; Enter selects."
  notes:
    - "Combobox separates selected value, input text, and open state. Async fetching is application-owned."
theming:
  classes:
    - ".xui-combobox-content"
    - ".xui-combobox-input"
    - ".xui-combobox-item"
  dataAttributes:
    - "data-disabled"
    - "data-invalid"
  cssVariables:
    - "--combobox-bg"
    - "--combobox-border"
    - "--combobox-content-bg"
    - "--combobox-content-border"
related:
  - "field"
  - "input"
  - "input-group"
  - "textarea"
---

## Overview

Combobox filters a list as the user types. The application owns the option data and any async request.

## Usage

```tsx
import { Combobox } from '@xui/react'

<Combobox.Root>
  <Combobox.Input aria-label="Instrument" />
  <Combobox.Content><Combobox.Item value="aapl">Apple</Combobox.Item></Combobox.Content>
</Combobox.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/combobox`. Only components that own browser state need a client boundary.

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
