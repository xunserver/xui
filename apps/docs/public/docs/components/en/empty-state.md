---
name: "EmptyState"
slug: "empty-state"
category: "feedback"
package: "@xui/react"
importPath: "@xui/react/empty-state"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Empty result composition with title, description, and actions."
parts:
  - name: "EmptyState.Root"
    props: "EmptyStateRootProps"
    element: "div"
  - name: "EmptyState.Title"
    props: "EmptyStateTitleProps"
    element: "h2"
  - name: "EmptyState.Description"
    props: "EmptyStateDescriptionProps"
    element: "p"
  - name: "EmptyState.Actions"
    props: "EmptyStateActionsProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Actions are normal focusable controls."
  notes:
    - "EmptyState explains why content is absent and what to do next."
theming:
  classes:
    - ".xui-empty-state"
    - ".xui-empty-state-actions"
    - ".xui-empty-state-description"
    - ".xui-empty-state-title"
  dataAttributes: []
  cssVariables:
    - "--empty-state-fg"
related:
  - "alert"
  - "toast"
  - "progress"
  - "spinner"
---

## Overview

EmptyState replaces an empty table or list with an explanation and next action.

## Usage

```tsx
import { EmptyState } from '@xui/react'

<EmptyState.Root>
  <EmptyState.Title>No positions</EmptyState.Title>
  <EmptyState.Description>Open a position to begin.</EmptyState.Description>
</EmptyState.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/empty-state`. Only components that own browser state need a client boundary.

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

- **Actions are normal focusable controls.**: Actions are normal focusable controls.

**Notes**

- EmptyState explains why content is absent and what to do next.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-empty-state`
- `.xui-empty-state-actions`
- `.xui-empty-state-description`
- `.xui-empty-state-title`

**Data attributes**

_None._

**CSS variables**

- `--empty-state-fg`

## Examples

### basic

Published source: [`docs/examples/empty-state/basic.tsx`](../examples/empty-state/basic.tsx).

```tsx
import { Button, EmptyState } from '@xui/react'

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

## Related

Related components are listed on the component page.

- [Alert](../alert.md) — Inline status message with five tones and an optional action.
- [Progress](../progress.md) — Determinate or indeterminate progress indicator.
- [Spinner](../spinner.md) — Compact loading indicator with an accessible label.
- [Toast](../toast.md) — Transient notification queue owned by Toast.Provider.
