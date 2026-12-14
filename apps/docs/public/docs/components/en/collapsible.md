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

### `Collapsible.Root`

Props type: `CollapsibleRootProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `open` | Controlled open state. | `boolean` | — |
| `defaultOpen` | Initial open state for uncontrolled usage. | `boolean` | — |
| `onOpenChange` | Called with the next open state. | `((open: boolean) => void)` | — |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |
| `className` | Additional class names applied to the element. | `string` | — |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

### `Collapsible.Trigger`

Props type: `CollapsibleTriggerProps`. Renders `<button>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `render` | Element used to render the component instead of its default element. | `ReactElement<Record<string, unknown>>` | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

### `Collapsible.Indicator`

Props type: `CollapsibleIndicatorProps`. Renders `<span>`.

No component-specific props. It accepts the native props listed below.

#### Native `<span>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `style` | Inline styles. |
| `children` | Element children. |

### `Collapsible.Content`

Props type: `CollapsibleContentProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `keepMounted` | Keeps the content mounted while it is closed. | `boolean` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Enter / Space**: Expand or collapse the region.

**Notes**

- The trigger is associated with the region through aria-expanded and aria-controls.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-collapsible`
- `.x-collapsible-content`
- `.x-collapsible-indicator`
- `.x-collapsible-trigger`

**Data attributes**

- `data-disabled`
- `data-state`

**CSS variables**

- `--collapsible-trigger-hover-bg`

## Examples

### Basic usage

A collapsed "Advanced options" region that reveals three fields.

Published source: [`docs/examples/collapsible/basic.tsx`](../examples/collapsible/basic.tsx).

```tsx
import { Collapsible, Field, Input } from '@xunserver/xui'

export default function CollapsibleBasic() {
  return (
    <div data-testid="example-collapsible-basic" style={{ width: '100%', maxWidth: 520 }}>
      <Collapsible.Root>
        <Collapsible.Trigger>
          <span>Advanced options</span>
          <Collapsible.Indicator />
        </Collapsible.Trigger>
        <Collapsible.Content>
          <div style={{ display: 'grid', gap: 12 }}>
            <Field.Root>
              <Field.Label>Timeout</Field.Label>
              <Input defaultValue="30" inputMode="numeric" />
            </Field.Root>
            <Field.Root>
              <Field.Label>Retry limit</Field.Label>
              <Input defaultValue="3" inputMode="numeric" />
            </Field.Root>
            <Field.Root>
              <Field.Label>Notes</Field.Label>
              <Input placeholder="Optional execution notes" />
            </Field.Root>
          </div>
        </Collapsible.Content>
      </Collapsible.Root>
    </div>
  )
}
```

### Keep mounted

keepMounted preserves the input value after the region closes.

Published source: [`docs/examples/collapsible/keep-mounted.tsx`](../examples/collapsible/keep-mounted.tsx).

```tsx
import { useState } from 'react'
import { Button, Collapsible, Field, Input } from '@xunserver/xui'

export default function CollapsibleKeepMounted() {
  const [open, setOpen] = useState(false)
  return (
    <div data-testid="example-collapsible-keep-mounted" style={{ width: '100%', maxWidth: 520 }}>
      <Collapsible.Root open={open} onOpenChange={setOpen}>
        <Collapsible.Trigger>
          <span>Advanced options</span>
          <Collapsible.Indicator />
        </Collapsible.Trigger>
        <Collapsible.Content keepMounted>
          <Field.Root>
            <Field.Label>Reference</Field.Label>
            <Input data-testid="example-collapsible-input" defaultValue="example" />
            <Field.Description>
              The value stays mounted while the region is closed.
            </Field.Description>
          </Field.Root>
        </Collapsible.Content>
      </Collapsible.Root>
      <Button
        size="sm"
        variant="outline"
        data-testid="example-collapsible-external"
        onClick={() => setOpen((current) => !current)}
      >
        Toggle externally
      </Button>
    </div>
  )
}
```

### Several independent regions in one panel

Three Collapsible regions in one Panel expand independently.

Published source: [`docs/examples/collapsible/independent.tsx`](../examples/collapsible/independent.tsx).

```tsx
import { Collapsible, Panel } from '@xunserver/xui'

const regions = ['Venue routing', 'Rate limits', 'Audit trail']

export default function CollapsibleIndependent() {
  return (
    <div data-testid="example-collapsible-independent" style={{ maxWidth: 360 }}>
      <Panel.Root>
        <Panel.Header>Advanced details</Panel.Header>
        <Panel.Body>
          <div style={{ display: 'grid', gap: 8 }}>
            {regions.map((region) => (
              <Collapsible.Root key={region}>
                <Collapsible.Trigger>
                  <span>{region}</span>
                  <Collapsible.Indicator />
                </Collapsible.Trigger>
                <Collapsible.Content>
                  {region} settings are independent of the other regions.
                </Collapsible.Content>
              </Collapsible.Root>
            ))}
          </div>
        </Panel.Body>
      </Panel.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Accordion](../accordion.md) — Disclosure list with single or multiple expanded items.
- [Breadcrumb](../breadcrumb.md) — Semantic trail of links ending in the current page.
- [Pagination](../pagination.md) — Page navigation with ellipsis, previous, and next controls.
- [Tabs](../tabs.md) — Tab list and panels with string identity and manual or automatic activation.
