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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
