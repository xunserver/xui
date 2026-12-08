---
name: "InputGroup"
slug: "input-group"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/input-group"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Adds prefixes, suffixes, addons, and actions around an input."
parts:
  - name: "InputGroup.Root"
    props: "InputGroupRootProps"
    element: "div"
  - name: "InputGroup.Prefix"
    props: "InputGroupPrefixProps"
    element: "span"
  - name: "InputGroup.Suffix"
    props: "InputGroupSuffixProps"
    element: "span"
  - name: "InputGroup.Addon"
    props: "InputGroupAddonProps"
    element: "span"
  - name: "InputGroup.Action"
    props: "InputGroupActionProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Focus follows the wrapped control."
  notes:
    - "InputGroup is visual composition only and does not own the value."
theming:
  classes:
    - ".xui-input-group"
    - ".xui-input-group-action"
    - ".xui-input-group-addon"
    - ".xui-input-group-prefix"
    - ".xui-input-group-suffix"
  dataAttributes: []
  cssVariables:
    - "--input-group-bg"
    - "--input-group-border"
related:
  - "field"
  - "input"
  - "textarea"
  - "number-field"
---

## Overview

InputGroup decorates one control with fixed text or an action. It does not create a second input.

## Usage

```tsx
import { Input, InputGroup } from '@xui/react'

<InputGroup.Root>
  <InputGroup.Prefix>$</InputGroup.Prefix>
  <Input aria-label="Notional" />
  <InputGroup.Suffix>USD</InputGroup.Suffix>
</InputGroup.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/input-group`. Only components that own browser state need a client boundary.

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
