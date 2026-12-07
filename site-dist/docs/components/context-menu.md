---
name: "ContextMenu"
slug: "context-menu"
category: "overlay"
package: "@xui/react"
importPath: "@xui/react/context-menu"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Pointer-positioned menu opened by right click or the context-menu key."
parts:
  - name: "ContextMenu.Root"
    props: "ContextMenuRootProps"
    element: "div"
  - name: "ContextMenu.Trigger"
    props: "ContextMenuTriggerProps"
    element: "span"
  - name: "ContextMenu.Content"
    props: "ContextMenuContentProps"
    element: "div"
  - name: "ContextMenu.Group"
    props: "ContextMenuGroupProps"
    element: "div"
  - name: "ContextMenu.Label"
    props: "ContextMenuLabelProps"
    element: "div"
  - name: "ContextMenu.Item"
    props: "ContextMenuItemProps"
    element: "div"
  - name: "ContextMenu.CheckboxItem"
    props: "ContextMenuCheckboxItemProps"
    element: "div"
  - name: "ContextMenu.RadioGroup"
    props: "ContextMenuRadioGroupProps"
    element: "div"
  - name: "ContextMenu.RadioItem"
    props: "ContextMenuRadioItemProps"
    element: "div"
  - name: "ContextMenu.Separator"
    props: "ContextMenuSeparatorProps"
    element: "div"
  - name: "ContextMenu.Sub"
    props: "ContextMenuSubProps"
    element: "div"
  - name: "ContextMenu.SubTrigger"
    props: "ContextMenuSubTriggerProps"
    element: "div"
  - name: "ContextMenu.SubContent"
    props: "ContextMenuSubContentProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "The context-menu key opens the menu; Arrow keys and Escape work as in DropdownMenu."
  notes:
    - "ContextMenu is pointer-positioned and exposes no positioning props."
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
  - "dropdown-menu"
---

## Overview

ContextMenu opens at the pointer or at the focused region. It shares item behavior with DropdownMenu but has no positioning props.

## Usage

```tsx
import { ContextMenu } from '@xui/react'

<ContextMenu.Root>
  <ContextMenu.Trigger>Right-click this region</ContextMenu.Trigger>
  <ContextMenu.Content><ContextMenu.Item>Copy</ContextMenu.Item></ContextMenu.Content>
</ContextMenu.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/context-menu`. Only components that own browser state need a client boundary.

## Props

### `ContextMenu.Root`

Props type: `ContextMenuRootProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `open` | `boolean` | yes | — |
| `defaultOpen` | `boolean` | yes | — |
| `onOpenChange` | `((open: boolean) => void)` | yes | — |
| `children` | `ReactNode` | yes | — |

### `ContextMenu.Trigger`

Props type: `ContextMenuTriggerProps`. Renders `<span>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `disabled` | `boolean` | yes | — |

Also accepts native `<span>` props: `id`, `className`, `style`, `children`.

### `ContextMenu.Content`

Props type: `ContextMenuContentProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `onDismiss` | `((reason: ContextMenuDismissReason) => void)` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `ContextMenu.Group`

Props type: `ContextMenuGroupProps`. Renders `<div>`.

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

### `ContextMenu.Label`

Props type: `ContextMenuLabelProps`. Renders `<div>`.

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

### `ContextMenu.Item`

Props type: `ContextMenuItemProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `disabled` | `boolean` | yes | — |
| `typeaheadText` | `string` | yes | — |
| `closeOnSelect` | `boolean` | yes | — |
| `onActivate` | `(() => void)` | yes | — |
| `render` | `ReactElement<Record<string, unknown>>` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `ContextMenu.CheckboxItem`

Props type: `ContextMenuCheckboxItemProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `checked` | `boolean \| 'indeterminate'` | yes | — |
| `defaultChecked` | `boolean \| 'indeterminate'` | yes | — |
| `onCheckedChange` | `((checked: boolean) => void)` | yes | — |
| `disabled` | `boolean` | yes | — |
| `typeaheadText` | `string` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `ContextMenu.RadioGroup`

Props type: `ContextMenuRadioGroupProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `value` | `string` | yes | — |
| `defaultValue` | `string` | yes | — |
| `onValueChange` | `((value: string) => void)` | yes | — |
| `wrapFocus` | `boolean` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `ContextMenu.RadioItem`

Props type: `ContextMenuRadioItemProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `value` | `string` | no | — |
| `disabled` | `boolean` | yes | — |
| `typeaheadText` | `string` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `ContextMenu.Separator`

Props type: `ContextMenuSeparatorProps`. Renders `<div>`.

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

### `ContextMenu.Sub`

Props type: `ContextMenuSubProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `children` | `ReactNode` | yes | — |

### `ContextMenu.SubTrigger`

Props type: `ContextMenuSubTriggerProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `disabled` | `boolean` | yes | — |
| `typeaheadText` | `string` | yes | — |
| `render` | `ReactElement<Record<string, unknown>>` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `ContextMenu.SubContent`

Props type: `ContextMenuSubContentProps`. Renders `<div>`.

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `align` | `'start' \| 'end'` | yes | — |
| `distance` | `number` | yes | — |
| `alignmentOffset` | `number` | yes | — |
| `keepInView` | `boolean` | yes | — |
| `viewportPadding` | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | yes | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- The context-menu key opens the menu; Arrow keys and Escape work as in DropdownMenu.

**Notes**

- ContextMenu is pointer-positioned and exposes no positioning props.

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

Published source: [`docs/examples/context-menu/basic.tsx`](../examples/context-menu/basic.tsx).

```tsx
import { ContextMenu } from '@xui/react'

export default function ContextMenuBasic() {
  return (
    <div data-testid="example-context-menu-basic">
      <ContextMenu.Root>
        <ContextMenu.Trigger tabIndex={0}>Right-click this region</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Item typeaheadText="Copy">Copy</ContextMenu.Item>
          <ContextMenu.Item typeaheadText="Paste" disabled>Paste</ContextMenu.Item>
          <ContextMenu.Separator />
          <ContextMenu.Sub>
            <ContextMenu.SubTrigger typeaheadText="More">More</ContextMenu.SubTrigger>
            <ContextMenu.SubContent>
              <ContextMenu.Item typeaheadText="Export">Export</ContextMenu.Item>
            </ContextMenu.SubContent>
          </ContextMenu.Sub>
        </ContextMenu.Content>
      </ContextMenu.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Dialog](./dialog.md) — Modal dialog with a focus trap and required title semantics.
- [DropdownMenu](./dropdown-menu.md) — Button-triggered menu with checkbox, radio, and nested submenus.
- [Popover](./popover.md) — Non-modal floating surface anchored to a trigger.
- [Tooltip](./tooltip.md) — Non-interactive floating hint shown on hover or focus.
