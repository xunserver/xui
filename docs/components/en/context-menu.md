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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
