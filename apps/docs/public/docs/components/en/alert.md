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

### `Alert.Root`

Props type: `AlertRootProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `tone` | Semantic color tone. | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'` | `neutral` |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `Alert.Title`

Props type: `AlertTitleProps`. Renders `<p>`.

No component-specific props. It accepts the native props listed below.

#### Native `<p>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `children` | Element children. |

### `Alert.Description`

Props type: `AlertDescriptionProps`. Renders `<p>`.

No component-specific props. It accepts the native props listed below.

#### Native `<p>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `children` | Element children. |

### `Alert.Action`

Props type: `AlertActionProps`. Renders `<div>`.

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

- **Tab**: Focus the alert action in normal tab order.

**Notes**

- Use appropriate live-region semantics for urgent messages; ordinary explanations should not steal focus.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-alert`
- `.x-alert-action`
- `.x-alert-description`
- `.x-alert-title`

**Data attributes**

- `data-tone`

**CSS variables**

- `--alert-accent`
- `--alert-bg`
- `--alert-border`
- `--alert-dialog-bg`
- `--alert-dialog-border`

## Examples

### Basic usage

Show an inline status message with a title and description.

Published source: [`docs/examples/alert/basic.tsx`](../examples/alert/basic.tsx).

```tsx
import { Alert, Button } from '@xunserver/xui'

export default function AlertBasic() {
  return (
    <div data-testid="example-alert-basic">
      <Alert.Root tone="warning">
        <Alert.Title>Session expiring</Alert.Title>
        <Alert.Description>Your session ends in five minutes.</Alert.Description>
        <Alert.Action>
          <Button size="sm">Stay signed in</Button>
        </Alert.Action>
      </Alert.Root>
    </div>
  )
}
```

### Tones

Use tones to distinguish info, success, warning, danger, and neutral messages.

Published source: [`docs/examples/alert/tones.tsx`](../examples/alert/tones.tsx).

```tsx
import { Alert } from '@xunserver/xui'

export default function AlertTones() {
  return (
    <div data-testid="example-alert-tones" style={{ display: 'grid', gap: 8 }}>
      {(['neutral', 'info', 'success', 'warning', 'danger'] as const).map((tone) => (
        <Alert.Root key={tone} tone={tone}>
          <Alert.Title>{tone}</Alert.Title>
          <Alert.Description>The {tone} tone.</Alert.Description>
        </Alert.Root>
      ))}
    </div>
  )
}
```

### Error with an action

Explain the cause in a danger alert and offer one clear next action.

Published source: [`docs/examples/alert/error.tsx`](../examples/alert/error.tsx).

```tsx
import { Alert, Button } from '@xunserver/xui'

export default function AlertError() {
  return (
    <div data-testid="example-alert-error">
      <Alert.Root tone="danger">
        <Alert.Title>Order rejected</Alert.Title>
        <Alert.Description>
          Buying power is 1,240 short for this order. Reduce the quantity or add funds.
        </Alert.Description>
        <Alert.Action>
          <Button size="sm" variant="outline">
            Review limits
          </Button>
        </Alert.Action>
      </Alert.Root>
    </div>
  )
}
```

### Long copy and narrow containers

Let long descriptions wrap in a narrow container without actions covering the text.

Published source: [`docs/examples/alert/long.tsx`](../examples/alert/long.tsx).

```tsx
import { Alert, Button } from '@xunserver/xui'

const tones = [
  ['neutral', 'Using the default profile', 'There are no custom overrides for this workspace.'],
  ['info', 'Update available', 'Reload to use the new execution engine.'],
  ['success', 'Settings saved', 'The new strategy settings are active.'],
  ['warning', 'Connection expiring', 'This session ends in five minutes. Save your work or continue.'],
  [
    'danger',
    'Sync failed',
    'The market data service is unreachable. Check the network, confirm the venue is available, and retry the operation.',
  ],
] as const

export default function AlertLong() {
  return (
    <div data-testid="example-alert-long" style={{ display: 'grid', gap: 8, maxWidth: 420 }}>
      {tones.map(([tone, title, body]) => (
        <Alert.Root key={tone} tone={tone}>
          <Alert.Title>{title}</Alert.Title>
          <Alert.Description>{body}</Alert.Description>
          {tone === 'danger' ? (
            <Alert.Action>
              <Button size="sm" variant="outline">
                Retry
              </Button>
            </Alert.Action>
          ) : null}
        </Alert.Root>
      ))}
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Progress](../progress.md) — Determinate or indeterminate progress indicator.
- [Skeleton](../skeleton.md) — Placeholder shape for content that is still loading.
- [Spinner](../spinner.md) — Compact loading indicator with an accessible label.
- [Toast](../toast.md) — Transient notification queue owned by Toast.Provider.
