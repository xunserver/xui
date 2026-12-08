---
name: Collapsible
slug: collapsible
category: navigation
package: "@xui/react"
importPath: "@xui/react/collapsible"
stability: stable
since: 1.0.0-rc.0
summary: Single disclosure region with an explicit trigger and content.
parts:
  - name: Collapsible.Root
    props: CollapsibleRootProps
    element: div
  - name: Collapsible.Trigger
    props: CollapsibleTriggerProps
    element: button
  - name: Collapsible.Indicator
    props: CollapsibleIndicatorProps
    element: span
  - name: Collapsible.Content
    props: CollapsibleContentProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Use one trigger to expand or collapse a region.
propDefaults: {}
a11y:
  keyboard:
    - keys: Enter / Space
      description: Expand or collapse the region.
  notes:
    - The trigger is associated with the region through aria-expanded and aria-controls.
theming:
  classes:
    - .xui-collapsible
    - .xui-collapsible-content
    - .xui-collapsible-indicator
    - .xui-collapsible-trigger
  dataAttributes: []
  cssVariables:
    - --collapsible-trigger-hover-bg
related:
  - tabs
  - accordion
  - breadcrumb
  - pagination
whenToUse:
  - Use for a single expand/collapse relationship between a trigger and a region.
  - Use when content starts collapsed but should expand in place.
  - Use keepMounted when the content must stay in the DOM while closed.
notes:
  - Use Accordion for a set of panels; Collapsible manages one region.
  - The trigger must expose a clear expanded state, not just a rotating icon.
  - If the region contains a form, remember that keepMounted preserves its state.
  - Use Dialog, Drawer, or Popover for modal or floating content, not Collapsible.
keywords:
  - 折叠面板
  - 展开
  - 收起
  - collapsible
  - disclosure
  - toggle region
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
