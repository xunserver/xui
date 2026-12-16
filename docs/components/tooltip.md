---
name: Tooltip
nameZh: 文字提示
slug: tooltip
category: overlay
package: "@xunserver/xui"
importPath: "@xunserver/xui/tooltip"
stability: stable
since: 1.0.0-rc.0
summary: 在悬停或聚焦时显示的非交互式浮动提示。
parts:
  - name: Tooltip.Provider
    props: TooltipProviderProps
    element: div
  - name: Tooltip.Root
    props: TooltipRootProps
    element: div
  - name: Tooltip.Trigger
    props: TooltipTriggerProps
    element: button
  - name: Tooltip.Content
    props: TooltipContentProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 在悬停或聚焦触发器时显示简短提示。
  - id: sides
    title: 四个方向
    description: 用 side 指定提示出现在触发器的上方、右侧、下方或左侧。
  - id: alignment
    title: 对齐与偏移
    description: 用 align 调整对齐，并用 start 对齐配合 alignmentOffset 演示 24px 偏移。
  - id: edge
    title: 边缘避让
    description: 在左右边缘展示长提示，翻转或位移后箭头仍指向触发器。
propDefaults:
  side: top
  distance: "4"
  align: center
  viewportPadding: "8"
a11y:
  keyboard:
    - keys: Focus
      descriptionZh: 触发器获得焦点时显示提示。
    - keys: Escape
      descriptionZh: 关闭提示。
  notes:
    - 提示通过 aria-describedby 关联触发器；内容不可交互。
theming:
  classes:
    - .x-tooltip-arrow
    - .x-tooltip-content
    - .x-tooltip-trigger
  dataAttributes:
    - data-side
  cssVariables:
    - --tooltip-bg
    - --tooltip-border
    - --tooltip-fg
related:
  - popover
  - dialog
  - dropdown-menu
  - context-menu
contentLocale: zh-CN
whenToUse:
  - 需要在悬停或聚焦时补充简短说明时使用。
  - 需要解释图标按钮或不熟悉的控件时使用。
  - 需要非交互、不会阻挡当前任务的提示时使用。
notes:
  - Tooltip 内容不可交互；需要按钮或输入时用 Popover。
  - 不要用 Tooltip 承载关键信息或唯一标签；它可能无法被触屏用户看到。
  - 触发器必须可聚焦，Tooltip 才能在键盘用户处出现。
  - Escape 应关闭 Tooltip，避免遮挡内容。
keywords:
  - 文字提示
  - 提示
  - 悬停
propsZh:
  delay: 浮层打开前的延迟时间。
  skipDelay: 后续浮层跳过打开延迟。
  side: 提示相对触发器的首选方向。
  distance: 触发器与提示之间的距离。
  align: 提示相对触发器的对齐方式。
  keepInView: 在可能的情况下让提示保持位于视口内。
  viewportPadding: 提示与视口边缘保持的最小距离。
---

## Overview

Tooltip 在悬停或聚焦时显示非交互式简短提示，通过 `aria-describedby` 与触发器关联。它不承载按钮或输入。

## Usage

需要解释图标或补充短说明时使用；需要交互内容时用 Popover。

```tsx
import { Tooltip } from '@xunserver/xui'

<Tooltip.Root>
  <Tooltip.Trigger>Hover for help</Tooltip.Trigger>
  <Tooltip.Content>Short hint</Tooltip.Content>
</Tooltip.Root>
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/tooltip` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
