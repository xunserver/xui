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

- `.x-accordion`
- `.x-accordion-content`
- `.x-accordion-header`
- `.x-accordion-indicator`
- `.x-accordion-item`
- `.x-accordion-trigger`

**Data attributes**

- `data-disabled`
- `data-state`

**CSS variables**

- `--accordion-bg`
- `--accordion-trigger-hover-bg`

## Examples

### Basic usage

Single-open accordion with three settings sections and thin dividers instead of separate cards.

Published source: [`docs/examples/accordion/basic.tsx`](../examples/accordion/basic.tsx).

```tsx
import { Accordion } from '@xunserver/xui'

export default function AccordionBasic() {
  return (
    <div data-testid="example-accordion-basic" style={{ width: '100%', maxWidth: 520 }}>
      <Accordion.Root selectionMode="single" defaultValue="general">
        <Accordion.Item value="general">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>General</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Strategy name, owner, and description.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="execution">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Execution</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Order type, venue, and size.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="risk">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Risk limits</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Daily loss and exposure limits.</Accordion.Content>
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
    <div data-testid="example-accordion-multiple" style={{ width: '100%', maxWidth: 520 }}>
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

### State comparison

Open, closed, disabled, and allowCollapse behavior.

Published source: [`docs/examples/accordion/states.tsx`](../examples/accordion/states.tsx).

```tsx
import { Accordion } from '@xunserver/xui'

export default function AccordionStates() {
  return (
    <div data-testid="example-accordion-states" style={{ width: '100%', maxWidth: 520 }}>
      <Accordion.Root selectionMode="single" defaultValue="open" allowCollapse>
        <Accordion.Item value="open">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Open section</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>
            This section starts open. The indicator rotates but the title stays on the same axis.
          </Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="closed">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Closed section</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Closed content.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="disabled" disabled>
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Disabled section</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Disabled content.</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </div>
  )
}
```

### Settings content

Field, Input, Textarea, and Switch compose inside panels with stable titles and indicators.

Published source: [`docs/examples/accordion/settings.tsx`](../examples/accordion/settings.tsx).

```tsx
import { useState } from 'react'
import { Accordion, Field, Input, Switch, Textarea } from '@xunserver/xui'

export default function AccordionSettings() {
  // Accordion has no keepMounted API at the ce807e4 baseline; the application
  // owns the field state so closing and reopening a section preserves it.
  const [displayName, setDisplayName] = useState('Mean reversion')
  const [description, setDescription] = useState('Daily reversion strategy.')
  return (
    <div data-testid="example-accordion-settings" style={{ width: '100%', maxWidth: 520 }}>
      <Accordion.Root selectionMode="single" defaultValue="general" allowCollapse>
        <Accordion.Item value="general">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>General settings</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>
            <div style={{ display: 'grid', gap: 12 }}>
              <Field.Root>
                <Field.Label>Display name</Field.Label>
                <Input
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
              />
                <Field.Description>Shown in the strategy list.</Field.Description>
              </Field.Root>
              <Field.Root>
                <Field.Label>Description</Field.Label>
                <Textarea
                rows={3}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
              </Field.Root>
            </div>
          </Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="execution">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Execution parameters</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>
            <div style={{ display: 'grid', gap: 12 }}>
              <Field.Root>
                <Field.Label>Quantity</Field.Label>
                <Input defaultValue="120" inputMode="decimal" />
              </Field.Root>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Switch defaultChecked />
                <span>Auto refresh</span>
              </label>
            </div>
          </Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="risk">
          <Accordion.Header>
            <Accordion.Trigger>
              <span>Risk limits</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>
            <Field.Root>
              <Field.Label>Daily loss limit</Field.Label>
              <Input defaultValue="2,500.00" inputMode="decimal" />
              <Field.Description>Orders pause when the limit is reached.</Field.Description>
            </Field.Root>
          </Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </div>
  )
}
```

### Narrow container with long content

Ten groups with long titles and bodies scroll inside a 320px Panel.

Published source: [`docs/examples/accordion/dense.tsx`](../examples/accordion/dense.tsx).

```tsx
import { Accordion, Panel } from '@xunserver/xui'

const groups = Array.from({ length: 10 }, (_, index) => ({
  value: `group-${index + 1}`,
  title: `Group ${index + 1}: advanced execution parameters and risk controls`,
  body: `Long section content for group ${index + 1}. `.repeat(12),
}))

export default function AccordionDense() {
  return (
    <div data-testid="example-accordion-dense" style={{ maxWidth: 320, height: 260 }}>
      <Panel.Root style={{ height: '100%' }}>
        <Panel.Header>Dense sections</Panel.Header>
        <Panel.Body>
          <Accordion.Root selectionMode="single" defaultValue="group-1" allowCollapse>
            {groups.map((group) => (
              <Accordion.Item key={group.value} value={group.value}>
                <Accordion.Header>
                  <Accordion.Trigger>
                    <span>{group.title}</span>
                    <Accordion.Indicator />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content>{group.body}</Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </Panel.Body>
      </Panel.Root>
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
