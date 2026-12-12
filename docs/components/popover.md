---
name: Popover
nameZh: 气泡卡片
slug: popover
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/popover"
stability: stable
since: 1.0.0-rc.0
summary: 锚定在触发器上的非模态浮层。
parts:
  - name: Popover.Root
    props: PopoverRootProps
    element: div
  - name: Popover.Trigger
    props: PopoverTriggerProps
    element: button
  - name: Popover.Content
    props: PopoverContentProps
    element: div
  - name: Popover.Close
    props: PopoverCloseProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 点击触发器打开包含交互内容的气泡卡片。
  - id: controlled
    title: 受控用法
    description: 用 open/onOpenChange 控制浮层，并在外部展示状态。
  - id: placement
    title: 侧向定位
    description: 把气泡卡片放在触发器右侧，并在窄屏上自动避让。
  - id: filter
    title: 快速筛选
    description: 在紧凑气泡中组合复选项与操作按钮，适合轻量筛选。
propDefaults:
  side: bottom
  distance: "4"
  align: center
  viewportPadding: "8"
a11y:
  keyboard:
    - keys: Escape
      descriptionZh: 关闭浮层并把焦点还给触发器。
    - keys: Tab
      descriptionZh: 在非模态内容中按正常顺序移动焦点。
  notes:
    - 非模态浮层仍必须支持键盘操作；触发器应暴露展开状态。
theming:
  classes:
    - .x-popover-close
    - .x-popover-content
    - .x-popover-trigger
  dataAttributes: []
  cssVariables:
    - --popover-bg
    - --popover-border
related:
  - dialog
  - tooltip
  - dropdown-menu
  - context-menu
contentLocale: zh-CN
whenToUse:
  - 需要点击触发器后展示一组交互内容（筛选、设置、简短表单）时使用。
  - 内容需要承载按钮、输入或链接，而不是纯文字提示时使用。
  - 需要非模态浮层，允许用户继续与页面其他部分交互时使用。
notes:
  - 纯文字说明用 Tooltip；完整模态任务用 Dialog 或 Drawer。
  - Popover 不是菜单；需要键盘菜单语义时用 DropdownMenu 或 ContextMenu。
  - 浮层会自动避让视口；不要再用固定定位覆盖这一行为。
  - 触发器必须能通过键盘打开，并提供明确的展开状态。
keywords:
  - 气泡卡片
  - 浮层
  - 非模态
propsZh:
  open: 受控的打开状态。
  defaultOpen: 非受控用法下的初始打开状态。
  onOpenChange: 打开状态变化时返回下一个状态。
  onDismiss: 请求关闭时调用，通常由 Escape 或外部交互触发。
  side: 浮层相对触发器的首选方向。
  distance: 触发器与浮层之间的距离。
  align: 浮层相对触发器的对齐方式。
  keepInView: 在可能的情况下让浮层保持位于视口内。
  viewportPadding: 浮层与视口边缘保持的最小距离。
---

## Overview

Popover 把可交互的浮层锚定到触发器上。纯文字提示用 Tooltip，完整模态任务用 Dialog；Popover 本身是非模态的。

## Usage

点击触发器打开气泡卡片；内容可以包含按钮、输入等交互元素。

```tsx
import { Popover } from '@xunserver/xui'

<Popover.Root>
  <Popover.Trigger>Details</Popover.Trigger>
  <Popover.Content>Account details</Popover.Content>
</Popover.Root>
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/popover` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
