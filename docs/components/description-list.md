---
name: "DescriptionList"
slug: "description-list"
category: "display"
package: "@xui/react"
importPath: "@xui/react/description-list"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Semantic term and description pairs."
parts:
  - name: "DescriptionList.Root"
    props: "DescriptionListRootProps"
    element: "dl"
  - name: "DescriptionList.Term"
    props: "DescriptionListTermProps"
    element: "dt"
  - name: "DescriptionList.Description"
    props: "DescriptionListDescriptionProps"
    element: "dd"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "DescriptionList is not focusable."
  notes:
    - "Use it for read-only key/value summaries, not form inputs."
theming:
  classes:
    - ".xui-description-list"
    - ".xui-description-list-description"
    - ".xui-description-list-term"
  dataAttributes: []
  cssVariables:
    - "--description-list-term-fg"
related:
  - "badge"
  - "avatar"
  - "card"
  - "kbd"
---

## Overview

DescriptionList groups terms and their descriptions as a native `<dl>`.

## Usage

```tsx
import { DescriptionList } from '@xui/react'

<DescriptionList.Root>
  <DescriptionList.Term>Symbol</DescriptionList.Term>
  <DescriptionList.Description>AAPL</DescriptionList.Description>
</DescriptionList.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/description-list`. Only components that own browser state need a client boundary.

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
