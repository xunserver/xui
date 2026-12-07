---
name: "Collapsible"
slug: "collapsible"
category: "navigation"
package: "@xui/react"
importPath: "@xui/react/collapsible"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Single disclosure region with an explicit trigger and content."
parts:
  - name: "Collapsible.Root"
    props: "CollapsibleRootProps"
    element: "div"
  - name: "Collapsible.Trigger"
    props: "CollapsibleTriggerProps"
    element: "button"
  - name: "Collapsible.Indicator"
    props: "CollapsibleIndicatorProps"
    element: "span"
  - name: "Collapsible.Content"
    props: "CollapsibleContentProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Enter and Space toggle the region."
  notes:
    - "Collapsible supports keepMounted for content that must stay in the DOM."
theming:
  classes:
    - ".xui-collapsible"
    - ".xui-collapsible-content"
    - ".xui-collapsible-indicator"
    - ".xui-collapsible-trigger"
  dataAttributes: []
  cssVariables:
    - "--collapsible-trigger-hover-bg"
related:
  - "tabs"
  - "accordion"
  - "breadcrumb"
  - "pagination"
---

## Overview

Collapsible is one expandable region. Use Accordion when several sections share one selection model.

## Usage

```tsx
import { Collapsible } from '@xui/react'

<Collapsible.Root defaultOpen>
  <Collapsible.Trigger>Details</Collapsible.Trigger>
  <Collapsible.Content>Position details</Collapsible.Content>
</Collapsible.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/collapsible`. Only components that own browser state need a client boundary.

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
