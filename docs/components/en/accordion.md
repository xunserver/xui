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
    description: "Single-open accordion with three settings sections and thin dividers instead of separate cards."
  - id: multiple
    title: Multiple open
    description: "Multiple mode: keep several panels open for side-by-side reading."
  - id: states
    title: State comparison
    description: Open, closed, disabled, and allowCollapse behavior.
  - id: settings
    title: Settings content
    description: Field, Input, Textarea, and Switch compose inside panels with stable titles and indicators.
  - id: dense
    title: Narrow container with long content
    description: Ten groups with long titles and bodies scroll inside a 320px Panel.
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
    - .x-accordion
    - .x-accordion-content
    - .x-accordion-header
    - .x-accordion-indicator
    - .x-accordion-item
    - .x-accordion-trigger
  dataAttributes:
    - data-state
    - data-disabled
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
  - Accordion has no keepMounted API; closing unmounts the content. Lift field state into the application when a value must survive a collapse.
  - Accordion manages a set of panels; Collapsible is a single disclosure region.
keywords:
  - accordion
  - collapse
  - disclosure
---

## Overview

Accordion expands one or more sections. `selectionMode` is required so the value type is explicit.

The group is a set of rows on one surface: titles use `--x-nav-row-height` and 13px medium text, and 1px decorative dividers separate rows instead of a bordered, rounded card. The indicator rotates with state, but `aria-expanded` remains the semantic source.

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

For heavy content, place the Accordion inside Panel.Body so the Panel owns the only scroll region.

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
