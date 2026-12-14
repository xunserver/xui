---
name: Toolbar
nameZh: 工具栏
slug: toolbar
category: desktop
package: "@xunserver/xui"
importPath: "@xunserver/xui/toolbar"
stability: stable
since: 1.0.0-rc.0
summary: 用于桌面操作组的漫游焦点工具栏。
parts:
  - name: Toolbar.Root
    props: ToolbarRootProps
    element: div
  - name: Toolbar.Item
    props: ToolbarItemProps
    element: button
  - name: Toolbar.Link
    props: ToolbarLinkProps
    element: a
  - name: Toolbar.Separator
    props: ToolbarSeparatorProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 一组桌面操作，使用方向键在按钮之间移动。
  - id: states
    title: 状态
    description: 展示禁用与按下状态在工具栏中的表现。
  - id: vertical
    title: 垂直工具栏
    description: 五个图标操作使用上下方向键移动，分隔线随方向切换。
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      descriptionZh: 在工具栏操作之间移动漫游焦点。
    - keys: Home / End
      descriptionZh: 跳到第一个或最后一个操作。
  notes:
    - 工具栏需要 aria-label；使用漫游焦点时只有一个 Tab 停靠点。
theming:
  classes:
    - .x-toolbar
    - .x-toolbar-item
    - .x-toolbar-link
    - .x-toolbar-separator
  dataAttributes:
    - data-orientation
  cssVariables:
    - --toolbar-bg
    - --toolbar-border
related:
  - panel
  - resizable
contentLocale: zh-CN
whenToUse:
  - 需要把一组桌面操作组织成工具栏、并使用漫游焦点时使用。
  - 需要方向键在操作之间移动、只保留一个 Tab 停靠点时使用。
  - 需要把格式化、视图切换或编辑命令集中在一行时使用。
notes:
  - Toolbar.Root 必须有 aria-label，说明工具栏用途。
  - 单行工具栏使用 `--x-chrome-row-height`（36/40/44px），操作使用 `--x-control-height-md`（28/32/36px）。
  - 组内间距 2–4px，组间使用低噪声 Separator；默认操作保持透明或中性，避免整条工具栏都是实心主色。
  - 工具栏适合动作，不适合表单字段或长内容；搜索输入应放在相邻的独立区域。
  - 需要贴合排列但不需要漫游焦点时用 ButtonGroup。
  - 禁用项仍应保留在焦点顺序之外，并说明不可用原因。
keywords:
  - 工具栏
  - 操作组
  - 漫游焦点
propsZh:
  orientation: 工具栏的排列方向，决定方向键行为。
  aria-label: 工具栏的可访问名称，说明这组操作的用途。
---

## Overview

Toolbar 把桌面操作组织成工具栏，使用漫游焦点：方向键在操作之间移动，整组只保留一个 Tab 停靠点。`Toolbar.Root` 必须有 `aria-label`。单行高度跟随密度为 36/40/44px，操作使用 28/32/36px 的 `md` 尺寸；组内间距 2–4px，组间用低噪声 Separator 分隔。

## Usage

需要集中放置格式化、视图或编辑命令时使用；只需要贴合排列时用 ButtonGroup。

```tsx
import { Toolbar } from '@xunserver/xui'

<Toolbar.Root aria-label="Editor toolbar">
  <Toolbar.Item>Bold</Toolbar.Item>
</Toolbar.Root>
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/toolbar` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
