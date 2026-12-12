---
name: ContextMenu
nameZh: 上下文菜单
slug: context-menu
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/context-menu"
stability: stable
since: 1.0.0-rc.0
summary: 由右键或上下文菜单键在指针位置打开的菜单。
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
    title: 基础用法
    description: 在目标区域右键打开菜单，并执行一条命令。
  - id: selection
    title: 多选与单选
    description: 在同一菜单中展示复选项和单选项的勾选状态。
  - id: long-label
    title: 长翻译与边缘
    description: 在靠左和靠右的触发区展示长中英文菜单与子菜单，验证视口避让。
  - id: alignment
    title: 对齐样板
    description: 展示带图标、无图标、复选与子菜单项的文字轴对齐。
propDefaults: {}
a11y:
  keyboard:
    - keys: Context menu key
      descriptionZh: 在焦点位置打开菜单。
    - keys: Arrow keys
      descriptionZh: 在菜单项之间移动。
    - keys: Escape
      descriptionZh: 关闭菜单并把焦点还给触发位置。
  notes:
    - 菜单使用 menu/menuitem 语义；键盘必须能到达同一组命令。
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
contentLocale: zh-CN
whenToUse:
  - 需要在指针位置提供与当前对象相关的操作时使用。
  - 需要右键或上下文菜单键打开一组命令时使用。
  - 需要菜单项包含复选、单选或子菜单时使用。
notes:
  - ContextMenu 由指针位置决定位置，不暴露 side/distance 等定位属性。
  - 菜单项不是链接；需要导航时通过 render 组合链接组件。
  - 必须保证键盘用户也能打开菜单（上下文菜单键或应用提供的替代入口）。
  - 需要按钮触发的菜单用 DropdownMenu；需要模态内容用 Dialog。
keywords:
  - 上下文菜单
  - 右键
  - 菜单
propsZh:
  open: 受控的展开状态。
  defaultOpen: 非受控用法下的初始展开状态。
  onOpenChange: 展开状态变化时返回下一个状态。
  onDismiss: 请求关闭时调用。
---

## Overview

ContextMenu 在指针位置打开一组与当前对象相关的命令，支持复选、单选和子菜单。它的位置由指针决定，不暴露定位属性。

## Usage

需要右键或上下文菜单键打开命令时使用；按钮触发的菜单用 DropdownMenu。

```tsx
import { ContextMenu } from '@xunserver/xui'

<ContextMenu.Root>
  <ContextMenu.Trigger>Right-click this region</ContextMenu.Trigger>
  <ContextMenu.Content><ContextMenu.Item>Copy</ContextMenu.Item></ContextMenu.Content>
</ContextMenu.Root>
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/context-menu` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
