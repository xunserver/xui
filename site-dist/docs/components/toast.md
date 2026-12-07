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

### `Toast.Provider`

Props type: `ToastProviderProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `children` | `ReactNode` | yes | — |
| `duration` | `number` | yes | — |
| `max` | `number` | yes | — |
| `label` | `string` | yes | — |

### `Toast.Viewport`

Props type: `ToastViewportProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `container` | `Element \| DocumentFragment \| null` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- Toast content is announced; focus does not move into a toast.

**Notes**

- Use useToast to show notifications. The application owns where the provider sits.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-toast`
- `.xui-toast-close`
- `.xui-toast-content`
- `.xui-toast-description`
- `.xui-toast-title`
- `.xui-toast-viewport`

**Data attributes**

- `data-state`
- `data-tone`

**CSS variables**

- `--toast-bg`
- `--toast-border`

## Examples

### `basic`

Published source: [`docs/examples/toast/basic.tsx`](../examples/toast/basic.tsx).

```tsx
import { Button, useToast } from '@xui/react'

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

## Related

Related components are listed on the component page.

- [Alert](./alert.md) — Inline status message with five tones and an optional action.
- [Progress](./progress.md) — Determinate or indeterminate progress indicator.
- [Skeleton](./skeleton.md) — Placeholder shape for content that is still loading.
- [Spinner](./spinner.md) — Compact loading indicator with an accessible label.
