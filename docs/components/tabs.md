---
name: "Tabs"
slug: "tabs"
category: "navigation"
package: "@xui/react"
importPath: "@xui/react/tabs"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Tab list and panels with string identity and manual or automatic activation."
parts:
  - name: "Tabs.Root"
    props: "TabsRootProps"
    element: "div"
  - name: "Tabs.List"
    props: "TabsListProps"
    element: "div"
  - name: "Tabs.Trigger"
    props: "TabsTriggerProps"
    element: "button"
  - name: "Tabs.Content"
    props: "TabsContentProps"
    element: "div"
examples:
  - id: "basic"
  - id: "manual"
propDefaults: {}
a11y:
  keyboard:
    - "Arrow keys move between tabs; activation follows the activationMode."
  notes:
    - "Tabs use string values and do not select a tab implicitly. Tabs are not a router."
theming:
  classes:
    - ".xui-tabs"
    - ".xui-tabs-content"
    - ".xui-tabs-list"
    - ".xui-tabs-trigger"
  dataAttributes: []
  cssVariables:
    - "--tabs-list-bg"
    - "--tabs-trigger-active-bg"
    - "--tabs-trigger-fg"
related:
  - "accordion"
  - "collapsible"
  - "breadcrumb"
  - "pagination"
---

## Overview

Tabs switch between panels by string value. Nothing is selected until a value or defaultValue is supplied.

## Usage

```tsx
import { Tabs } from '@xui/react'

<Tabs.Root defaultValue="overview">
  <Tabs.List><Tabs.Trigger value="overview">Overview</Tabs.Trigger></Tabs.List>
  <Tabs.Content value="overview">Positions</Tabs.Content>
</Tabs.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/tabs`. Only components that own browser state need a client boundary.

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
