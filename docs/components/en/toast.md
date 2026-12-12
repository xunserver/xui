---
name: Toast
slug: toast
category: feedback
package: "@xunserver/xui"
importPath: "@xunserver/xui/toast"
stability: stable
since: 1.0.0-rc.0
summary: Transient notification queue owned by Toast.Provider.
parts:
  - name: Toast.Provider
    props: ToastProviderProps
    element: div
  - name: Toast.Viewport
    props: ToastViewportProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Show a notification with a title and description through useToast.
  - id: tones
    title: Four tones
    description: Use info, success, warning, and danger tones to convey urgency.
  - id: queue
    title: Queue and long text
    description: Push three notifications with a limit of two to verify FIFO eviction and wrapping long text.
  - id: container
    title: Custom container
    description: Mount the notification viewport into an application-provided container.
propDefaults: {}
a11y:
  keyboard:
    - keys: No focus movement
      description: Toast content is announced, but focus does not move into it.
  notes:
    - Do not put required controls only inside a toast; focus does not move into it automatically.
theming:
  classes:
    - .x-toast
    - .x-toast-close
    - .x-toast-content
    - .x-toast-description
    - .x-toast-title
    - .x-toast-viewport
  dataAttributes:
    - data-state
    - data-tone
  cssVariables:
    - --toast-accent
    - --toast-bg
    - --toast-border
related:
  - alert
  - progress
  - spinner
  - skeleton
whenToUse:
  - Use for short, non-blocking feedback after an action, such as "Saved".
  - Use when a title, description, and optional action should appear without interrupting the current task.
  - Use when a global provider should own the notification queue and viewport.
notes:
  - Use Alert or AlertDialog for errors that need immediate attention or confirmation, not a toast that disappears.
  - Do not make a toast the only carrier of critical information; it may be announced late or ignored.
  - The application decides where the provider sits; do not create a client toast directly in a server component.
  - Avoid high-frequency duplicate toasts; merge or throttle messages of the same kind.
keywords:
  - toast
  - notification
  - snackbar
---

## Overview

Toast shows short-lived notifications. Toast.Provider owns the queue and useToast adds entries.

## Usage

```tsx
import { Toast, useToast } from '@xunserver/xui'

<Toast.Provider>
  <Toast.Viewport />
</Toast.Provider>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/toast`. Only components that own browser state need a client boundary.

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
