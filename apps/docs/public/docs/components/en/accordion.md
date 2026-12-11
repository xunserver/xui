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

### `Accordion.Root (single)`

Props type: `AccordionSingleRootProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `selectionMode` | Row selection mode: none, single, or multiple. | `'single'` | — |
| `allowCollapse` | Whether the active panel may collapse to leave all panels closed. | `boolean` | — |
| `value` | Current value. | `string` | — |
| `defaultValue` | Initial value for uncontrolled usage. | `string` | — |
| `onValueChange` | Called with the next selected value. | `((value: string) => void)` | — |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |
| `orientation` | Layout orientation of the component. | `'horizontal' \| 'vertical'` | — |
| `className` | Additional class names applied to the element. | `string` | — |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

### `Accordion.Root (multiple)`

Props type: `AccordionMultipleRootProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `selectionMode` | Row selection mode: none, single, or multiple. | `'multiple'` | — |
| `value` | Current value. | `string[]` | — |
| `defaultValue` | Initial value for uncontrolled usage. | `string[]` | — |
| `onValueChange` | Called with the next selected value. | `((value: string[]) => void)` | — |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |
| `orientation` | Layout orientation of the component. | `'horizontal' \| 'vertical'` | — |
| `className` | Additional class names applied to the element. | `string` | — |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

### `Accordion.Item`

Props type: `AccordionItemProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `value` | Current value. | `string` | — |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `Accordion.Header`

Props type: `AccordionHeaderProps`. Renders `<h3>`.

No component-specific props. It accepts the native props listed below.

#### Native `<h3>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `children` | Element children. |

### `Accordion.Trigger`

Props type: `AccordionTriggerProps`. Renders `<button>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `render` | Element used to render the component instead of its default element. | `ReactElement<Record<string, unknown>>` | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

### `Accordion.Indicator`

Props type: `AccordionIndicatorProps`. Renders `<span>`.

No component-specific props. It accepts the native props listed below.

#### Native `<span>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `children` | Element children. |

### `Accordion.Content`

Props type: `AccordionContentProps`. Renders `<div>`.

No component-specific props. It accepts the native props listed below.

#### Native `<div>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `role` | ARIA role. |
| `onClick` | Click handler. |
| `children` | Element children. |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Enter / Space**: Expand or collapse the focused panel.
- **Arrow keys**: Move focus between panel headers.

**Notes**

- Header buttons expose aria-expanded; each panel stays associated with its header.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-accordion`
- `.xui-accordion-content`
- `.xui-accordion-header`
- `.xui-accordion-indicator`
- `.xui-accordion-item`
- `.xui-accordion-trigger`

**Data attributes**

_None._

**CSS variables**

- `--accordion-bg`
- `--accordion-trigger-hover-bg`

## Examples

### Basic usage

Single-open accordion: one panel at a time for settings or grouped guidance.

Published source: [`docs/examples/accordion/basic.tsx`](../examples/accordion/basic.tsx).

```tsx
import { Accordion } from '@xunserver/xui'

export default function AccordionBasic() {
  return (
    <div data-testid="example-accordion-basic">
      <Accordion.Root selectionMode="single" defaultValue="shipping">
        <Accordion.Item value="shipping">
          <Accordion.Header>
            <Accordion.Trigger>
              Shipping
              <Accordion.Indicator>+</Accordion.Indicator>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Ships today.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="returns">
          <Accordion.Header>
            <Accordion.Trigger>Returns</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Thirty-day returns.</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </div>
  )
}
```

### Multiple open

Multiple mode: keep several panels open for side-by-side reading.

Published source: [`docs/examples/accordion/multiple.tsx`](../examples/accordion/multiple.tsx).

```tsx
import { Accordion } from '@xunserver/xui'

export default function AccordionMultiple() {
  return (
    <div data-testid="example-accordion-multiple">
      <Accordion.Root selectionMode="multiple" defaultValue={['shipping', 'returns']}>
        <Accordion.Item value="shipping">
          <Accordion.Header>
            <Accordion.Trigger>
              Shipping
              <Accordion.Indicator>+</Accordion.Indicator>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Ships today.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="returns">
          <Accordion.Header>
            <Accordion.Trigger>Returns</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Thirty-day returns.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="fees">
          <Accordion.Header>
            <Accordion.Trigger>Fees</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>No account fees.</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Breadcrumb](../breadcrumb.md) — Semantic trail of links ending in the current page.
- [Collapsible](../collapsible.md) — Single disclosure region with an explicit trigger and content.
- [Pagination](../pagination.md) — Page navigation with ellipsis, previous, and next controls.
- [Tabs](../tabs.md) — Tab list and panels with string identity and manual or automatic activation.
