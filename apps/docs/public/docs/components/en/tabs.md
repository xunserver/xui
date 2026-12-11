---
name: Tabs
slug: tabs
category: navigation
package: "@xunserver/xui"
importPath: "@xunserver/xui/tabs"
stability: stable
since: 1.0.0-rc.0
summary: Tab list and panels with string identity and manual or automatic activation.
parts:
  - name: Tabs.Root
    props: TabsRootProps
    element: div
  - name: Tabs.List
    props: TabsListProps
    element: div
  - name: Tabs.Trigger
    props: TabsTriggerProps
    element: button
  - name: Tabs.Content
    props: TabsContentProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Three tabs with matching panels identified by string values.
  - id: manual
    title: Manual activation
    description: Arrow keys move focus only; Enter or Space changes the panel.
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      description: Move focus between tabs.
    - keys: Enter / Space
      description: Activate the panel in manual activation mode.
    - keys: Home / End
      description: Move to the first or last tab.
  notes:
    - Tabs and panels are associated by stable string values; manual activation does not switch content on focus.
theming:
  classes:
    - .xui-tabs
    - .xui-tabs-content
    - .xui-tabs-list
    - .xui-tabs-trigger
  dataAttributes: []
  cssVariables:
    - --tabs-list-bg
    - --tabs-trigger-active-bg
    - --tabs-trigger-fg
related:
  - accordion
  - collapsible
  - breadcrumb
  - pagination
whenToUse:
  - Use to switch between mutually exclusive views in one context when users compare them frequently.
  - Use when the number of tabs is moderate and labels clearly distinguish the content.
  - Use manual activation for heavy panels where moving focus should not immediately switch content.
notes:
  - Tabs are not a router; the application should sync URL-driven navigation itself.
  - Tab values must be stable strings; do not use indexes as identity.
  - Use side navigation or Select when there are too many tabs to discover in a horizontal strip.
  - Every panel needs an explicit tab association; do not rely on visual position.
keywords:
  - tabs
  - tablist
  - panel
---

## Overview

Tabs switch between panels by string value. Nothing is selected until a value or defaultValue is supplied.

## Usage

```tsx
import { Tabs } from '@xunserver/xui'

<Tabs.Root defaultValue="overview">
  <Tabs.List><Tabs.Trigger value="overview">Overview</Tabs.Trigger></Tabs.List>
  <Tabs.Content value="overview">Positions</Tabs.Content>
</Tabs.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/tabs`. Only components that own browser state need a client boundary.

## Props

### `Tabs.Root`

Props type: `TabsRootProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `value` | Current value. | `string` | — |
| `defaultValue` | Initial value for uncontrolled usage. | `string` | — |
| `onValueChange` | Called with the next selected value. | `((value: string) => void)` | — |
| `orientation` | Layout orientation of the component. | `'horizontal' \| 'vertical'` | — |
| `activationMode` | Whether tabs activate on focus or on manual activation. | `'automatic' \| 'manual'` | — |
| `className` | Additional class names applied to the element. | `string` | — |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

### `Tabs.List`

Props type: `TabsListProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `wrapFocus` | Wraps keyboard focus from the last item to the first. | `boolean` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `Tabs.Trigger`

Props type: `TabsTriggerProps`. Renders `<button>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `value` | Current value. | `string` | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

### `Tabs.Content`

Props type: `TabsContentProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `value` | Current value. | `string` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Arrow keys**: Move focus between tabs.
- **Enter / Space**: Activate the panel in manual activation mode.
- **Home / End**: Move to the first or last tab.

**Notes**

- Tabs and panels are associated by stable string values; manual activation does not switch content on focus.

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

### Basic usage

Three tabs with matching panels identified by string values.

Published source: [`docs/examples/tabs/basic.tsx`](../examples/tabs/basic.tsx).

```tsx
import { Tabs } from '@xunserver/xui'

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

### Manual activation

Arrow keys move focus only; Enter or Space changes the panel.

Published source: [`docs/examples/tabs/manual.tsx`](../examples/tabs/manual.tsx).

```tsx
import { Tabs } from '@xunserver/xui'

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

- [Accordion](../accordion.md) — Disclosure list with single or multiple expanded items.
- [Breadcrumb](../breadcrumb.md) — Semantic trail of links ending in the current page.
- [Collapsible](../collapsible.md) — Single disclosure region with an explicit trigger and content.
- [Pagination](../pagination.md) — Page navigation with ellipsis, previous, and next controls.
