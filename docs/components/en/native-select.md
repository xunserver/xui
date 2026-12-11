---
name: NativeSelect
slug: native-select
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/native-select"
stability: stable
since: 1.0.0-rc.0
summary: Native select element with the XUI control surface.
parts:
  - name: NativeSelect
    props: NativeSelectProps
    element: select
examples:
  - id: basic
    title: Basic usage
    description: Use native select semantics to show a fixed set of options.
  - id: states
    title: States
    description: Show disabled and invalid states.
propDefaults: {}
a11y:
  keyboard:
    - keys: Native select
      description: Use the browser select keyboard behavior.
  notes:
    - Keep native select semantics; provide a label through Field or aria-label.
theming:
  classes:
    - .xui-native-select
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --native-select-bg
    - --native-select-border
    - --native-select-fg
    - --native-select-icon
related:
  - field
  - input
  - input-group
  - textarea
whenToUse:
  - Use when native select behavior matters, such as mobile pickers, form submission, or autofill.
  - Use for short option lists that do not need a custom overlay.
  - Use when native semantics and XUI styling should meet in the middle.
notes:
  - Use Select or Combobox for custom option rendering, filtering, or complex positioning.
  - NativeSelect is still a native select; control it with value/defaultValue and onChange.
  - Do not use native select to imitate complex interactions; multiple selection is not in the current contract.
  - Associate a label through Field or aria-label.
keywords:
  - select
  - native
  - option
  - form
---

## Overview

NativeSelect keeps the platform dropdown. Use Select when you need a styled listbox.

## Usage

```tsx
import { NativeSelect } from '@xunserver/xui'

<NativeSelect aria-label="Side" defaultValue="buy">
  <option value="buy">Buy</option>
</NativeSelect>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/native-select`. Only components that own browser state need a client boundary.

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
