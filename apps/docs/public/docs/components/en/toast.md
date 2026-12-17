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

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      addThree: '\u8fde\u7eed\u6dfb\u52a0\u4e09\u6761',
      longText: '\u957f\u6587\u672c',
      shortDuration: '\u77ed\u65f6\u901a\u77e5',
      exportStarted: '\u5bfc\u51fa\u5df2\u5f00\u59cb',
      first: '\u7b2c\u4e00\u6761',
      unstable: '\u8fde\u63a5\u4e0d\u7a33\u5b9a',
      second: '\u7b2c\u4e8c\u6761',
      syncFailed: '\u540c\u6b65\u5931\u8d25',
      third: '\u7b2c\u4e09\u6761',
      longTitle: '\u957f\u901a\u77e5',
      longBody:
        '\u8fd9\u6761\u8f83\u957f\u7684\u901a\u77e5\u7528\u4e8e\u9a8c\u8bc1\u5173\u95ed\u6309\u94ae\u4e0d\u4f1a\u4e0e\u7a84\u5c4f\u6362\u884c\u6587\u5b57\u78b0\u649e\u3002',
      unbroken: '\u65e0\u7a7a\u683c\u6807\u8bc6\u7b26',
      unbrokenTitle: '\u65e0\u7a7a\u683c\u8bb0\u5f55\u6807\u8bc6',
      unbrokenBody: 'X'.repeat(100),
      saved: '\u5df2\u4fdd\u5b58',
      providerLabel: '\u961f\u5217\u4e0e\u957f\u6587\u672c \u2014 \u901a\u77e5',
    },
  en: {
      addThree: 'Add three',
      longText: 'Long text',
      shortDuration: 'Short duration',
      exportStarted: 'Export started',
      first: 'First',
      unstable: 'Connection unstable',
      second: 'Second',
      syncFailed: 'Sync failed',
      third: 'Third',
      longTitle: 'Long notification',
      longBody:
        'This longer notification verifies that the close action never collides with wrapping text on a narrow viewport.',
      unbroken: 'Unbroken ID',
      unbrokenTitle: 'Unbroken record ID',
      unbrokenBody: 'X'.repeat(100),
      saved: 'Saved',
      providerLabel: 'Queue and long text \u2014 Notifications',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

function QueueButtons() {
  const t = useP2Copy()
  const toast = useToast()
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <Button
        size="sm"
        data-testid="toast-queue-add"
        onClick={() => {
          toast.show({ title: t.exportStarted, description: t.first, tone: 'info', duration: 20000 })
          toast.show({ title: t.unstable, description: t.second, tone: 'warning', duration: 20000 })
          toast.show({ title: t.syncFailed, description: t.third, tone: 'danger', duration: 20000 })
        }}
      >
        {t.addThree}
      </Button>
      <Button
        size="sm"
        variant="outline"
        data-testid="toast-queue-long"
        onClick={() =>
          toast.show({
            title: t.longTitle,
            description: t.longBody,
            tone: 'warning',
            duration: 20000,
          })
        }
      >
        {t.longText}
      </Button>
      <Button
        size="sm"
        variant="outline"
        data-testid="toast-queue-unbroken"
        onClick={() =>
          toast.show({
            title: t.unbrokenTitle,
            description: t.unbrokenBody,
            tone: 'danger',
            duration: 20000,
          })
        }
      >
        {t.unbroken}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        data-testid="toast-queue-short"
        onClick={() => toast.show({ title: t.saved, tone: 'success', duration: 800 })}
      >
        {t.shortDuration}
      </Button>
    </div>
  )
}

export default function ToastQueue() {
  const t = useP2Copy()
  return (
    <div data-testid="example-toast-queue">
      <Toast.Provider max={2} duration={5000} label={t.providerLabel}>
        <QueueButtons />
        <Toast.Viewport />
      </Toast.Provider>
    </div>
  )
}
```

### Custom container

Mount the notification viewport into an application-provided container.

Published source: [`docs/examples/toast/container.tsx`](../examples/toast/container.tsx).

```tsx
import { useState } from 'react'
import { Button, Toast, useToast } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      trigger: '\u5728\u81ea\u5b9a\u4e49\u5bb9\u5668\u4e2d\u901a\u77e5',
      unbroken: '\u65e0\u7a7a\u683c\u957f\u6807\u8bc6\u7b26',
      unbrokenTitle: '\u65e0\u7a7a\u683c\u8bb0\u5f55\u6807\u8bc6',
      unbrokenBody: 'X'.repeat(100),
      title: '\u5df2\u4fdd\u5b58',
      description: '\u901a\u77e5\u4f4d\u4e8e\u81ea\u5b9a\u4e49\u5bb9\u5668\u5185\u3002',
      containerLabel: '\u81ea\u5b9a\u4e49\u901a\u77e5\u5bb9\u5668',
      providerLabel: '\u81ea\u5b9a\u4e49\u5bb9\u5668 \u2014 \u901a\u77e5',
    },
  en: {
      trigger: 'Notify in custom container',
      unbroken: 'Unbroken ID',
      unbrokenTitle: 'Unbroken record ID',
      unbrokenBody: 'X'.repeat(100),
      title: 'Saved',
      description: 'The notification is inside the custom container.',
      containerLabel: 'Custom notification container',
      providerLabel: 'Custom container \u2014 Notifications',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

function ContainerButtons() {
  const t = useP2Copy()
  const toast = useToast()
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <Button
        size="sm"
        data-testid="toast-container-long"
        onClick={() =>
          toast.show({
            title: t.unbrokenTitle,
            description: t.unbrokenBody,
            tone: 'danger',
            duration: 20000,
          })
        }
      >
        {t.unbroken}
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() =>
          toast.show({ title: t.title, description: t.description, tone: 'success', duration: 5000 })
        }
      >
        {t.trigger}
      </Button>
    </div>
  )
}

export default function ToastContainer() {
  const t = useP2Copy()
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  return (
    <div data-testid="example-toast-container">
      <Toast.Provider max={2} duration={5000} label={t.providerLabel}>
        <ContainerButtons />
        <div
          ref={setContainer}
          data-testid="toast-custom-container"
          aria-label={t.containerLabel}
          style={{
            position: 'relative',
            minHeight: 80,
            marginBlockStart: 12,
            border: '1px dashed var(--x-border)',
            borderRadius: 'var(--x-radius-control)',
          }}
        >
          {container === null ? null : <Toast.Viewport container={container} />}
        </div>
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
