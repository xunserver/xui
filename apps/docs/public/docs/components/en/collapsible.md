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
  - collapsible
  - disclosure
  - toggle region
---

## Overview

Collapsible is one expandable region. Use Accordion when several sections share one selection model.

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

- `.xui-collapsible`
- `.xui-collapsible-content`
- `.xui-collapsible-indicator`
- `.xui-collapsible-trigger`

**Data attributes**

_None._

**CSS variables**

- `--collapsible-trigger-hover-bg`

## Examples

### Basic usage

Use one trigger to expand or collapse a region.

Published source: [`docs/examples/collapsible/basic.tsx`](../examples/collapsible/basic.tsx).

```tsx
import { Collapsible } from '@xunserver/xui'

export default function CollapsibleBasic() {
  return (
    <div data-testid="example-collapsible-basic">
      <Collapsible.Root defaultOpen>
        <Collapsible.Trigger>
          Details
          <Collapsible.Indicator>+</Collapsible.Indicator>
        </Collapsible.Trigger>
        <Collapsible.Content>Position details and fees.</Collapsible.Content>
      </Collapsible.Root>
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
