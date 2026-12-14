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
    description: Overview, Orders, and Settings tabs with a thin underline for the selected tab.
  - id: manual
    title: Manual activation
    description: Arrow keys move focus only; Enter or Space changes the panel.
  - id: states
    title: State comparison
    description: Selected, unselected, disabled, and no-default-selection behavior.
  - id: controlled
    title: Controlled switching
    description: External state drives the current tab and repeated clicks stay stable.
  - id: vertical
    title: Vertical tabs
    description: A vertical tab list in a 200px detail column with a direction-aware marker.
  - id: many
    title: Many tabs in a narrow container
    description: Ten tabs, including a long English label, scroll inside the strip without squeezing content.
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
    - .x-tabs
    - .x-tabs-content
    - .x-tabs-list
    - .x-tabs-trigger
  dataAttributes:
    - data-state
    - data-disabled
    - data-orientation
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

The tab row uses `--x-nav-row-height` and shares its text axis with Panel.Header. Selection is stronger text plus a thin underline (a start-edge line when vertical); hover uses only a muted fill. The focus ring and the selection marker stay independent, and switching never changes row height or adjacent tab width.

## Usage

```tsx
import { Tabs } from '@xunserver/xui'

<Tabs.Root defaultValue="overview">
  <Tabs.List><Tabs.Trigger value="overview">Overview</Tabs.Trigger></Tabs.List>
  <Tabs.Content value="overview">Positions</Tabs.Content>
</Tabs.Root>
```

With many tabs or a narrow container, the strip scrolls inside its own bounds instead of squeezing the content or adding an overflow-menu API.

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

- `.x-tabs`
- `.x-tabs-content`
- `.x-tabs-list`
- `.x-tabs-trigger`

**Data attributes**

- `data-disabled`
- `data-orientation`
- `data-state`

**CSS variables**

- `--tabs-list-bg`
- `--tabs-trigger-active-bg`
- `--tabs-trigger-fg`

## Examples

### Basic usage

Overview, Orders, and Settings tabs with a thin underline for the selected tab.

Published source: [`docs/examples/tabs/basic.tsx`](../examples/tabs/basic.tsx).

```tsx
import { Tabs } from '@xunserver/xui'

export default function TabsBasic() {
  return (
    <div data-testid="example-tabs-basic">
      <Tabs.Root defaultValue="overview">
        <Tabs.List aria-label="Strategy views">
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="orders">Orders</Tabs.Trigger>
          <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">Positions and exposure.</Tabs.Content>
        <Tabs.Content value="orders">Working and filled orders.</Tabs.Content>
        <Tabs.Content value="settings">Execution preferences.</Tabs.Content>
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

### State comparison

Selected, unselected, disabled, and no-default-selection behavior.

Published source: [`docs/examples/tabs/states.tsx`](../examples/tabs/states.tsx).

```tsx
import { Tabs } from '@xunserver/xui'

export default function TabsStates() {
  return (
    <div data-testid="example-tabs-states" style={{ display: 'grid', gap: 20 }}>
      <Tabs.Root defaultValue="overview">
        <Tabs.List aria-label="Tab states">
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="activity">Activity</Tabs.Trigger>
          <Tabs.Trigger value="disabled" disabled>
            Disabled
          </Tabs.Trigger>
          <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">Overview panel.</Tabs.Content>
        <Tabs.Content value="activity">Activity panel.</Tabs.Content>
        <Tabs.Content value="disabled">Disabled panel.</Tabs.Content>
        <Tabs.Content value="settings">Settings panel.</Tabs.Content>
      </Tabs.Root>

      <Tabs.Root>
        <Tabs.List aria-label="Tabs without a default value">
          <Tabs.Trigger value="one">One</Tabs.Trigger>
          <Tabs.Trigger value="two">Two</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="one">First panel.</Tabs.Content>
        <Tabs.Content value="two">Second panel.</Tabs.Content>
      </Tabs.Root>
    </div>
  )
}
```

### Controlled switching

External state drives the current tab and repeated clicks stay stable.

Published source: [`docs/examples/tabs/controlled.tsx`](../examples/tabs/controlled.tsx).

```tsx
import { useState } from 'react'
import { Button, Tabs } from '@xunserver/xui'

export default function TabsControlled() {
  const [value, setValue] = useState('overview')
  return (
    <div data-testid="example-tabs-controlled" style={{ display: 'grid', gap: 12 }}>
      <Tabs.Root value={value} onValueChange={setValue}>
        <Tabs.List aria-label="Controlled tabs">
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="orders">Orders</Tabs.Trigger>
          <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">Overview panel.</Tabs.Content>
        <Tabs.Content value="orders">Orders panel.</Tabs.Content>
        <Tabs.Content value="settings">Settings panel.</Tabs.Content>
      </Tabs.Root>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button size="sm" variant="outline" onClick={() => setValue('orders')}>
          Select orders
        </Button>
        <Button size="sm" variant="outline" onClick={() => setValue('overview')}>
          Select overview
        </Button>
      </div>
      <p data-testid="example-tabs-controlled-value">Selected: {value}</p>
    </div>
  )
}
```

### Vertical tabs

A vertical tab list in a 200px detail column with a direction-aware marker.

Published source: [`docs/examples/tabs/vertical.tsx`](../examples/tabs/vertical.tsx).

```tsx
import { Tabs } from '@xunserver/xui'

export default function TabsVertical() {
  return (
    <div data-testid="example-tabs-vertical" style={{ maxWidth: 360 }}>
      <Tabs.Root defaultValue="summary" orientation="vertical">
        <Tabs.List aria-label="Detail sections" style={{ width: 200 }}>
          <Tabs.Trigger value="summary">Summary</Tabs.Trigger>
          <Tabs.Trigger value="execution">Execution</Tabs.Trigger>
          <Tabs.Trigger value="permissions">Permissions</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="summary">Strategy summary and exposure.</Tabs.Content>
        <Tabs.Content value="execution">Execution parameters.</Tabs.Content>
        <Tabs.Content value="permissions">Access and permissions.</Tabs.Content>
      </Tabs.Root>
    </div>
  )
}
```

### Many tabs in a narrow container

Ten tabs, including a long English label, scroll inside the strip without squeezing content.

Published source: [`docs/examples/tabs/many.tsx`](../examples/tabs/many.tsx).

```tsx
import { Tabs } from '@xunserver/xui'

const labels = [
  'Overview',
  'Orders',
  'Settings',
  'Advanced execution parameters and risk controls',
  'Audit log',
  'Allocations',
  'Fills',
  'Positions',
  'Reconciliation',
  'Reports',
]

export default function TabsMany() {
  return (
    <div data-testid="example-tabs-many" style={{ maxWidth: 360, minWidth: 0 }}>
      <Tabs.Root defaultValue="overview">
        <Tabs.List aria-label="Many tabs">
          {labels.map((label, index) => (
            <Tabs.Trigger key={label} value={index === 0 ? 'overview' : `tab-${index}`}>
              {label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {labels.map((label, index) => (
          <Tabs.Content key={label} value={index === 0 ? 'overview' : `tab-${index}`}>
            {label} panel.
          </Tabs.Content>
        ))}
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
