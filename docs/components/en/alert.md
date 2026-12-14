---
name: Alert
slug: alert
category: feedback
package: "@xunserver/xui"
importPath: "@xunserver/xui/alert"
stability: stable
since: 1.0.0-rc.0
summary: Inline status message with five tones and an optional action.
parts:
  - name: Alert.Root
    props: AlertRootProps
    element: div
  - name: Alert.Title
    props: AlertTitleProps
    element: p
  - name: Alert.Description
    props: AlertDescriptionProps
    element: p
  - name: Alert.Action
    props: AlertActionProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Show an inline status message with a title and description.
  - id: tones
    title: Tones
    description: Use tones to distinguish info, success, warning, danger, and neutral messages.
  - id: error
    title: Error with an action
    description: Explain the cause in a danger alert and offer one clear next action.
  - id: long
    title: Long copy and narrow containers
    description: Let long descriptions wrap in a narrow container without actions covering the text.
propDefaults:
  tone: neutral
a11y:
  keyboard:
    - keys: Tab
      description: Focus the alert action in normal tab order.
  notes:
    - Use appropriate live-region semantics for urgent messages; ordinary explanations should not steal focus.
theming:
  classes:
    - .x-alert
    - .x-alert-action
    - .x-alert-description
    - .x-alert-title
  dataAttributes:
    - data-tone
  cssVariables:
    - --alert-accent
    - --alert-bg
    - --alert-border
    - --alert-dialog-bg
    - --alert-dialog-border
related:
  - toast
  - progress
  - spinner
  - skeleton
whenToUse:
  - Use for inline status, warnings, or explanations that should stay visible without interrupting the task.
  - Use the five tones to distinguish info, success, warning, danger, and neutral messages.
  - Use when the message needs one clear action such as retry or view details.
notes:
  - Use Toast for transient feedback and AlertDialog when the user must confirm an error; do not substitute Alert.
  - Alert is inline and does not dismiss itself; the application provides a close control when needed.
  - Reserve danger for real risk, not ordinary emphasis.
  - Actions inside Alert remain normal focusable controls; do not nest another interactive region.
keywords:
  - alert
  - banner
  - inline message
  - tone
---

## Overview

Alert keeps a status message in the page flow. Tones are neutral, info, success, warning, and danger.

## Usage

```tsx
import { Alert } from '@xunserver/xui'

<Alert.Root tone="warning">
  <Alert.Title>Session expiring</Alert.Title>
  <Alert.Description>Your session ends in five minutes.</Alert.Description>
</Alert.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/alert`. Only components that own browser state need a client boundary.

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
