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
  - id: alignment
    title: Alignment sample
    description: Show one text axis across icon, plain, checkbox, and submenu items.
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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
