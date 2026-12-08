---
name: "Alert"
slug: "alert"
category: "feedback"
package: "@xui/react"
importPath: "@xui/react/alert"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Inline status message with five tones and an optional action."
parts:
  - name: "Alert.Root"
    props: "AlertRootProps"
    element: "div"
  - name: "Alert.Title"
    props: "AlertTitleProps"
    element: "p"
  - name: "Alert.Description"
    props: "AlertDescriptionProps"
    element: "p"
  - name: "Alert.Action"
    props: "AlertActionProps"
    element: "div"
examples:
  - id: "basic"
  - id: "tones"
propDefaults: 
  tone: "neutral"
a11y:
  keyboard:
    - "An action inside Alert is a normal focusable control."
  notes:
    - "Alert is inline content; use Toast for transient notifications."
theming:
  classes:
    - ".xui-alert"
    - ".xui-alert-action"
    - ".xui-alert-description"
    - ".xui-alert-title"
  dataAttributes:
    - "data-tone"
  cssVariables:
    - "--alert-bg"
    - "--alert-border"
    - "--alert-dialog-bg"
    - "--alert-dialog-border"
related:
  - "toast"
  - "progress"
  - "spinner"
  - "skeleton"
---

## Overview

Alert keeps a status message in the page flow. Tones are neutral, info, success, warning, and danger.

## Usage

```tsx
import { Alert } from '@xui/react'

<Alert.Root tone="warning">
  <Alert.Title>Session expiring</Alert.Title>
  <Alert.Description>Your session ends in five minutes.</Alert.Description>
</Alert.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/alert`. Only components that own browser state need a client boundary.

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
