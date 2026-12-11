---
name: Accordion
slug: accordion
category: navigation
package: "@xunserver/xui"
importPath: "@xunserver/xui/accordion"
stability: stable
since: 1.0.0-rc.0
summary: Disclosure list with single or multiple expanded items.
parts:
  - name: Accordion.Root (single)
    props: AccordionSingleRootProps
    element: div
  - name: Accordion.Root (multiple)
    props: AccordionMultipleRootProps
    element: div
  - name: Accordion.Item
    props: AccordionItemProps
    element: div
  - name: Accordion.Header
    props: AccordionHeaderProps
    element: h3
  - name: Accordion.Trigger
    props: AccordionTriggerProps
    element: button
  - name: Accordion.Indicator
    props: AccordionIndicatorProps
    element: span
  - name: Accordion.Content
    props: AccordionContentProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: "Single-open accordion: one panel at a time for settings or grouped guidance."
  - id: multiple
    title: Multiple open
    description: "Multiple mode: keep several panels open for side-by-side reading."
propDefaults: {}
a11y:
  keyboard:
    - keys: Enter / Space
      description: Expand or collapse the focused panel.
    - keys: Arrow keys
      description: Move focus between panel headers.
  notes:
    - Header buttons expose aria-expanded; each panel stays associated with its header.
theming:
  classes:
    - .xui-accordion
    - .xui-accordion-content
    - .xui-accordion-header
    - .xui-accordion-indicator
    - .xui-accordion-item
    - .xui-accordion-trigger
  dataAttributes: []
  cssVariables:
    - --accordion-bg
    - --accordion-trigger-hover-bg
related:
  - tabs
  - collapsible
  - breadcrumb
  - pagination
whenToUse:
  - Use to hide several groups of peer content behind headers and let users expand what they need.
  - Use when headers describe the content well enough that users do not need every detail at once.
  - Use selectionMode to switch between single-open and multiple-open behavior.
notes:
  - Single mode allows the open panel to collapse by default; set allowCollapse when at least one panel must stay open.
  - Accordion groups content; it is not page navigation. Use Tabs or side navigation for routing.
  - Consider keepMounted for heavy panels so expanding does not remount content.
  - Accordion manages a set of panels; Collapsible is a single disclosure region.
keywords:
  - accordion
  - collapse
  - disclosure
---

## Overview

Accordion expands one or more sections. `selectionMode` is required so the value type is explicit.

## Usage

```tsx
import { Accordion } from '@xunserver/xui'

<Accordion.Root selectionMode="single" defaultValue="shipping">
  <Accordion.Item value="shipping">
    <Accordion.Header><Accordion.Trigger>Shipping</Accordion.Trigger></Accordion.Header>
    <Accordion.Content>Ships today.</Accordion.Content>
  </Accordion.Item>
</Accordion.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/accordion`. Only components that own browser state need a client boundary.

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
