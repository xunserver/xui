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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
