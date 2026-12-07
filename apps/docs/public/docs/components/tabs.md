---
name: "Tabs"
slug: "tabs"
category: "navigation"
package: "@xui/react"
importPath: "@xui/react/tabs"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Tab list and panels with string identity and manual or automatic activation."
parts:
  - name: "Tabs.Root"
    props: "TabsRootProps"
    element: "div"
  - name: "Tabs.List"
    props: "TabsListProps"
    element: "div"
  - name: "Tabs.Trigger"
    props: "TabsTriggerProps"
    element: "button"
  - name: "Tabs.Content"
    props: "TabsContentProps"
    element: "div"
examples:
  - id: "basic"
  - id: "manual"
propDefaults: {}
a11y:
  keyboard:
    - "Arrow keys move between tabs; activation follows the activationMode."
  notes:
    - "Tabs use string values and do not select a tab implicitly. Tabs are not a router."
theming:
  classes:
    - ".xui-tabs"
    - ".xui-tabs-content"
    - ".xui-tabs-list"
    - ".xui-tabs-trigger"
  dataAttributes: []
  cssVariables:
    - "--tabs-list-bg"
    - "--tabs-trigger-active-bg"
    - "--tabs-trigger-fg"
related:
  - "accordion"
  - "collapsible"
  - "breadcrumb"
  - "pagination"
---

## Overview

Tabs switch between panels by string value. Nothing is selected until a value or defaultValue is supplied.

## Usage

```tsx
import { Tabs } from '@xui/react'

<Tabs.Root defaultValue="overview">
  <Tabs.List><Tabs.Trigger value="overview">Overview</Tabs.Trigger></Tabs.List>
  <Tabs.Content value="overview">Positions</Tabs.Content>
</Tabs.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/tabs`. Only components that own browser state need a client boundary.

## Props

### `Tabs.Root`

Props type: `TabsRootProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `value` | `string` | yes | — |
| `defaultValue` | `string` | yes | — |
| `onValueChange` | `((value: string) => void)` | yes | — |
| `orientation` | `'horizontal' \| 'vertical'` | yes | — |
| `activationMode` | `'automatic' \| 'manual'` | yes | — |
| `className` | `string` | yes | — |
| `children` | `ReactNode` | yes | — |

### `Tabs.List`

Props type: `TabsListProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `wrapFocus` | `boolean` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `Tabs.Trigger`

Props type: `TabsTriggerProps`. Renders `<button>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `value` | `string` | no | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

### `Tabs.Content`

Props type: `TabsContentProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `value` | `string` | no | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- Arrow keys move between tabs; activation follows the activationMode.

**Notes**

- Tabs use string values and do not select a tab implicitly. Tabs are not a router.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-tabs`
- `.xui-tabs-content`
- `.xui-tabs-list`
- `.xui-tabs-trigger`

**Data attributes**

_None._

**CSS variables**

- `--tabs-list-bg`
- `--tabs-trigger-active-bg`
- `--tabs-trigger-fg`

## Examples

### `basic`

Published source: [`docs/examples/tabs/basic.tsx`](../examples/tabs/basic.tsx).

```tsx
import { Tabs } from '@xui/react'

export default function TabsBasic() {
  return (
    <div data-testid="example-tabs-basic">
      <Tabs.Root defaultValue="overview">
        <Tabs.List>
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="activity">Activity</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">Positions and exposure.</Tabs.Content>
        <Tabs.Content value="activity">Recent fills.</Tabs.Content>
      </Tabs.Root>
    </div>
  )
}
```

### `manual`

Published source: [`docs/examples/tabs/manual.tsx`](../examples/tabs/manual.tsx).

```tsx
import { Tabs } from '@xui/react'

export default function TabsManual() {
  return (
    <div data-testid="example-tabs-manual">
      <Tabs.Root defaultValue="overview" activationMode="manual">
        <Tabs.List aria-label="Position views">
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="activity">Activity</Tabs.Trigger>
          <Tabs.Trigger value="orders">Orders</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">Positions and exposure.</Tabs.Content>
        <Tabs.Content value="activity">Recent fills.</Tabs.Content>
        <Tabs.Content value="orders">Working orders.</Tabs.Content>
      </Tabs.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Accordion](./accordion.md) — Disclosure list with single or multiple expanded items.
- [Breadcrumb](./breadcrumb.md) — Semantic trail of links ending in the current page.
- [Collapsible](./collapsible.md) — Single disclosure region with an explicit trigger and content.
- [Pagination](./pagination.md) — Page navigation with ellipsis, previous, and next controls.
