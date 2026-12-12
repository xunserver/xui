---
name: DropdownMenu
slug: dropdown-menu
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/dropdown-menu"
stability: stable
since: 1.0.0-rc.0
summary: Button-triggered menu with checkbox, radio, and nested submenus.
parts:
  - name: DropdownMenu.Root
    props: DropdownMenuRootProps
    element: div
  - name: DropdownMenu.Trigger
    props: DropdownMenuTriggerProps
    element: button
  - name: DropdownMenu.Content
    props: DropdownMenuContentProps
    element: div
  - name: DropdownMenu.Group
    props: DropdownMenuGroupProps
    element: div
  - name: DropdownMenu.Label
    props: DropdownMenuLabelProps
    element: div
  - name: DropdownMenu.Item
    props: DropdownMenuItemProps
    element: div
  - name: DropdownMenu.CheckboxItem
    props: DropdownMenuCheckboxItemProps
    element: div
  - name: DropdownMenu.RadioGroup
    props: DropdownMenuRadioGroupProps
    element: div
  - name: DropdownMenu.RadioItem
    props: DropdownMenuRadioItemProps
    element: div
  - name: DropdownMenu.Separator
    props: DropdownMenuSeparatorProps
    element: div
  - name: DropdownMenu.Sub
    props: DropdownMenuSubProps
    element: div
  - name: DropdownMenu.SubTrigger
    props: DropdownMenuSubTriggerProps
    element: div
  - name: DropdownMenu.SubContent
    props: DropdownMenuSubContentProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Open a menu from a button and run a command.
  - id: placement
    title: Placement and alignment
    description: Place the menu above the trigger and align it to the end with side and align.
  - id: states
    title: Full menu state set
    description: Show groups, shortcuts, radios, checkboxes, submenus, disabled items, and a danger item.
propDefaults:
  side: bottom
  distance: "4"
  align: start
  viewportPadding: "8"
a11y:
  keyboard:
    - keys: Arrow keys
      description: Move between menu items.
    - keys: Enter
      description: Activate the focused item.
    - keys: Escape
      description: Close the menu and return focus to the trigger.
    - keys: Character keys
      description: Jump to a matching item by typeahead.
  notes:
    - The menu uses menu/menuitem semantics; submenus stay associated with their parent item.
theming:
  classes:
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
  - context-menu
whenToUse:
  - Use when a button should reveal a set of commands that is too large to lay out directly.
  - Use for checkbox items, radio items, or nested submenus.
  - Use when the full menu keyboard model is required.
notes:
  - Items are not links; compose a router link with render for navigation.
  - The trigger must expose its expanded state and remain keyboard operable.
  - Do not put long forms in a DropdownMenu; use Popover or Dialog for complex content.
  - Separate destructive commands and state the consequence in the label.
keywords:
  - dropdown menu
  - submenu
  - checkbox item
---

## Overview

DropdownMenu is an action menu attached to a button. It supports checkbox items, radio groups, and nested submenus.

## Usage

```tsx
import { DropdownMenu } from '@xunserver/xui'

<DropdownMenu.Root>
  <DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
  <DropdownMenu.Content><DropdownMenu.Item>Buy</DropdownMenu.Item></DropdownMenu.Content>
</DropdownMenu.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/dropdown-menu`. Only components that own browser state need a client boundary.

## Props

### `DropdownMenu.Root`

Props type: `DropdownMenuRootProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `open` | Controlled open state. | `boolean` | — |
| `defaultOpen` | Initial open state for uncontrolled usage. | `boolean` | — |
| `onOpenChange` | Called with the next open state. | `((open: boolean) => void)` | — |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

### `DropdownMenu.Trigger`

Props type: `DropdownMenuTriggerProps`. Renders `<button>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `render` | Element used to render the component instead of its default element. | `ReactElement<Record<string, unknown>>` | — |

Also accepts native `<button>` props: `type`, `name`, `value`, `disabled`, `form`, `onClick`, `onFocus`, `onBlur`, `className`, `children`.

### `DropdownMenu.Content`

Props type: `DropdownMenuContentProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `side` | Preferred side of the trigger for the floating surface. | `'top' \| 'right' \| 'bottom' \| 'left'` | `bottom` |
| `distance` | Distance in pixels between the trigger and the floating surface. | `number` | `4` |
| `align` | Alignment of the floating surface relative to its trigger. | `'start' \| 'center' \| 'end'` | `start` |
| `alignmentOffset` | Offset along the alignment axis. | `number` | — |
| `keepInView` | Keeps the floating surface inside the viewport when possible. | `boolean` | — |
| `viewportPadding` | Minimum distance kept from the viewport edge. | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | `8` |
| `onDismiss` | Called when the notification is dismissed. | `((reason: DropdownMenuDismissReason) => void)` | — |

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

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |
| `typeaheadText` | Text used for typeahead matching. | `string` | — |
| `closeOnSelect` | Whether selecting an item closes the menu. | `boolean` | — |
| `onActivate` | Called when the item is activated. | `(() => void)` | — |
| `render` | Element used to render the component instead of its default element. | `ReactElement<Record<string, unknown>>` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `DropdownMenu.CheckboxItem`

Props type: `DropdownMenuCheckboxItemProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `checked` | Controlled checked state. | `boolean \| 'indeterminate'` | — |
| `defaultChecked` | Initial checked state for uncontrolled usage. | `boolean \| 'indeterminate'` | — |
| `onCheckedChange` | Called with the next checked state. | `((checked: boolean) => void)` | — |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |
| `typeaheadText` | Text used for typeahead matching. | `string` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `DropdownMenu.RadioGroup`

Props type: `DropdownMenuRadioGroupProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `value` | Current value. | `string` | — |
| `defaultValue` | Initial value for uncontrolled usage. | `string` | — |
| `onValueChange` | Called with the next selected value. | `((value: string) => void)` | — |
| `wrapFocus` | Wraps keyboard focus from the last item to the first. | `boolean` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `DropdownMenu.RadioItem`

Props type: `DropdownMenuRadioItemProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `value` | Current value. | `string` | — |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |
| `typeaheadText` | Text used for typeahead matching. | `string` | — |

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

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `children` | Child content rendered inside the component. | `ReactNode` | — |

### `DropdownMenu.SubTrigger`

Props type: `DropdownMenuSubTriggerProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `disabled` | Disables the control and removes it from interaction. | `boolean` | — |
| `typeaheadText` | Text used for typeahead matching. | `string` | — |
| `render` | Element used to render the component instead of its default element. | `ReactElement<Record<string, unknown>>` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

### `DropdownMenu.SubContent`

Props type: `DropdownMenuSubContentProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `align` | Alignment of the floating surface relative to its trigger. | `'start' \| 'end'` | `start` |
| `distance` | Distance in pixels between the trigger and the floating surface. | `number` | `4` |
| `alignmentOffset` | Offset along the alignment axis. | `number` | — |
| `keepInView` | Keeps the floating surface inside the viewport when possible. | `boolean` | — |
| `viewportPadding` | Minimum distance kept from the viewport edge. | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | `8` |
| `onDismiss` | Called when the notification is dismissed. | `((reason: DropdownMenuDismissReason) => void)` | — |

Also accepts native `<div>` props: `id`, `className`, `style`, `role`, `onClick`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Arrow keys**: Move between menu items.
- **Enter**: Activate the focused item.
- **Escape**: Close the menu and return focus to the trigger.
- **Character keys**: Jump to a matching item by typeahead.

**Notes**

- The menu uses menu/menuitem semantics; submenus stay associated with their parent item.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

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

Open a menu from a button and run a command.

Published source: [`docs/examples/dropdown-menu/basic.tsx`](../examples/dropdown-menu/basic.tsx).

```tsx
import { DropdownMenu } from '@xunserver/xui'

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

### Placement and alignment

Place the menu above the trigger and align it to the end with side and align.

Published source: [`docs/examples/dropdown-menu/placement.tsx`](../examples/dropdown-menu/placement.tsx).

```tsx
import { DropdownMenu } from '@xunserver/xui'

export default function DropdownMenuPlacement() {
  return (
    <div data-testid="example-dropdown-menu-placement">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger>Row actions</DropdownMenu.Trigger>
        <DropdownMenu.Content side="top" align="end">
          <DropdownMenu.Label>Order #4812</DropdownMenu.Label>
          <DropdownMenu.Item typeaheadText="Duplicate">Duplicate</DropdownMenu.Item>
          <DropdownMenu.Item typeaheadText="Move to top">Move to top</DropdownMenu.Item>
          <DropdownMenu.Separator />
          <DropdownMenu.Item typeaheadText="Cancel order" disabled>
            Cancel order
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </div>
  )
}
```

### Full menu state set

Show groups, shortcuts, radios, checkboxes, submenus, disabled items, and a danger item.

Published source: [`docs/examples/dropdown-menu/states.tsx`](../examples/dropdown-menu/states.tsx).

```tsx
import { DropdownMenu } from '@xunserver/xui'

export default function DropdownMenuStates() {
  return (
    <div data-testid="example-dropdown-menu-states">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
        <DropdownMenu.Content style={{ minWidth: 232 }}>
          <DropdownMenu.Label>Actions</DropdownMenu.Label>
          <DropdownMenu.Item typeaheadText="Open details">
            Open details
            <span className="x-menu-shortcut">↵</span>
          </DropdownMenu.Item>
          <DropdownMenu.Item typeaheadText="Copy ID">
            Copy ID
            <span className="x-menu-shortcut">Ctrl C</span>
          </DropdownMenu.Item>
          <DropdownMenu.Item typeaheadText="Rename">Rename</DropdownMenu.Item>
          <DropdownMenu.Separator />
          <DropdownMenu.Label>Display</DropdownMenu.Label>
          <DropdownMenu.CheckboxItem defaultChecked typeaheadText="Show completed">
            Show completed
          </DropdownMenu.CheckboxItem>
          <DropdownMenu.RadioGroup defaultValue="default">
            <DropdownMenu.RadioItem value="compact" typeaheadText="Compact">
              Compact
            </DropdownMenu.RadioItem>
            <DropdownMenu.RadioItem value="default" typeaheadText="Default">
              Default
            </DropdownMenu.RadioItem>
            <DropdownMenu.RadioItem value="comfortable" typeaheadText="Comfortable">
              Comfortable
            </DropdownMenu.RadioItem>
          </DropdownMenu.RadioGroup>
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger typeaheadText="Sort by">Sort by</DropdownMenu.SubTrigger>
            <DropdownMenu.SubContent>
              <DropdownMenu.RadioGroup defaultValue="created">
                <DropdownMenu.RadioItem value="created" typeaheadText="Created">
                  Created
                </DropdownMenu.RadioItem>
                <DropdownMenu.RadioItem value="name" typeaheadText="Name">
                  Name
                </DropdownMenu.RadioItem>
              </DropdownMenu.RadioGroup>
            </DropdownMenu.SubContent>
          </DropdownMenu.Sub>
          <DropdownMenu.Separator />
          <DropdownMenu.Item disabled typeaheadText="Export">
            Export (unavailable)
          </DropdownMenu.Item>
          <DropdownMenu.Item
            typeaheadText="Delete record"
            {...({ 'data-tone': 'danger' } as Record<string, unknown>)}
          >
            Delete record
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [ContextMenu](../context-menu.md) — Pointer-positioned menu opened by right click or the context-menu key.
- [Dialog](../dialog.md) — Modal dialog with a focus trap and required title semantics.
- [Popover](../popover.md) — Non-modal floating surface anchored to a trigger.
- [Tooltip](../tooltip.md) — Non-interactive floating hint shown on hover or focus.
