---
name: "DropdownMenu"
slug: "dropdown-menu"
category: "overlay"
package: "@xui/react"
importPath: "@xui/react/dropdown-menu"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Button-triggered menu with checkbox, radio, and nested submenus."
parts:
  - name: "DropdownMenu.Root"
    props: "DropdownMenuRootProps"
    element: "div"
  - name: "DropdownMenu.Trigger"
    props: "DropdownMenuTriggerProps"
    element: "button"
  - name: "DropdownMenu.Content"
    props: "DropdownMenuContentProps"
    element: "div"
  - name: "DropdownMenu.Group"
    props: "DropdownMenuGroupProps"
    element: "div"
  - name: "DropdownMenu.Label"
    props: "DropdownMenuLabelProps"
    element: "div"
  - name: "DropdownMenu.Item"
    props: "DropdownMenuItemProps"
    element: "div"
  - name: "DropdownMenu.CheckboxItem"
    props: "DropdownMenuCheckboxItemProps"
    element: "div"
  - name: "DropdownMenu.RadioGroup"
    props: "DropdownMenuRadioGroupProps"
    element: "div"
  - name: "DropdownMenu.RadioItem"
    props: "DropdownMenuRadioItemProps"
    element: "div"
  - name: "DropdownMenu.Separator"
    props: "DropdownMenuSeparatorProps"
    element: "div"
  - name: "DropdownMenu.Sub"
    props: "DropdownMenuSubProps"
    element: "div"
  - name: "DropdownMenu.SubTrigger"
    props: "DropdownMenuSubTriggerProps"
    element: "div"
  - name: "DropdownMenu.SubContent"
    props: "DropdownMenuSubContentProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: 
  side: "bottom"
  distance: "4"
  align: "start"
  viewportPadding: "8"
a11y:
  keyboard:
    - "Arrow keys move, Enter activates, Escape closes, typeahead jumps to items."
  notes:
    - "Menu items are not links; compose a link with render when navigation is needed."
theming:
  classes:
    - ".xui-menu-checkbox-item"
    - ".xui-menu-content"
    - ".xui-menu-item"
    - ".xui-menu-item-indicator"
    - ".xui-menu-label"
    - ".xui-menu-radio-item"
    - ".xui-menu-separator"
    - ".xui-menu-sub-content"
    - ".xui-menu-sub-trigger"
    - ".xui-menu-trigger"
  dataAttributes: []
  cssVariables:
    - "--menu-bg"
    - "--menu-border"
    - "--menu-item-highlight-bg"
related:
  - "popover"
  - "dialog"
  - "tooltip"
  - "context-menu"
---

## Overview

DropdownMenu is an action menu attached to a button. It supports checkbox items, radio groups, and nested submenus.

## Usage

```tsx
import { DropdownMenu } from '@xui/react'

<DropdownMenu.Root>
  <DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
  <DropdownMenu.Content><DropdownMenu.Item>Buy</DropdownMenu.Item></DropdownMenu.Content>
</DropdownMenu.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/dropdown-menu`. Only components that own browser state need a client boundary.

## Props

### `DropdownMenu.Root`

Props type: `DropdownMenuRootProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `open` | `boolean` | yes | — |
| `defaultOpen` | `boolean` | yes | — |
| `onOpenChange` | `((open: boolean) => void)` | yes | — |
| `children` | `ReactNode` | yes | — |

### `DropdownMenu.Trigger`

Props type: `DropdownMenuTriggerProps`. Renders `<button>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `render` | `ReactElement<Record<string, unknown>>` | yes | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

### `DropdownMenu.Content`

Props type: `DropdownMenuContentProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | yes | `bottom` |
| `distance` | `number` | yes | `4` |
| `align` | `'start' \| 'center' \| 'end'` | yes | `start` |
| `alignmentOffset` | `number` | yes | — |
| `keepInView` | `boolean` | yes | — |
| `viewportPadding` | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | yes | `8` |
| `onDismiss` | `((reason: DropdownMenuDismissReason) => void)` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `DropdownMenu.Group`

Props type: `DropdownMenuGroupProps`. Renders `<div>`.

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

### `DropdownMenu.Label`

Props type: `DropdownMenuLabelProps`. Renders `<div>`.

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

### `DropdownMenu.Item`

Props type: `DropdownMenuItemProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `disabled` | `boolean` | yes | — |
| `typeaheadText` | `string` | yes | — |
| `closeOnSelect` | `boolean` | yes | — |
| `onActivate` | `(() => void)` | yes | — |
| `render` | `ReactElement<Record<string, unknown>>` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `DropdownMenu.CheckboxItem`

Props type: `DropdownMenuCheckboxItemProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `checked` | `boolean \| 'indeterminate'` | yes | — |
| `defaultChecked` | `boolean \| 'indeterminate'` | yes | — |
| `onCheckedChange` | `((checked: boolean) => void)` | yes | — |
| `disabled` | `boolean` | yes | — |
| `typeaheadText` | `string` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `DropdownMenu.RadioGroup`

Props type: `DropdownMenuRadioGroupProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `value` | `string` | yes | — |
| `defaultValue` | `string` | yes | — |
| `onValueChange` | `((value: string) => void)` | yes | — |
| `wrapFocus` | `boolean` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `DropdownMenu.RadioItem`

Props type: `DropdownMenuRadioItemProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `value` | `string` | no | — |
| `disabled` | `boolean` | yes | — |
| `typeaheadText` | `string` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `DropdownMenu.Separator`

Props type: `DropdownMenuSeparatorProps`. Renders `<div>`.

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

### `DropdownMenu.Sub`

Props type: `DropdownMenuSubProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `children` | `ReactNode` | yes | — |

### `DropdownMenu.SubTrigger`

Props type: `DropdownMenuSubTriggerProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `disabled` | `boolean` | yes | — |
| `typeaheadText` | `string` | yes | — |
| `render` | `ReactElement<Record<string, unknown>>` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `DropdownMenu.SubContent`

Props type: `DropdownMenuSubContentProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `align` | `'start' \| 'end'` | yes | `start` |
| `distance` | `number` | yes | `4` |
| `alignmentOffset` | `number` | yes | — |
| `keepInView` | `boolean` | yes | — |
| `viewportPadding` | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | yes | `8` |
| `onDismiss` | `((reason: DropdownMenuDismissReason) => void)` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- Arrow keys move, Enter activates, Escape closes, typeahead jumps to items.

**Notes**

- Menu items are not links; compose a link with render when navigation is needed.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-menu-checkbox-item`
- `.xui-menu-content`
- `.xui-menu-item`
- `.xui-menu-item-indicator`
- `.xui-menu-label`
- `.xui-menu-radio-item`
- `.xui-menu-separator`
- `.xui-menu-sub-content`
- `.xui-menu-sub-trigger`
- `.xui-menu-trigger`

**Data attributes**

_None._

**CSS variables**

- `--menu-bg`
- `--menu-border`
- `--menu-item-highlight-bg`

## Examples

### `basic`

Published source: [`docs/examples/dropdown-menu/basic.tsx`](../examples/dropdown-menu/basic.tsx).

```tsx
import { DropdownMenu } from '@xui/react'

export default function DropdownMenuBasic() {
  return (
    <div data-testid="example-dropdown-menu-basic">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <DropdownMenu.Label>Trade</DropdownMenu.Label>
          <DropdownMenu.Item typeaheadText="Buy">Buy</DropdownMenu.Item>
          <DropdownMenu.Item typeaheadText="Sell" disabled>Sell</DropdownMenu.Item>
          <DropdownMenu.Separator />
          <DropdownMenu.CheckboxItem defaultChecked typeaheadText="Auto">
            Auto refresh
          </DropdownMenu.CheckboxItem>
          <DropdownMenu.RadioGroup defaultValue="day">
            <DropdownMenu.RadioItem value="day" typeaheadText="Day">Day</DropdownMenu.RadioItem>
            <DropdownMenu.RadioItem value="week" typeaheadText="Week">Week</DropdownMenu.RadioItem>
          </DropdownMenu.RadioGroup>
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger typeaheadText="More">More</DropdownMenu.SubTrigger>
            <DropdownMenu.SubContent>
              <DropdownMenu.Item typeaheadText="Export">Export</DropdownMenu.Item>
            </DropdownMenu.SubContent>
          </DropdownMenu.Sub>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [ContextMenu](./context-menu.md) — Pointer-positioned menu opened by right click or the context-menu key.
- [Dialog](./dialog.md) — Modal dialog with a focus trap and required title semantics.
- [Popover](./popover.md) — Non-modal floating surface anchored to a trigger.
- [Tooltip](./tooltip.md) — Non-interactive floating hint shown on hover or focus.
