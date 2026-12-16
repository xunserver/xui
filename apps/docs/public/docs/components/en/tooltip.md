---
name: Tooltip
slug: tooltip
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/tooltip"
stability: stable
since: 1.0.0-rc.0
summary: Non-interactive floating hint shown on hover or focus.
parts:
  - name: Tooltip.Provider
    props: TooltipProviderProps
    element: div
  - name: Tooltip.Root
    props: TooltipRootProps
    element: div
  - name: Tooltip.Trigger
    props: TooltipTriggerProps
    element: button
  - name: Tooltip.Content
    props: TooltipContentProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Show a short hint when the trigger is hovered or focused.
  - id: sides
    title: Four sides
    description: Use side to place the hint above, right, below, or left of the trigger.
  - id: alignment
    title: Alignment and offset
    description: Use align for placement and a start alignment with alignmentOffset to demonstrate a 24px offset.
  - id: edge
    title: Edge avoidance
    description: Show a long hint at the leading and trailing edges and keep the arrow inside the trigger after shift or flip.
propDefaults:
  side: top
  distance: "4"
  align: center
  viewportPadding: "8"
a11y:
  keyboard:
    - keys: Focus
      description: Show the tooltip when the trigger receives focus.
    - keys: Escape
      description: Dismiss the tooltip.
  notes:
    - The tooltip is associated through aria-describedby; its content is not interactive.
theming:
  classes:
    - .x-tooltip-arrow
    - .x-tooltip-content
    - .x-tooltip-trigger
  dataAttributes:
    - data-side
  cssVariables:
    - --tooltip-bg
    - --tooltip-border
    - --tooltip-fg
related:
  - popover
  - dialog
  - dropdown-menu
  - context-menu
whenToUse:
  - Use to add a short explanation on hover or focus.
  - Use to explain icon buttons or unfamiliar controls.
  - Use for non-interactive hints that do not block the current task.
notes:
  - Tooltip content is not interactive; use Popover for buttons or inputs.
  - Do not put critical information or the only label in a Tooltip; touch users may never see it.
  - The trigger must be focusable for keyboard users to receive the Tooltip.
  - Escape should dismiss the Tooltip so it does not cover content.
keywords:
  - tooltip
  - hint
  - hover
---

## Overview

Tooltip supplies a short, non-interactive hint. Wrap the application once in Tooltip.Provider.

## Usage

```tsx
import { Tooltip } from '@xunserver/xui'

<Tooltip.Root>
  <Tooltip.Trigger>Hover for help</Tooltip.Trigger>
  <Tooltip.Content>Short hint</Tooltip.Content>
</Tooltip.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/tooltip`. Only components that own browser state need a client boundary.

## Props

### `Tooltip.Provider`

Props type: `TooltipProviderProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `delay` | Delay in milliseconds before the surface opens. | `number` | — |
| `skipDelay` | Skips the open delay for subsequent surfaces. | `number` | — |
| `hoverableContent` | Whether the pointer may move into the content without closing it. | `boolean` | — |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

### `Tooltip.Root`

Props type: `TooltipRootProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `open` | Controlled open state. | `boolean` | — |
| `defaultOpen` | Initial open state for uncontrolled usage. | `boolean` | — |
| `onOpenChange` | Called with the next open state. | `((open: boolean) => void)` | — |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

### `Tooltip.Trigger`

Props type: `TooltipTriggerProps`. Renders `<button>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `render` | Element used to render the component instead of its default element. | `ReactElement<Record<string, unknown>>` | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

### `Tooltip.Content`

Props type: `TooltipContentProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `side` | Preferred side of the trigger for the floating surface. | `'top' \| 'right' \| 'bottom' \| 'left'` | `top` |
| `distance` | Distance in pixels between the trigger and the floating surface. | `number` | `4` |
| `align` | Alignment of the floating surface relative to its trigger. | `'start' \| 'center' \| 'end'` | `center` |
| `alignmentOffset` | Offset along the alignment axis. | `number` | — |
| `keepInView` | Keeps the floating surface inside the viewport when possible. | `boolean` | — |
| `viewportPadding` | Minimum distance kept from the viewport edge. | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | `8` |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Focus**: Show the tooltip when the trigger receives focus.
- **Escape**: Dismiss the tooltip.

**Notes**

- The tooltip is associated through aria-describedby; its content is not interactive.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-tooltip-arrow`
- `.x-tooltip-content`
- `.x-tooltip-trigger`

**Data attributes**

- `data-side`

**CSS variables**

- `--tooltip-bg`
- `--tooltip-border`
- `--tooltip-fg`

## Examples

### Basic usage

Show a short hint when the trigger is hovered or focused.

Published source: [`docs/examples/tooltip/basic.tsx`](../examples/tooltip/basic.tsx).

```tsx
import { Tooltip } from '@xunserver/xui'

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

### Four sides

Use side to place the hint above, right, below, or left of the trigger.

Published source: [`docs/examples/tooltip/sides.tsx`](../examples/tooltip/sides.tsx).

```tsx
import { Tooltip } from '@xunserver/xui'

const sides = [
  { side: 'top', label: 'Top' },
  { side: 'right', label: 'Right' },
  { side: 'bottom', label: 'Bottom' },
  { side: 'left', label: 'Left' },
] as const

export default function TooltipSides() {
  return (
    <div
      data-testid="example-tooltip-sides"
      style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
    >
      {sides.map(({ side, label }) => (
        <Tooltip.Root key={side}>
          <Tooltip.Trigger>{label}</Tooltip.Trigger>
          <Tooltip.Content side={side}>{`Tooltip on the ${side}`}</Tooltip.Content>
        </Tooltip.Root>
      ))}
    </div>
  )
}
```

### Alignment and offset

Use align for placement and a start alignment with alignmentOffset to demonstrate a 24px offset.

Published source: [`docs/examples/tooltip/alignment.tsx`](../examples/tooltip/alignment.tsx).

```tsx
import { Tooltip } from '@xunserver/xui'

const placements = [
  { align: 'start', label: 'Start', alignmentOffset: 0, width: 0 },
  { align: 'center', label: 'Center', alignmentOffset: 0, width: 0 },
  { align: 'end', label: 'End', alignmentOffset: 0, width: 0 },
  { align: 'start', label: 'Offset', alignmentOffset: 24, width: 140 },
] as const

export default function TooltipAlignment() {
  return (
    <div
      data-testid="example-tooltip-alignment"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 8,
        paddingInline: 'var(--x-space-6)',
      }}
    >
      {placements.map(({ align, label, alignmentOffset, width }) => {
        const boxStyle = width > 0 ? { width } : undefined
        return (
          <Tooltip.Root key={label}>
            <Tooltip.Trigger style={boxStyle}>{label}</Tooltip.Trigger>
            <Tooltip.Content
              side="top"
              align={align}
              alignmentOffset={alignmentOffset}
              style={boxStyle}
            >
              {`Aligned ${align}${alignmentOffset === 0 ? '' : ` with a ${alignmentOffset}px offset`}.`}
            </Tooltip.Content>
          </Tooltip.Root>
        )
      })}
    </div>
  )
}
```

### Edge avoidance

Show a long hint at the leading and trailing edges and keep the arrow inside the trigger after shift or flip.

Published source: [`docs/examples/tooltip/edge.tsx`](../examples/tooltip/edge.tsx).

```tsx
import { Tooltip, useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
    leading: '\u5de6\u8fb9\u7f18',
    trailing: '\u53f3\u8fb9\u7f18',
    long: '\u5c06\u6307\u9488\u60ac\u505c\u5728\u8fb9\u7f18\u89e6\u53d1\u5668\u4e0a\u65f6\uff0c\u957f\u63d0\u793a\u4f1a\u5411\u89c6\u53e3\u4e2d\u5fc3\u65b9\u5411\u8c03\u6574\uff0c\u5e76\u4fdd\u6301\u5b8c\u6574\u53ef\u8bfb\u3002',
  },
  en: {
    leading: 'Leading edge',
    trailing: 'Trailing edge',
    long: 'A long tooltip with enough words to shift toward the viewport center at the leading edge.',
  },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function TooltipEdge() {
  const t = useP2Copy()
  return (
    <div
      data-testid="example-tooltip-edge"
      style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}
    >
      <Tooltip.Root>
        <Tooltip.Trigger>{t.leading}</Tooltip.Trigger>
        <Tooltip.Content side="top">{t.long}</Tooltip.Content>
      </Tooltip.Root>
      <Tooltip.Root>
        <Tooltip.Trigger>{t.trailing}</Tooltip.Trigger>
        <Tooltip.Content side="top">{t.long}</Tooltip.Content>
      </Tooltip.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [ContextMenu](../context-menu.md) — Pointer-positioned menu opened by right click or the context-menu key.
- [Dialog](../dialog.md) — Modal dialog with a focus trap and required title semantics.
- [DropdownMenu](../dropdown-menu.md) — Button-triggered menu with checkbox, radio, and nested submenus.
- [Popover](../popover.md) — Non-modal floating surface anchored to a trigger.
