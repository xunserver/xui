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

### `Accordion.Root (single)`

Props type: `AccordionSingleRootProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `selectionMode` | `'single'` | no | — |
| `allowCollapse` | `boolean` | yes | — |
| `value` | `string` | yes | — |
| `defaultValue` | `string` | yes | — |
| `onValueChange` | `((value: string) => void)` | yes | — |
| `disabled` | `boolean` | yes | — |
| `orientation` | `'horizontal' \| 'vertical'` | yes | — |
| `className` | `string` | yes | — |
| `children` | `ReactNode` | yes | — |

### `Accordion.Root (multiple)`

Props type: `AccordionMultipleRootProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `selectionMode` | `'multiple'` | no | — |
| `value` | `string[]` | yes | — |
| `defaultValue` | `string[]` | yes | — |
| `onValueChange` | `((value: string[]) => void)` | yes | — |
| `disabled` | `boolean` | yes | — |
| `orientation` | `'horizontal' \| 'vertical'` | yes | — |
| `className` | `string` | yes | — |
| `children` | `ReactNode` | yes | — |

### `Accordion.Item`

Props type: `AccordionItemProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `value` | `string` | no | — |
| `disabled` | `boolean` | yes | — |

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

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `render` | `ReactElement<Record<string, unknown>>` | yes | — |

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

- Enter and Space expand; Arrow keys move between headers.

**Notes**

- selectionMode chooses single or multiple. Single mode can allow collapse.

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

### `basic`

Published source: [`docs/examples/accordion/basic.tsx`](../examples/accordion/basic.tsx).

```tsx
import { Accordion } from '@xui/react'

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

### `multiple`

Published source: [`docs/examples/accordion/multiple.tsx`](../examples/accordion/multiple.tsx).

```tsx
import { Accordion } from '@xui/react'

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

- [Breadcrumb](./breadcrumb.md) — Semantic trail of links ending in the current page.
- [Collapsible](./collapsible.md) — Single disclosure region with an explicit trigger and content.
- [Pagination](./pagination.md) — Page navigation with ellipsis, previous, and next controls.
- [Tabs](./tabs.md) — Tab list and panels with string identity and manual or automatic activation.
