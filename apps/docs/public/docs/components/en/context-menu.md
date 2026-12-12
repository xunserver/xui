---
name: ContextMenu
slug: context-menu
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/context-menu"
stability: stable
since: 1.0.0-rc.0
summary: Pointer-positioned menu opened by right click or the context-menu key.
parts:
  - name: ContextMenu.Root
    props: ContextMenuRootProps
    element: div
  - name: ContextMenu.Trigger
    props: ContextMenuTriggerProps
    element: span
  - name: ContextMenu.Content
    props: ContextMenuContentProps
    element: div
  - name: ContextMenu.Group
    props: ContextMenuGroupProps
    element: div
  - name: ContextMenu.Label
    props: ContextMenuLabelProps
    element: div
  - name: ContextMenu.Item
    props: ContextMenuItemProps
    element: div
  - name: ContextMenu.CheckboxItem
    props: ContextMenuCheckboxItemProps
    element: div
  - name: ContextMenu.RadioGroup
    props: ContextMenuRadioGroupProps
    element: div
  - name: ContextMenu.RadioItem
    props: ContextMenuRadioItemProps
    element: div
  - name: ContextMenu.Separator
    props: ContextMenuSeparatorProps
    element: div
  - name: ContextMenu.Sub
    props: ContextMenuSubProps
    element: div
  - name: ContextMenu.SubTrigger
    props: ContextMenuSubTriggerProps
    element: div
  - name: ContextMenu.SubContent
    props: ContextMenuSubContentProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Right-click a target to open a menu and run a command.
  - id: selection
    title: Checkbox and radio items
    description: Show checked state for checkbox and radio items in one menu.
  - id: long-label
    title: Long labels and edges
    description: Open long Chinese and English menus and submenus from leading and trailing triggers and keep them inside the viewport.
propDefaults: {}
a11y:
  keyboard:
    - keys: Context menu key
      description: Open the menu at the focused element.
    - keys: Arrow keys
      description: Move between menu items.
    - keys: Escape
      description: Close the menu and return focus to the trigger.
  notes:
    - The menu uses menu/menuitem semantics; keyboard users must reach the same commands.
theming:
  classes:
    - .x-context-menu-trigger
    - .x-menu-checkbox-item
    - .x-menu-content
    - .x-menu-item
    - .x-menu-item-indicator
    - .x-menu-label
    - .x-menu-radio-item
    - .x-menu-separator
    - .x-menu-shortcut
    - .x-menu-sub-content
    - .x-menu-sub-trigger
    - .x-menu-trigger
  dataAttributes:
    - data-tone
  cssVariables:
    - --menu-bg
    - --menu-border
    - --menu-item-highlight-bg
related:
  - popover
  - dialog
  - tooltip
  - dropdown-menu
whenToUse:
  - Use to offer actions related to the object under the pointer.
  - Use when right-click or the context-menu key should open a command menu.
  - Use when items need checkbox, radio, or nested submenu behavior.
notes:
  - ContextMenu is positioned by the pointer and exposes no side or distance props.
  - Items are not links; compose a link with render when navigation is needed.
  - Provide a keyboard path to open the menu, usually the context-menu key or an application shortcut.
  - Use DropdownMenu for button-triggered menus and Dialog for modal content.
keywords:
  - context menu
  - right click
  - command
---

## Overview

ContextMenu opens at the pointer or at the focused region. It shares item behavior with DropdownMenu but has no positioning props.

## Usage

```tsx
import { ContextMenu } from '@xunserver/xui'

<ContextMenu.Root>
  <ContextMenu.Trigger>Right-click this region</ContextMenu.Trigger>
  <ContextMenu.Content><ContextMenu.Item>Copy</ContextMenu.Item></ContextMenu.Content>
</ContextMenu.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/context-menu`. Only components that own browser state need a client boundary.

## Props

### `ContextMenu.Root`

Props type: `ContextMenuRootProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `open` | Controlled open state. | `boolean` | — |
| `defaultOpen` | Initial open state for uncontrolled usage. | `boolean` | — |
| `onOpenChange` | Called with the next open state. | `((open: boolean) => void)` | — |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

### `ContextMenu.Trigger`

Props type: `ContextMenuTriggerProps`. Renders `<span>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |

Also accepts native `<span>` props: `id`, `className`, `style`, `children`.

### `ContextMenu.Content`

Props type: `ContextMenuContentProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `onDismiss` | Called when the notification is dismissed. | `((reason: ContextMenuDismissReason) => void)` | — |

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

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |
| `typeaheadText` | Text used for typeahead matching. | `string` | — |
| `closeOnSelect` | Whether selecting an item closes the menu. | `boolean` | — |
| `onActivate` | Called when the item is activated. | `(() => void)` | — |
| `render` | Element used to render the component instead of its default element. | `ReactElement<Record<string, unknown>>` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `ContextMenu.CheckboxItem`

Props type: `ContextMenuCheckboxItemProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `checked` | Controlled checked state. | `boolean \| 'indeterminate'` | — |
| `defaultChecked` | Initial checked state for uncontrolled usage. | `boolean \| 'indeterminate'` | — |
| `onCheckedChange` | Called with the next checked state. | `((checked: boolean) => void)` | — |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |
| `typeaheadText` | Text used for typeahead matching. | `string` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `ContextMenu.RadioGroup`

Props type: `ContextMenuRadioGroupProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `value` | Current value. | `string` | — |
| `defaultValue` | Initial value for uncontrolled usage. | `string` | — |
| `onValueChange` | Called with the next selected value. | `((value: string) => void)` | — |
| `wrapFocus` | Wraps keyboard focus from the last item to the first. | `boolean` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `ContextMenu.RadioItem`

Props type: `ContextMenuRadioItemProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `value` | Current value. | `string` | — |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |
| `typeaheadText` | Text used for typeahead matching. | `string` | — |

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

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

### `ContextMenu.SubTrigger`

Props type: `ContextMenuSubTriggerProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |
| `typeaheadText` | Text used for typeahead matching. | `string` | — |
| `render` | Element used to render the component instead of its default element. | `ReactElement<Record<string, unknown>>` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `ContextMenu.SubContent`

Props type: `ContextMenuSubContentProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `align` | Alignment of the floating surface relative to its trigger. | `'start' \| 'end'` | — |
| `distance` | Distance in pixels between the trigger and the floating surface. | `number` | — |
| `alignmentOffset` | Offset along the alignment axis. | `number` | — |
| `keepInView` | Keeps the floating surface inside the viewport when possible. | `boolean` | — |
| `viewportPadding` | Minimum distance kept from the viewport edge. | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Context menu key**: Open the menu at the focused element.
- **Arrow keys**: Move between menu items.
- **Escape**: Close the menu and return focus to the trigger.

**Notes**

- The menu uses menu/menuitem semantics; keyboard users must reach the same commands.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-context-menu-trigger`
- `.x-menu-checkbox-item`
- `.x-menu-content`
- `.x-menu-item`
- `.x-menu-item-indicator`
- `.x-menu-label`
- `.x-menu-radio-item`
- `.x-menu-separator`
- `.x-menu-shortcut`
- `.x-menu-sub-content`
- `.x-menu-sub-trigger`
- `.x-menu-trigger`

**Data attributes**

- `data-tone`

**CSS variables**

- `--menu-bg`
- `--menu-border`
- `--menu-item-highlight-bg`

## Examples

### Basic usage

Right-click a target to open a menu and run a command.

Published source: [`docs/examples/context-menu/basic.tsx`](../examples/context-menu/basic.tsx).

```tsx
import { ContextMenu } from '@xunserver/xui'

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

### Checkbox and radio items

Show checked state for checkbox and radio items in one menu.

Published source: [`docs/examples/context-menu/selection.tsx`](../examples/context-menu/selection.tsx).

```tsx
import { ContextMenu } from '@xunserver/xui'

export default function ContextMenuSelection() {
  return (
    <div data-testid="example-context-menu-selection">
      <ContextMenu.Root>
        <ContextMenu.Trigger tabIndex={0}>Right-click the order row</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Label>Columns</ContextMenu.Label>
          <ContextMenu.CheckboxItem defaultChecked typeaheadText="Price">
            Price
          </ContextMenu.CheckboxItem>
          <ContextMenu.CheckboxItem typeaheadText="Volume">Volume</ContextMenu.CheckboxItem>
          <ContextMenu.Separator />
          <ContextMenu.RadioGroup defaultValue="today">
            <ContextMenu.RadioItem value="today" typeaheadText="Today">
              Today
            </ContextMenu.RadioItem>
            <ContextMenu.RadioItem value="week" typeaheadText="This week">
              This week
            </ContextMenu.RadioItem>
          </ContextMenu.RadioGroup>
        </ContextMenu.Content>
      </ContextMenu.Root>
    </div>
  )
}
```

### Long labels and edges

Open long Chinese and English menus and submenus from leading and trailing triggers and keep them inside the viewport.

Published source: [`docs/examples/context-menu/long-label.tsx`](../examples/context-menu/long-label.tsx).

```tsx
import { ContextMenu } from '@xunserver/xui'

const longEnglish =
  'Volume — This is a deliberately long translated menu label with enough words to wrap at a mobile viewport edge.'

export default function ContextMenuLongLabel() {
  return (
    <div
      data-testid="example-context-menu-long-label"
      style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}
    >
      <ContextMenu.Root>
        <ContextMenu.Trigger tabIndex={0}>Right-click the leading edge</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Label>Volume</ContextMenu.Label>
          <ContextMenu.Item typeaheadText={longEnglish}>{longEnglish}</ContextMenu.Item>
          <ContextMenu.Item typeaheadText="常量成交量">这是一个用于验证窄屏换行与视口避让的较长中文菜单项说明</ContextMenu.Item>
          <ContextMenu.Separator />
          <ContextMenu.Item typeaheadText="Copy">Copy</ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Root>
      <ContextMenu.Root>
        <ContextMenu.Trigger tabIndex={0}>Right-click the trailing edge</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Label>Volume</ContextMenu.Label>
          <ContextMenu.Item typeaheadText={longEnglish}>{longEnglish}</ContextMenu.Item>
          <ContextMenu.Sub>
            <ContextMenu.SubTrigger typeaheadText="More">More</ContextMenu.SubTrigger>
            <ContextMenu.SubContent>
              <ContextMenu.Item typeaheadText="Export">
                Export — a deliberately long submenu label that still stays inside the viewport.
              </ContextMenu.Item>
            </ContextMenu.SubContent>
          </ContextMenu.Sub>
          <ContextMenu.Item typeaheadText="Delete" {...({ 'data-tone': 'danger' } as Record<string, unknown>)}>
            Delete
          </ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Root>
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
