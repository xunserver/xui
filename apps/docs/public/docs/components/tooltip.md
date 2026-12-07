---
name: "Tooltip"
slug: "tooltip"
category: "overlay"
package: "@xui/react"
importPath: "@xui/react/tooltip"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Non-interactive floating hint shown on hover or focus."
parts:
  - name: "Tooltip.Provider"
    props: "TooltipProviderProps"
    element: "div"
  - name: "Tooltip.Root"
    props: "TooltipRootProps"
    element: "div"
  - name: "Tooltip.Trigger"
    props: "TooltipTriggerProps"
    element: "button"
  - name: "Tooltip.Content"
    props: "TooltipContentProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: 
  side: "top"
  distance: "4"
  align: "center"
  viewportPadding: "8"
a11y:
  keyboard:
    - "Focus shows the tooltip; Escape dismisses it."
  notes:
    - "Tooltip content is non-interactive and never holds actions."
theming:
  classes:
    - ".xui-tooltip-content"
  dataAttributes: []
  cssVariables:
    - "--tooltip-bg"
    - "--tooltip-border"
    - "--tooltip-fg"
related:
  - "popover"
  - "dialog"
  - "dropdown-menu"
  - "context-menu"
---

## Overview

Tooltip supplies a short, non-interactive hint. Wrap the application once in Tooltip.Provider.

## Usage

```tsx
import { Tooltip } from '@xui/react'

<Tooltip.Root>
  <Tooltip.Trigger>Hover for help</Tooltip.Trigger>
  <Tooltip.Content>Short hint</Tooltip.Content>
</Tooltip.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/tooltip`. Only components that own browser state need a client boundary.

## Props

### `Tooltip.Provider`

Props type: `TooltipProviderProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `delay` | `number` | yes | — |
| `skipDelay` | `number` | yes | — |
| `hoverableContent` | `boolean` | yes | — |
| `children` | `ReactNode` | yes | — |

### `Tooltip.Root`

Props type: `TooltipRootProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `open` | `boolean` | yes | — |
| `defaultOpen` | `boolean` | yes | — |
| `onOpenChange` | `((open: boolean) => void)` | yes | — |
| `children` | `ReactNode` | yes | — |

### `Tooltip.Trigger`

Props type: `TooltipTriggerProps`. Renders `<button>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `render` | `ReactElement<Record<string, unknown>>` | yes | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

### `Tooltip.Content`

Props type: `TooltipContentProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | yes | `top` |
| `distance` | `number` | yes | `4` |
| `align` | `'start' \| 'center' \| 'end'` | yes | `center` |
| `alignmentOffset` | `number` | yes | — |
| `keepInView` | `boolean` | yes | — |
| `viewportPadding` | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | yes | `8` |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- Focus shows the tooltip; Escape dismisses it.

**Notes**

- Tooltip content is non-interactive and never holds actions.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-tooltip-content`

**Data attributes**

_None._

**CSS variables**

- `--tooltip-bg`
- `--tooltip-border`
- `--tooltip-fg`

## Examples

### `basic`

Published source: [`docs/examples/tooltip/basic.tsx`](../examples/tooltip/basic.tsx).

```tsx
import { Tooltip } from '@xui/react'

export default function TooltipBasic() {
  return (
    <div data-testid="example-tooltip-basic">
      <Tooltip.Root>
        <Tooltip.Trigger>Hover for help</Tooltip.Trigger>
        <Tooltip.Content>Shortcuts are listed in the help menu.</Tooltip.Content>
      </Tooltip.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [ContextMenu](./context-menu.md) — Pointer-positioned menu opened by right click or the context-menu key.
- [Dialog](./dialog.md) — Modal dialog with a focus trap and required title semantics.
- [DropdownMenu](./dropdown-menu.md) — Button-triggered menu with checkbox, radio, and nested submenus.
- [Popover](./popover.md) — Non-modal floating surface anchored to a trigger.
