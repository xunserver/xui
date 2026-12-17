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
  - id: header-close
    title: Text close action
    description: Use a longer text close action in the header while keeping title alignment.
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

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      sides: { top: '\u9876\u90e8', right: '\u53f3\u4fa7', bottom: '\u5e95\u90e8', left: '\u5de6\u4fa7' },
      open: (side: string) => `\u6253\u5f00${side}\u62bd\u5c49`,
      title: (side: string) => `${side}\u62bd\u5c49`,
      description: '\u6bcf\u6761\u8fb9\u4fdd\u6301\u81ea\u5df1\u7684\u8fdb\u5165\u65b9\u5411\u3002',
      close: '\u5173\u95ed',
      body: (side: string) =>
        `\u9762\u677f\u8d34\u5408${side}\u8fb9\u7f18\uff0c\u6ca1\u6709\u591a\u4f59\u5916\u8fb9\u8ddd\u6216\u53cc\u5c42\u8fb9\u6846\u3002\u6b63\u6587\u6eda\u52a8\u65f6\u6807\u9898\u4e0e\u5e95\u90e8\u64cd\u4f5c\u4fdd\u6301\u53ef\u8fbe\u3002`,
      parameter: (index: number) => `\u6267\u884c\u53c2\u6570 ${index}`,
      cancel: '\u53d6\u6d88',
      save: '\u4fdd\u5b58',
    },
  en: {
      sides: { top: 'top', right: 'right', bottom: 'bottom', left: 'left' },
      open: (side: string) => `Open ${side}`,
      title: (side: string) => `${side} drawer`,
      description: 'Each edge keeps its own entry direction.',
      close: 'Close',
      body: (side: string) =>
        `The panel is attached to the ${side} edge without an extra outer margin or a second border. Header and footer actions stay reachable while the body scrolls.`,
      parameter: (index: number) => `Execution parameter ${index}`,
      cancel: 'Cancel',
      save: 'Save',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

const sides = ['top', 'right', 'bottom', 'left'] as const

export default function DrawerSides() {
  const t = useP2Copy()
  return (
    <div
      data-testid="example-drawer-sides"
      style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
    >
      {sides.map((side) => (
        <Drawer.Root key={side}>
          <Drawer.Trigger>{t.open(t.sides[side])}</Drawer.Trigger>
          <Drawer.Content side={side}>
            <Drawer.Header>
              <Drawer.Title>{t.title(t.sides[side])}</Drawer.Title>
              <Drawer.Description>{t.description}</Drawer.Description>
              <Drawer.Close aria-label={t.close}>×</Drawer.Close>
            </Drawer.Header>
            <Drawer.Body>
              <p style={{ margin: 0 }}>{t.body(t.sides[side])}</p>
              {Array.from({ length: 24 }, (_, index) => (
                <p key={index} style={{ margin: '8px 0 0' }}>
                  {t.parameter(index + 1)}
                </p>
              ))}
            </Drawer.Body>
            <Drawer.Footer>
              <Drawer.Close>{t.cancel}</Drawer.Close>
              <Button variant="primary">{t.save}</Button>
            </Drawer.Footer>
          </Drawer.Content>
        </Drawer.Root>
      ))}
    </div>
  )
}
```

### Text close action

Use a longer text close action in the header while keeping title alignment.

Published source: [`docs/examples/drawer/header-close.tsx`](../examples/drawer/header-close.tsx).

```tsx
import { Button, Drawer } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      trigger: '\u6253\u5f00\u5bf9\u8bdd\u6846',
      title: '\u5bf9\u8bdd\u6846\u6807\u9898',
      description: '\u5934\u90e8\u5173\u95ed\u6309\u94ae\u53ef\u4ee5\u627f\u8f7d\u8f83\u957f\u7684\u6587\u5b57\u6807\u7b7e\u3002',
      close: '\u53d6\u6d88\u5e76\u8fd4\u56de\u4e0a\u4e00\u9875',
      body: '\u5173\u95ed\u6309\u94ae\u4e0e\u6807\u9898\u9996\u884c\u5bf9\u9f50\uff0c\u957f\u6807\u7b7e\u5728\u7a84\u5c4f\u4e0a\u81ea\u7136\u6362\u884c\uff0c\u4e0d\u4f1a\u8986\u76d6\u6807\u9898\u3002',
      footerCancel: '\u53d6\u6d88',
      save: '\u4fdd\u5b58',
      drawerTrigger: '\u6253\u5f00\u62bd\u5c49',
      drawerTitle: '\u62bd\u5c49\u6807\u9898',
      drawerClose: '\u53d6\u6d88\u5e76\u5173\u95ed\u62bd\u5c49',
      drawerBody: '\u62bd\u5c49\u5934\u90e8\u7684\u6587\u5b57\u5173\u95ed\u6309\u94ae\u4e0e\u6807\u9898\u5171\u4eab\u7f51\u683c\u5217\uff0c\u957f\u6807\u7b7e\u4e0d\u4f1a\u8d8a\u51fa\u6309\u94ae\u3002',
      drawerSave: '\u4fdd\u5b58\u8bbe\u7f6e',
    },
  en: {
      trigger: 'Open dialog',
      title: 'Dialog title',
      description: 'The header close action can carry a longer text label.',
      close: 'Cancel and go back',
      body: 'The close action aligns to the first title line, wraps naturally on narrow screens, and never covers the title.',
      footerCancel: 'Cancel',
      save: 'Save',
      drawerTrigger: 'Open drawer',
      drawerTitle: 'Drawer title',
      drawerClose: 'Cancel and close drawer',
      drawerBody: 'The text close action shares the header grid with the title, so a long label stays inside the button.',
      drawerSave: 'Save settings',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function DrawerHeaderClose() {
  const t = useP2Copy()
  return (
    <div data-testid="example-drawer-header-close">
      <Drawer.Root>
        <Drawer.Trigger>{t.drawerTrigger}</Drawer.Trigger>
        <Drawer.Content>
          <Drawer.Header>
            <Drawer.Title>{t.drawerTitle}</Drawer.Title>
            <Drawer.Close data-testid="drawer-header-close">{t.drawerClose}</Drawer.Close>
          </Drawer.Header>
          <Drawer.Body>{t.drawerBody}</Drawer.Body>
          <Drawer.Footer>
            <Drawer.Close>{t.footerCancel}</Drawer.Close>
            <Button variant="primary">{t.drawerSave}</Button>
          </Drawer.Footer>
        </Drawer.Content>
      </Drawer.Root>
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
