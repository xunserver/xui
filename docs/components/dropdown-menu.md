---
name: DropdownMenu
nameZh: 下拉菜单
slug: dropdown-menu
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/dropdown-menu"
stability: stable
since: 1.0.0-rc.0
summary: 由按钮触发的菜单，支持复选、单选和嵌套子菜单。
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
    title: 基础用法
    description: 由按钮打开菜单，并执行一条命令。
  - id: placement
    title: 定位与对齐
    description: 用 side 与 align 把菜单放到触发器的上方并右对齐。
  - id: states
    title: 完整菜单状态
    description: 展示分组、快捷键、单选、复选、子菜单、禁用与危险项。
  - id: alignment
    title: 对齐样板
    description: 展示带图标、无图标、复选与子菜单项的文字轴对齐。
propDefaults:
  side: bottom
  distance: "4"
  align: start
  viewportPadding: "8"
a11y:
  keyboard:
    - keys: Arrow keys
      descriptionZh: 在菜单项之间移动。
    - keys: Enter
      descriptionZh: 执行当前菜单项。
    - keys: Escape
      descriptionZh: 关闭菜单并把焦点还给触发器。
    - keys: Character keys
      descriptionZh: 按文本预输入跳转到匹配项。
  notes:
    - 菜单使用 menu/menuitem 语义；子菜单与父项保持关联。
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
contentLocale: zh-CN
whenToUse:
  - 需要按钮触发一组命令、并且命令数量不适合直接铺开时使用。
  - 需要复选、单选或嵌套子菜单时使用。
  - 需要完整的菜单键盘模型（方向键、Escape、预输入）时使用。
notes:
  - 菜单项不是链接；需要导航时通过 render 组合路由链接。
  - 触发按钮应暴露展开状态，并保持可键盘操作。
  - 不要用 DropdownMenu 承载长表单；复杂内容用 Popover 或 Dialog。
  - 危险命令应与普通命令分开，并在文案中说明后果。
keywords:
  - 下拉菜单
  - 菜单
  - 命令
propsZh:
  open: 受控的展开状态。
  defaultOpen: 非受控用法下的初始展开状态。
  onOpenChange: 展开状态变化时返回下一个状态。
  closeOnSelect: 选择菜单项后是否关闭菜单。
---

## Overview

DropdownMenu 由按钮触发，提供完整的菜单键盘模型，并支持复选、单选和嵌套子菜单。菜单项不是链接。

## Usage

需要把一组命令收进按钮菜单时使用；需要导航时通过 `render` 组合链接组件。

```tsx
import { DropdownMenu } from '@xunserver/xui'

<DropdownMenu.Root>
  <DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
  <DropdownMenu.Content><DropdownMenu.Item>Buy</DropdownMenu.Item></DropdownMenu.Content>
</DropdownMenu.Root>
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/dropdown-menu` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
