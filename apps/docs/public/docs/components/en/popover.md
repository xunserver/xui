---
name: Popover
slug: popover
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/popover"
stability: stable
since: 1.0.0-rc.0
summary: Non-modal floating surface anchored to a trigger.
parts:
  - name: Popover.Root
    props: PopoverRootProps
    element: div
  - name: Popover.Trigger
    props: PopoverTriggerProps
    element: button
  - name: Popover.Content
    props: PopoverContentProps
    element: div
  - name: Popover.Close
    props: PopoverCloseProps
    element: button
examples:
  - id: basic
    title: Basic usage
    description: Open an anchored panel with interactive content from a trigger.
  - id: controlled
    title: Controlled usage
    description: Control open state with open and onOpenChange, and mirror it outside.
  - id: placement
    title: Side placement
    description: Place the anchored panel to the right and let it avoid collisions on narrow screens.
  - id: filter
    title: Quick filter
    description: Compose checkbox rows and action buttons in a compact anchored panel for lightweight filtering.
propDefaults:
  side: bottom
  distance: "4"
  align: center
  viewportPadding: "8"
a11y:
  keyboard:
    - keys: Escape
      description: Dismiss the popover and return focus to the trigger.
    - keys: Tab
      description: Move focus through the non-modal content in normal order.
  notes:
    - Non-modal content must remain keyboard operable; the trigger should expose its expanded state.
theming:
  classes:
    - .x-popover-close
    - .x-popover-content
    - .x-popover-trigger
  dataAttributes: []
  cssVariables:
    - --popover-bg
    - --popover-border
related:
  - dialog
  - tooltip
  - dropdown-menu
  - context-menu
whenToUse:
  - Use when clicking a trigger should reveal interactive content such as filters, settings, or a short form.
  - Use when the content contains buttons, inputs, or links rather than plain text.
  - Use for a non-modal floating surface that lets users keep interacting with the page.
notes:
  - Use Tooltip for plain text hints and Dialog or Drawer for full modal tasks.
  - Popover is not a menu; use DropdownMenu or ContextMenu when menu keyboard semantics are required.
  - The surface avoids the viewport automatically; do not override it with fixed positioning.
  - The trigger must be keyboard operable and expose a clear expanded state.
keywords:
  - popover
  - floating
  - anchored
---

## Overview

Popover anchors an interactive floating panel to a trigger. Use Tooltip for non-interactive hints and Dialog for modal tasks.

## Usage

```tsx
import { Popover } from '@xunserver/xui'

<Popover.Root>
  <Popover.Trigger>Details</Popover.Trigger>
  <Popover.Content>Account details</Popover.Content>
</Popover.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/popover`. Only components that own browser state need a client boundary.

## Props

### `Popover.Root`

Props type: `PopoverRootProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `open` | Controlled open state. | `boolean` | — |
| `defaultOpen` | Initial open state for uncontrolled usage. | `boolean` | — |
| `onOpenChange` | Called with the next open state. | `((open: boolean) => void)` | — |
| `onDismiss` | Called when the notification is dismissed. | `(reason: PopoverDismissReason) => void` | — |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

### `Popover.Trigger`

Props type: `PopoverTriggerProps`. Renders `<button>`.

No component-specific props. It accepts the native props listed below.

#### Native `<button>` props

| Prop | Notes |
| --- | --- |
| `type` | Native input type. |
| `name` | Form field name. |
| `value` | Current value. Pair with `onChange` (or the component controlled prop). |
| `disabled` | Disables the control. |
| `form` | Associated form id. |
| `onClick` | Click handler. |
| `onFocus` | Native focus handler. |
| `onBlur` | Native blur handler. |
| `className` | Additional class names. |
| `children` | Element children. |

### `Popover.Content`

Props type: `PopoverContentProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `side` | Preferred side of the trigger for the floating surface. | `'top' \| 'right' \| 'bottom' \| 'left'` | `bottom` |
| `distance` | Distance in pixels between the trigger and the floating surface. | `number` | `4` |
| `align` | Alignment of the floating surface relative to its trigger. | `'start' \| 'center' \| 'end'` | `center` |
| `alignmentOffset` | Offset along the alignment axis. | `number` | — |
| `keepInView` | Keeps the floating surface inside the viewport when possible. | `boolean` | — |
| `viewportPadding` | Minimum distance kept from the viewport edge. | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | `8` |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `Popover.Close`

Props type: `PopoverCloseProps`. Renders `<button>`.

No component-specific props. It accepts the native props listed below.

#### Native `<button>` props

| Prop | Notes |
| --- | --- |
| `type` | Native input type. |
| `name` | Form field name. |
| `value` | Current value. Pair with `onChange` (or the component controlled prop). |
| `disabled` | Disables the control. |
| `form` | Associated form id. |
| `onClick` | Click handler. |
| `onFocus` | Native focus handler. |
| `onBlur` | Native blur handler. |
| `className` | Additional class names. |
| `children` | Element children. |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Escape**: Dismiss the popover and return focus to the trigger.
- **Tab**: Move focus through the non-modal content in normal order.

**Notes**

- Non-modal content must remain keyboard operable; the trigger should expose its expanded state.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-popover-close`
- `.x-popover-content`
- `.x-popover-trigger`

**Data attributes**

_None._

**CSS variables**

- `--popover-bg`
- `--popover-border`

## Examples

### Basic usage

Open an anchored panel with interactive content from a trigger.

Published source: [`docs/examples/popover/basic.tsx`](../examples/popover/basic.tsx).

```tsx
import { Popover } from '@xunserver/xui'

export default function PopoverBasic() {
  return (
    <div data-testid="example-popover-basic">
      <Popover.Root>
        <Popover.Trigger>Account details</Popover.Trigger>
        <Popover.Content aria-label="Account details">
          <p>Margin used: 62%</p>
          <Popover.Close>Close</Popover.Close>
        </Popover.Content>
      </Popover.Root>
    </div>
  )
}
```

### Controlled usage

Control open state with open and onOpenChange, and mirror it outside.

Published source: [`docs/examples/popover/controlled.tsx`](../examples/popover/controlled.tsx).

```tsx
import { useState } from 'react'
import { Popover } from '@xunserver/xui'

export default function PopoverControlled() {
  const [open, setOpen] = useState(false)

  return (
    <div data-testid="example-popover-controlled">
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger>Toggle details</Popover.Trigger>
        <Popover.Content aria-label="Account details">
          <p>Margin used: 62%</p>
          <Popover.Close>Close</Popover.Close>
        </Popover.Content>
      </Popover.Root>
      <p role="status">{open ? 'Popover is open' : 'Popover is closed'}</p>
    </div>
  )
}
```

### Side placement

Place the anchored panel to the right and let it avoid collisions on narrow screens.

Published source: [`docs/examples/popover/placement.tsx`](../examples/popover/placement.tsx).

```tsx
import { Popover } from '@xunserver/xui'

export default function PopoverPlacement() {
  return (
    <div data-testid="example-popover-placement">
      <Popover.Root>
        <Popover.Trigger>Open order summary</Popover.Trigger>
        <Popover.Content side="right" align="start" aria-label="Order summary">
          <p style={{ margin: 0 }}>Filled 40 of 100 shares at an average of 187.42.</p>
          <p style={{ margin: '8px 0 0', color: 'var(--x-muted-foreground)' }}>
            Remaining quantity stays working until 16:00.
          </p>
          <Popover.Close>Dismiss</Popover.Close>
        </Popover.Content>
      </Popover.Root>
    </div>
  )
}
```

### Quick filter

Compose checkbox rows and action buttons in a compact anchored panel for lightweight filtering.

Published source: [`docs/examples/popover/filter.tsx`](../examples/popover/filter.tsx).

```tsx
import { Button, Checkbox, Popover } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      trigger: '\u7b5b\u9009',
      title: '\u7b5b\u9009\u6761\u4ef6',
      description: '\u53ea\u663e\u793a\u5339\u914d\u7684\u8bb0\u5f55\u3002',
      open: '\u8fdb\u884c\u4e2d',
      filled: '\u5df2\u6210\u4ea4',
      cancelled: '\u5df2\u53d6\u6d88',
      reset: '\u91cd\u7f6e',
      apply: '\u5e94\u7528',
    },
  en: {
      trigger: 'Filter',
      title: 'Filter conditions',
      description: 'Show only matching records.',
      open: 'Open',
      filled: 'Filled',
      cancelled: 'Cancelled',
      reset: 'Reset',
      apply: 'Apply',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function PopoverFilter() {
  const t = useP2Copy()
  return (
    <div data-testid="example-popover-filter">
      <Popover.Root>
        <Popover.Trigger>{t.trigger}</Popover.Trigger>
        <Popover.Content aria-label={t.title} style={{ minWidth: 260 }}>
          <h3 style={{ margin: 0, fontSize: 'var(--x-font-size-md)' }}>{t.title}</h3>
          <p style={{ margin: '4px 0 12px', color: 'var(--x-muted-foreground)', fontSize: 'var(--x-font-size-sm)' }}>
            {t.description}
          </p>
          <div style={{ display: 'grid', gap: 8 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Checkbox defaultChecked />
              <span>{t.open}</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Checkbox defaultChecked />
              <span>{t.filled}</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Checkbox />
              <span>{t.cancelled}</span>
            </label>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
            <Popover.Close>{t.reset}</Popover.Close>
            <Button size="sm" variant="primary">
              {t.apply}
            </Button>
          </div>
        </Popover.Content>
      </Popover.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [ContextMenu](../context-menu.md) — Pointer-positioned menu opened by right click or the context-menu key.
- [Dialog](../dialog.md) — Modal dialog with a focus trap and required title semantics.
- [DropdownMenu](../dropdown-menu.md) — Button-triggered menu with checkbox, radio, and nested submenus.
- [Tooltip](../tooltip.md) — Non-interactive floating hint shown on hover or focus.
