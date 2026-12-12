---
name: Drawer
slug: drawer
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/drawer"
stability: stable
since: 1.0.0-rc.0
summary: Edge-anchored modal panel that slides in from any side.
parts:
  - name: Drawer.Root
    props: DrawerRootProps
    element: div
  - name: Drawer.Trigger
    props: DrawerTriggerProps
    element: button
  - name: Drawer.Content
    props: DrawerContentProps
    element: div
  - name: Drawer.Header
    props: DrawerHeaderProps
    element: div
  - name: Drawer.Body
    props: DrawerBodyProps
    element: div
  - name: Drawer.Footer
    props: DrawerFooterProps
    element: div
  - name: Drawer.Title
    props: DrawerTitleProps
    element: h2
  - name: Drawer.Description
    props: DrawerDescriptionProps
    element: p
  - name: Drawer.Close
    props: DrawerCloseProps
    element: button
examples:
  - id: basic
    title: Basic usage
    description: Open a detail panel from the right while keeping page context.
  - id: form-combobox
    title: Form and combobox
    description: Compose Field and Combobox inside a drawer to show overlay behavior in a modal.
  - id: left
    title: Left drawer
    description: Use side to open from the other edge while keeping the flush layout.
  - id: sides
    title: Four sides
    description: Verify top, right, bottom, and left edges, including scrolling and the close action.
propDefaults: {}
a11y:
  keyboard:
    - keys: Escape
      description: Dismiss the drawer and return focus to the trigger.
    - keys: Tab / Shift+Tab
      description: Cycle focus inside the drawer.
  notes:
    - A Title is required; focus returns to the trigger after closing.
theming:
  classes:
    - .x-drawer-body
    - .x-drawer-close
    - .x-drawer-content
    - .x-drawer-description
    - .x-drawer-footer
    - .x-drawer-header
    - .x-drawer-overlay
    - .x-drawer-title
    - .x-drawer-trigger
  dataAttributes: []
  cssVariables:
    - --drawer-bg
    - --drawer-border
related:
  - popover
  - dialog
  - tooltip
  - dropdown-menu
whenToUse:
  - Use to show details, filters, or a form from an edge while keeping page context.
  - Use when the content is long and needs its own scroll region.
  - Use on desktop when you need a wider editing panel than Dialog provides.
notes:
  - Use Dialog for short tasks that block progress and AlertDialog for destructive confirmation.
  - Provide a Title and keep a close control or Escape reachable from every side.
  - The application decides whether submitting the drawer form closes it; the component does not store drafts.
  - Do not use Drawer as a permanent sidebar; use Panel or Resizable for persistent layouts.
keywords:
  - drawer
  - sheet
  - side panel
---

## Overview

Drawer is a modal panel anchored to an edge. Use it for filters or details that should keep the page context.

## Usage

```tsx
import { Drawer } from '@xunserver/xui'

<Drawer.Root>
  <Drawer.Trigger>Filters</Drawer.Trigger>
  <Drawer.Content side="right"><Drawer.Title>Filters</Drawer.Title></Drawer.Content>
</Drawer.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/drawer`. Only components that own browser state need a client boundary.

## Props

### `Drawer.Root`

Props type: `DrawerRootProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `open` | Controlled open state. | `boolean` | — |
| `defaultOpen` | Initial open state for uncontrolled usage. | `boolean` | — |
| `onOpenChange` | Called with the next open state. | `((open: boolean) => void)` | — |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

### `Drawer.Trigger`

Props type: `DrawerTriggerProps`. Renders `<button>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `render` | Element used to render the component instead of its default element. | `ReactElement<Record<string, unknown>>` | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

### `Drawer.Content`

Props type: `DrawerContentProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `side` | Preferred side of the trigger for the floating surface. | `'top' \| 'right' \| 'bottom' \| 'left'` | — |
| `onDismiss` | Called when the notification is dismissed. | `((reason: DrawerDismissReason) => void)` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `Drawer.Header`

Props type: `DrawerHeaderProps`. Renders `<div>`.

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

### `Drawer.Body`

Props type: `DrawerBodyProps`. Renders `<div>`.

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

### `Drawer.Footer`

Props type: `DrawerFooterProps`. Renders `<div>`.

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

### `Drawer.Title`

Props type: `DrawerTitleProps`. Renders `<h2>`.

No component-specific props. It accepts the native props listed below.

#### Native `<h2>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `children` | Element children. |

### `Drawer.Description`

Props type: `DrawerDescriptionProps`. Renders `<p>`.

No component-specific props. It accepts the native props listed below.

#### Native `<p>` props

| Prop | Notes |
| --- | --- |
| `id` | Element id. |
| `className` | Additional class names. |
| `children` | Element children. |

### `Drawer.Close`

Props type: `DrawerCloseProps`. Renders `<button>`.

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

- **Escape**: Dismiss the drawer and return focus to the trigger.
- **Tab / Shift+Tab**: Cycle focus inside the drawer.

**Notes**

- A Title is required; focus returns to the trigger after closing.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-drawer-body`
- `.x-drawer-close`
- `.x-drawer-content`
- `.x-drawer-description`
- `.x-drawer-footer`
- `.x-drawer-header`
- `.x-drawer-overlay`
- `.x-drawer-title`
- `.x-drawer-trigger`

**Data attributes**

_None._

**CSS variables**

- `--drawer-bg`
- `--drawer-border`

## Examples

### Basic usage

Open a detail panel from the right while keeping page context.

Published source: [`docs/examples/drawer/basic.tsx`](../examples/drawer/basic.tsx).

```tsx
import { Drawer } from '@xunserver/xui'

export default function DrawerBasic() {
  return (
    <div data-testid="example-drawer-basic">
      <Drawer.Root>
        <Drawer.Trigger>Open filters</Drawer.Trigger>
        <Drawer.Content side="right">
          <Drawer.Header>
            <Drawer.Title>Filters</Drawer.Title>
            <Drawer.Description>Refine the blotter.</Drawer.Description>
          </Drawer.Header>
          <Drawer.Body>Venue and symbol filters.</Drawer.Body>
          <Drawer.Footer>
            <Drawer.Close>Close</Drawer.Close>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer.Root>
    </div>
  )
}
```

### Form and combobox

Compose Field and Combobox inside a drawer to show overlay behavior in a modal.

Published source: [`docs/examples/drawer/form-combobox.tsx`](../examples/drawer/form-combobox.tsx).

```tsx
import { useState } from 'react'
import { Button, Combobox, Drawer, Field } from '@xunserver/xui'

export default function DrawerFormCombobox() {
  const [symbol, setSymbol] = useState('AAPL')
  const [result, setResult] = useState('')
  return (
    <div data-testid="example-drawer-form-combobox">
    <Drawer.Root>
      <Drawer.Trigger>New order</Drawer.Trigger>
      <Drawer.Content>
        <Drawer.Header>
          <Drawer.Title>New order</Drawer.Title>
        </Drawer.Header>
        <Drawer.Body>
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              setResult(symbol)
            }}
          >
            <Field.Root required>
              <Field.Label>Symbol</Field.Label>
              <Combobox.Root value={symbol} onValueChange={setSymbol}>
                <Combobox.Input aria-label="Symbol" />
                <Combobox.Content>
                  <Combobox.Item value="AAPL">AAPL</Combobox.Item>
                  <Combobox.Item value="MSFT">MSFT</Combobox.Item>
                  <Combobox.Item value="NVDA">NVDA</Combobox.Item>
                </Combobox.Content>
              </Combobox.Root>
              <Field.Error>Choose a symbol.</Field.Error>
            </Field.Root>
            <Button type="submit">Review order</Button>
            <output data-testid="example-drawer-form-result">{result}</output>
          </form>
        </Drawer.Body>
      </Drawer.Content>
    </Drawer.Root>
    </div>
  )
}
```

### Left drawer

Use side to open from the other edge while keeping the flush layout.

Published source: [`docs/examples/drawer/left.tsx`](../examples/drawer/left.tsx).

```tsx
import { Drawer } from '@xunserver/xui'

export default function DrawerLeft() {
  return (
    <div data-testid="example-drawer-left">
      <Drawer.Root>
        <Drawer.Trigger>Open watchlist</Drawer.Trigger>
        <Drawer.Content side="left">
          <Drawer.Header>
            <Drawer.Title>Watchlist</Drawer.Title>
            <Drawer.Description>Pinned symbols for this session.</Drawer.Description>
          </Drawer.Header>
          <Drawer.Body>
            <ul style={{ display: 'grid', gap: 8, margin: 0, paddingInlineStart: 20 }}>
              <li>AAPL · Apple</li>
              <li>MSFT · Microsoft</li>
              <li>NVDA · NVIDIA</li>
            </ul>
          </Drawer.Body>
          <Drawer.Footer>
            <Drawer.Close>Close</Drawer.Close>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer.Root>
    </div>
  )
}
```

### Four sides

Verify top, right, bottom, and left edges, including scrolling and the close action.

Published source: [`docs/examples/drawer/sides.tsx`](../examples/drawer/sides.tsx).

```tsx
import { Button, Drawer } from '@xunserver/xui'

const sides = ['top', 'right', 'bottom', 'left'] as const

export default function DrawerSides() {
  return (
    <div
      data-testid="example-drawer-sides"
      style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
    >
      {sides.map((side) => (
        <Drawer.Root key={side}>
          <Drawer.Trigger>{`Open ${side}`}</Drawer.Trigger>
          <Drawer.Content side={side}>
            <Drawer.Header>
              <Drawer.Title>{`${side} drawer`}</Drawer.Title>
              <Drawer.Description>Each edge keeps its own entry direction.</Drawer.Description>
              <Drawer.Close aria-label="Close">×</Drawer.Close>
            </Drawer.Header>
            <Drawer.Body>
              <p style={{ margin: 0 }}>
                The panel is attached to the {side} edge without an extra outer margin or a second
                border. Header and footer actions stay reachable while the body scrolls.
              </p>
              {Array.from({ length: 12 }, (_, index) => (
                <p key={index} style={{ margin: '8px 0 0' }}>
                  {`Execution parameter ${index + 1}`}
                </p>
              ))}
            </Drawer.Body>
            <Drawer.Footer>
              <Drawer.Close>Cancel</Drawer.Close>
              <Button variant="primary">Save</Button>
            </Drawer.Footer>
          </Drawer.Content>
        </Drawer.Root>
      ))}
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Dialog](../dialog.md) — Modal dialog with a focus trap and required title semantics.
- [DropdownMenu](../dropdown-menu.md) — Button-triggered menu with checkbox, radio, and nested submenus.
- [Popover](../popover.md) — Non-modal floating surface anchored to a trigger.
- [Tooltip](../tooltip.md) — Non-interactive floating hint shown on hover or focus.
