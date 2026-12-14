---
name: Collapsible
slug: collapsible
category: navigation
package: "@xunserver/xui"
importPath: "@xunserver/xui/collapsible"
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
    description: A collapsed "Advanced options" region that reveals three fields.
  - id: keep-mounted
    title: Keep mounted
    description: keepMounted preserves the input value after the region closes.
  - id: independent
    title: Several independent regions in one panel
    description: Three Collapsible regions in one Panel expand independently.
propDefaults: {}
a11y:
  keyboard:
    - keys: Enter / Space
      description: Expand or collapse the region.
  notes:
    - The trigger is associated with the region through aria-expanded and aria-controls.
theming:
  classes:
    - .x-collapsible
    - .x-collapsible-content
    - .x-collapsible-indicator
    - .x-collapsible-trigger
  dataAttributes:
    - data-state
    - data-disabled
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
  - collapsible
  - disclosure
  - toggle region
---

## Overview

Collapsible is one expandable region. Use Accordion when several sections share one selection model.

The trigger is a full-row hit target with the same `--x-nav-row-height`, 13px medium text, and trailing indicator as Accordion. Standalone use adds no group border or card; `aria-expanded` and the `hidden` attribute describe the actual content state.

## Usage

```tsx
import { Collapsible } from '@xunserver/xui'

<Collapsible.Root defaultOpen>
  <Collapsible.Trigger>Details</Collapsible.Trigger>
  <Collapsible.Content>Position details</Collapsible.Content>
</Collapsible.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/collapsible`. Only components that own browser state need a client boundary.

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
