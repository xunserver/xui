---
name: "Accordion"
slug: "accordion"
category: "navigation"
package: "@xui/react"
importPath: "@xui/react/accordion"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Disclosure list with single or multiple expanded items."
parts:
  - name: "Accordion.Root (single)"
    props: "AccordionSingleRootProps"
    element: "div"
  - name: "Accordion.Root (multiple)"
    props: "AccordionMultipleRootProps"
    element: "div"
  - name: "Accordion.Item"
    props: "AccordionItemProps"
    element: "div"
  - name: "Accordion.Header"
    props: "AccordionHeaderProps"
    element: "h3"
  - name: "Accordion.Trigger"
    props: "AccordionTriggerProps"
    element: "button"
  - name: "Accordion.Indicator"
    props: "AccordionIndicatorProps"
    element: "span"
  - name: "Accordion.Content"
    props: "AccordionContentProps"
    element: "div"
examples:
  - id: "basic"
  - id: "multiple"
propDefaults: {}
a11y:
  keyboard:
    - "Enter and Space expand; Arrow keys move between headers."
  notes:
    - "selectionMode chooses single or multiple. Single mode can allow collapse."
theming:
  classes:
    - ".xui-accordion"
    - ".xui-accordion-content"
    - ".xui-accordion-header"
    - ".xui-accordion-indicator"
    - ".xui-accordion-item"
    - ".xui-accordion-trigger"
  dataAttributes: []
  cssVariables:
    - "--accordion-bg"
    - "--accordion-trigger-hover-bg"
related:
  - "tabs"
  - "collapsible"
  - "breadcrumb"
  - "pagination"
---

## Overview

Accordion expands one or more sections. `selectionMode` is required so the value type is explicit.

## Usage

```tsx
import { Accordion } from '@xui/react'

<Accordion.Root selectionMode="single" defaultValue="shipping">
  <Accordion.Item value="shipping">
    <Accordion.Header><Accordion.Trigger>Shipping</Accordion.Trigger></Accordion.Header>
    <Accordion.Content>Ships today.</Accordion.Content>
  </Accordion.Item>
</Accordion.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/accordion`. Only components that own browser state need a client boundary.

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
