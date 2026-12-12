---
name: EmptyState
slug: empty-state
category: feedback
package: "@xunserver/xui"
importPath: "@xunserver/xui/empty-state"
stability: stable
since: 1.0.0-rc.0
summary: Empty result composition with title, description, and actions.
parts:
  - name: EmptyState.Root
    props: EmptyStateRootProps
    element: div
  - name: EmptyState.Title
    props: EmptyStateTitleProps
    element: h2
  - name: EmptyState.Description
    props: EmptyStateDescriptionProps
    element: p
  - name: EmptyState.Actions
    props: EmptyStateActionsProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Explain why the result is empty and offer one next step.
  - id: with-icon
    title: Icon and multiple actions
    description: Reinforce the empty state with an icon and offer clear filters and new order actions.
  - id: search
    title: No search results
    description: Explain the empty result and offer a real clear-filters action.
  - id: no-permission
    title: No permission
    description: Use permission copy without inventing an authorization action.
propDefaults: {}
a11y:
  keyboard:
    - keys: Tab
      description: Focus empty-state actions in normal tab order.
  notes:
    - The empty-state title should state that there are no results; actions use normal button or link semantics.
theming:
  classes:
    - .x-empty-state
    - .x-empty-state-actions
    - .x-empty-state-description
    - .x-empty-state-title
  dataAttributes: []
  cssVariables:
    - --empty-state-fg
related:
  - alert
  - toast
  - progress
  - spinner
whenToUse:
  - Use when a list, search, or data region has no results and needs an explanation.
  - Use when users need a clear next step such as create, clear filters, or retry.
  - Use to distinguish empty from loading and error states.
notes:
  - Do not use EmptyState for loading; use Skeleton or Spinner.
  - Use an error message or Alert when a request fails and explain the cause.
  - Empty states are not marketing space; keep the copy short and direct.
  - Only offer actions that can actually resolve the state.
keywords:
  - empty state
  - no results
  - placeholder
---

## Overview

EmptyState replaces an empty table or list with an explanation and next action.

## Usage

```tsx
import { EmptyState } from '@xunserver/xui'

<EmptyState.Root>
  <EmptyState.Title>No positions</EmptyState.Title>
  <EmptyState.Description>Open a position to begin.</EmptyState.Description>
</EmptyState.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/empty-state`. Only components that own browser state need a client boundary.

## Props

### `EmptyState.Root`

Props type: `EmptyStateRootProps`. Renders `<div>`.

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

### `EmptyState.Title`

Props type: `EmptyStateTitleProps`. Renders `<h2>`.

No component-specific props. It accepts the native props listed below.

#### Native `<h2>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `children` | Element children. |

### `EmptyState.Description`

Props type: `EmptyStateDescriptionProps`. Renders `<p>`.

No component-specific props. It accepts the native props listed below.

#### Native `<p>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `children` | Element children. |

### `EmptyState.Actions`

Props type: `EmptyStateActionsProps`. Renders `<div>`.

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

- **Tab**: Focus empty-state actions in normal tab order.

**Notes**

- The empty-state title should state that there are no results; actions use normal button or link semantics.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-empty-state`
- `.x-empty-state-actions`
- `.x-empty-state-description`
- `.x-empty-state-title`

**Data attributes**

_None._

**CSS variables**

- `--empty-state-fg`

## Examples

### Basic usage

Explain why the result is empty and offer one next step.

Published source: [`docs/examples/empty-state/basic.tsx`](../examples/empty-state/basic.tsx).

```tsx
import { Button, EmptyState } from '@xunserver/xui'

export default function EmptyStateBasic() {
  return (
    <div data-testid="example-empty-state-basic">
      <EmptyState.Root>
        <EmptyState.Title>No positions</EmptyState.Title>
        <EmptyState.Description>Open a position to begin.</EmptyState.Description>
        <EmptyState.Actions>
          <Button size="sm">New order</Button>
        </EmptyState.Actions>
      </EmptyState.Root>
    </div>
  )
}
```

### Icon and multiple actions

Reinforce the empty state with an icon and offer clear filters and new order actions.

Published source: [`docs/examples/empty-state/with-icon.tsx`](../examples/empty-state/with-icon.tsx).

```tsx
import { Button, EmptyState } from '@xunserver/xui'

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.4 15.4 4.1 4.1" strokeLinecap="round" />
    </svg>
  )
}

export default function EmptyStateWithIcon() {
  return (
    <div data-testid="example-empty-state-with-icon">
      <EmptyState.Root>
        <SearchIcon />
        <EmptyState.Title>No matching orders</EmptyState.Title>
        <EmptyState.Description>
          No orders match the current symbol and status filters.
        </EmptyState.Description>
        <EmptyState.Actions>
          <Button size="sm">Clear filters</Button>
          <Button size="sm" variant="outline">
            New order
          </Button>
        </EmptyState.Actions>
      </EmptyState.Root>
    </div>
  )
}
```

### No search results

Explain the empty result and offer a real clear-filters action.

Published source: [`docs/examples/empty-state/search.tsx`](../examples/empty-state/search.tsx).

```tsx
import { Button, EmptyState } from '@xunserver/xui'

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.4 15.4 4.1 4.1" strokeLinecap="round" />
    </svg>
  )
}

export default function EmptyStateSearch() {
  return (
    <div data-testid="example-empty-state-search">
      <EmptyState.Root>
        <SearchIcon />
        <EmptyState.Title>No matching results</EmptyState.Title>
        <EmptyState.Description>Try another keyword or clear the filter.</EmptyState.Description>
        <EmptyState.Actions>
          <Button size="sm">Clear filters</Button>
        </EmptyState.Actions>
      </EmptyState.Root>
    </div>
  )
}
```

### No permission

Use permission copy without inventing an authorization action.

Published source: [`docs/examples/empty-state/no-permission.tsx`](../examples/empty-state/no-permission.tsx).

```tsx
import { EmptyState } from '@xunserver/xui'

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  )
}

export default function EmptyStateNoPermission() {
  return (
    <div data-testid="example-empty-state-no-permission">
      <EmptyState.Root>
        <LockIcon />
        <EmptyState.Title>You do not have access</EmptyState.Title>
        <EmptyState.Description>
          Ask a workspace owner for permission to view these records.
        </EmptyState.Description>
      </EmptyState.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Alert](../alert.md) — Inline status message with five tones and an optional action.
- [Progress](../progress.md) — Determinate or indeterminate progress indicator.
- [Spinner](../spinner.md) — Compact loading indicator with an accessible label.
- [Toast](../toast.md) — Transient notification queue owned by Toast.Provider.
