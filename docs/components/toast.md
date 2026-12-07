---
name: "Toast"
slug: "toast"
category: "feedback"
package: "@xui/react"
importPath: "@xui/react/toast"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Transient notification queue owned by Toast.Provider."
parts:
  - name: "Toast.Provider"
    props: "ToastProviderProps"
    element: "div"
  - name: "Toast.Viewport"
    props: "ToastViewportProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Toast content is announced; focus does not move into a toast."
  notes:
    - "Use useToast to show notifications. The application owns where the provider sits."
theming:
  classes:
    - ".xui-toast"
    - ".xui-toast-close"
    - ".xui-toast-content"
    - ".xui-toast-description"
    - ".xui-toast-title"
    - ".xui-toast-viewport"
  dataAttributes:
    - "data-state"
    - "data-tone"
  cssVariables:
    - "--toast-bg"
    - "--toast-border"
related:
  - "alert"
  - "progress"
  - "spinner"
  - "skeleton"
---

## Overview

Toast shows short-lived notifications. Toast.Provider owns the queue and useToast adds entries.

## Usage

```tsx
import { Toast, useToast } from '@xui/react'

<Toast.Provider>
  <Toast.Viewport />
</Toast.Provider>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/toast`. Only components that own browser state need a client boundary.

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
