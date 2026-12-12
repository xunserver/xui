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

### `Toast.Provider`

Props type: `ToastProviderProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `children` | Child content rendered inside the component. | `ReactNode` | — |
| `duration` | Visible duration in milliseconds before the notification dismisses. | `number` | — |
| `max` | Maximum selectable value. | `number` | — |
| `label` | Visible label text. | `string` | — |

### `Toast.Viewport`

Props type: `ToastViewportProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `container` | Element that receives the floating surface; defaults to the document body or the nearest modal. | `Element \| DocumentFragment \| null` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **No focus movement**: Toast content is announced, but focus does not move into it.

**Notes**

- Do not put required controls only inside a toast; focus does not move into it automatically.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-toast`
- `.x-toast-close`
- `.x-toast-content`
- `.x-toast-description`
- `.x-toast-title`
- `.x-toast-viewport`

**Data attributes**

- `data-state`
- `data-tone`

**CSS variables**

- `--toast-accent`
- `--toast-bg`
- `--toast-border`

## Examples

### Basic usage

Show a notification with a title and description through useToast.

Published source: [`docs/examples/toast/basic.tsx`](../examples/toast/basic.tsx).

```tsx
import { Button, useToast } from '@xunserver/xui'

function ToastTrigger() {
  const toast = useToast()
  return (
    <Button
      onClick={() =>
        toast.show({
          title: 'Saved',
          description: 'Your changes are stored.',
          tone: 'success',
        })
      }
    >
      Show toast
    </Button>
  )
}

export default function ToastBasic() {
  return (
    <div data-testid="example-toast-basic">
      <ToastTrigger />
    </div>
  )
}
```

### Four tones

Use info, success, warning, and danger tones to convey urgency.

Published source: [`docs/examples/toast/tones.tsx`](../examples/toast/tones.tsx).

```tsx
import { Button, useToast } from '@xunserver/xui'

const tones = [
  { tone: 'info', label: 'Info' },
  { tone: 'success', label: 'Success' },
  { tone: 'warning', label: 'Warning' },
  { tone: 'danger', label: 'Danger' },
] as const

function ToneButtons() {
  const toast = useToast()
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {tones.map(({ tone, label }) => (
        <Button
          key={tone}
          size="sm"
          variant="outline"
          onClick={() =>
            toast.show({
              title: `${label} notification`,
              description: `The ${tone} tone keeps its border and accent.`,
              tone,
            })
          }
        >
          {label}
        </Button>
      ))}
    </div>
  )
}

export default function ToastTones() {
  return (
    <div data-testid="example-toast-tones">
      <ToneButtons />
    </div>
  )
}
```

### Queue and long text

Push three notifications with a limit of two to verify FIFO eviction and wrapping long text.

Published source: [`docs/examples/toast/queue.tsx`](../examples/toast/queue.tsx).

```tsx
import { Button, Toast, useToast } from '@xunserver/xui'

function QueueButtons() {
  const toast = useToast()
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <Button
        size="sm"
        onClick={() => {
          toast.show({ title: 'Export started', description: 'First', tone: 'info', duration: 20000 })
          toast.show({ title: 'Connection unstable', description: 'Second', tone: 'warning', duration: 20000 })
          toast.show({ title: 'Sync failed', description: 'Third', tone: 'danger', duration: 20000 })
        }}
      >
        Add three
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() =>
          toast.show({
            title: 'Long notification',
            description:
              'This longer notification verifies that the close action never collides with wrapping text on a narrow viewport.',
            tone: 'warning',
            duration: 20000,
          })
        }
      >
        Long text
      </Button>
      <Button size="sm" variant="ghost" onClick={() => toast.show({ title: 'Saved', tone: 'success', duration: 800 })}>
        Short duration
      </Button>
    </div>
  )
}

export default function ToastQueue() {
  return (
    <div data-testid="example-toast-queue">
      <Toast.Provider max={2} duration={5000}>
        <QueueButtons />
        <Toast.Viewport />
      </Toast.Provider>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Alert](../alert.md) — Inline status message with five tones and an optional action.
- [Progress](../progress.md) — Determinate or indeterminate progress indicator.
- [Skeleton](../skeleton.md) — Placeholder shape for content that is still loading.
- [Spinner](../spinner.md) — Compact loading indicator with an accessible label.
