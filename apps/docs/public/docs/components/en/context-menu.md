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
  - id: alignment
    title: Alignment sample
    description: Show one text axis across icon, plain, checkbox, and submenu items.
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

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      leading: '\u53f3\u952e\u70b9\u51fb\u5de6\u4fa7\u533a\u57df',
      trailing: '\u53f3\u952e\u70b9\u51fb\u53f3\u4fa7\u533a\u57df',
      label: '\u6210\u4ea4\u91cf',
      longLabel:
        '\u6210\u4ea4\u91cf — \u8fd9\u662f\u4e00\u6761\u7528\u4e8e\u9a8c\u8bc1\u7a84\u5c4f\u6362\u884c\u7684\u8f83\u957f\u7ffb\u8bd1\u83dc\u5355\u9879\uff0c\u5305\u542b\u8db3\u591f\u591a\u7684\u6587\u5b57\u4ee5\u6d4b\u8bd5\u89c6\u53e3\u8fb9\u7f18\u3002',
      copy: '\u590d\u5236',
      more: '\u66f4\u591a',
      exportLabel: '\u5bfc\u51fa — \u4e00\u6761\u8f83\u957f\u4f46\u4ecd\u4fdd\u6301\u5728\u89c6\u53e3\u5185\u7684\u5b50\u83dc\u5355\u6807\u7b7e\u3002',
      deleteLabel: '\u5220\u9664',
    },
  en: {
      leading: 'Right-click the leading edge',
      trailing: 'Right-click the trailing edge',
      label: 'Volume',
      longLabel:
        'Volume — This is a deliberately long translated menu label with enough words to wrap at a mobile viewport edge.',
      copy: 'Copy',
      more: 'More',
      exportLabel: 'Export — a deliberately long submenu label that still stays inside the viewport.',
      deleteLabel: 'Delete',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

export default function ContextMenuLongLabel() {
  const t = useP2Copy()
  return (
    <div
      data-testid="example-context-menu-long-label"
      style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}
    >
      <ContextMenu.Root>
        <ContextMenu.Trigger tabIndex={0}>{t.leading}</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Label>{t.label}</ContextMenu.Label>
          <ContextMenu.Item typeaheadText={t.longLabel}>{t.longLabel}</ContextMenu.Item>
          <ContextMenu.Separator />
          <ContextMenu.Item typeaheadText={t.copy}>{t.copy}</ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Root>
      <ContextMenu.Root>
        <ContextMenu.Trigger tabIndex={0}>{t.trailing}</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Label>{t.label}</ContextMenu.Label>
          <ContextMenu.Item typeaheadText={t.longLabel}>{t.longLabel}</ContextMenu.Item>
          <ContextMenu.Sub>
            <ContextMenu.SubTrigger typeaheadText={t.more}>{t.more}</ContextMenu.SubTrigger>
            <ContextMenu.SubContent>
              <ContextMenu.Item typeaheadText={t.exportLabel}>{t.exportLabel}</ContextMenu.Item>
            </ContextMenu.SubContent>
          </ContextMenu.Sub>
          <ContextMenu.Item
            typeaheadText={t.deleteLabel}
            {...({ 'data-tone': 'danger' } as Record<string, unknown>)}
          >
            {t.deleteLabel}
          </ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Root>
    </div>
  )
}
```

### Alignment sample

Show one text axis across icon, plain, checkbox, and submenu items.

Published source: [`docs/examples/context-menu/alignment.tsx`](../examples/context-menu/alignment.tsx).

```tsx
import { ContextMenu } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      trigger: '\u64cd\u4f5c',
      icon: '\u5e26\u56fe\u6807\u9879',
      plain: '\u666e\u901a\u9879',
      unchecked: '\u672a\u9009\u4e2d',
      checked: '\u5df2\u9009\u4e2d',
      submenu: '\u5b50\u83dc\u5355',
      iconSubmenu: '\u56fe\u6807\u5b50\u83dc\u5355',
      iconSub: '\u5b50\u83dc\u5355\u56fe\u6807\u9879',
      plainSub: '\u5b50\u83dc\u5355\u666e\u901a\u9879',
    },
  en: {
      trigger: 'Actions',
      icon: 'Icon item',
      plain: 'Plain item',
      unchecked: 'Unchecked',
      checked: 'Checked',
      submenu: 'Submenu',
      iconSubmenu: 'Icon submenu',
      iconSub: 'Icon sub item',
      plainSub: 'Plain sub item',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

function BulletIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="4" fill="currentColor" />
    </svg>
  )
}

export default function ContextMenuAlignment() {
  const t = useP2Copy()
  return (
    <div data-testid="example-context-menu-alignment">
      <ContextMenu.Root>
        <ContextMenu.Trigger tabIndex={0}>{t.trigger}</ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Item typeaheadText={t.icon}>
            <BulletIcon />
            {t.icon}
          </ContextMenu.Item>
          <ContextMenu.Item typeaheadText={t.plain}>{t.plain}</ContextMenu.Item>
          <ContextMenu.CheckboxItem checked={false} typeaheadText={t.unchecked}>
            {t.unchecked}
          </ContextMenu.CheckboxItem>
          <ContextMenu.CheckboxItem checked typeaheadText={t.checked}>
            {t.checked}
          </ContextMenu.CheckboxItem>
          <ContextMenu.Sub>
            <ContextMenu.SubTrigger typeaheadText={t.submenu}>{t.submenu}</ContextMenu.SubTrigger>
            <ContextMenu.SubContent>
              <ContextMenu.Item typeaheadText={t.iconSub}>
                <BulletIcon />
                {t.iconSub}
              </ContextMenu.Item>
              <ContextMenu.Item typeaheadText={t.plainSub}>{t.plainSub}</ContextMenu.Item>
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

- [Dialog](../dialog.md) — Modal dialog with a focus trap and required title semantics.
- [DropdownMenu](../dropdown-menu.md) — Button-triggered menu with checkbox, radio, and nested submenus.
- [Popover](../popover.md) — Non-modal floating surface anchored to a trigger.
- [Tooltip](../tooltip.md) — Non-interactive floating hint shown on hover or focus.
