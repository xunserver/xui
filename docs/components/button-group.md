---
name: ButtonGroup
nameZh: 按钮组
slug: button-group
category: actions
package: "@xui/react"
importPath: "@xui/react/button-group"
stability: stable
since: 1.0.0-rc.0
summary: 把相关按钮组合成水平或垂直的一组控件。
parts:
  - name: ButtonGroup
    props: ButtonGroupProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 把相关按钮贴合排列成一组，共享边框和间距。
propDefaults:
  orientation: horizontal
a11y:
  keyboard:
    - keys: Tab
      descriptionZh: 按正常顺序在组内按钮之间移动。
  notes:
    - 按钮组应通过可见标题或 aria-label 说明这组操作的用途。
theming:
  classes:
    - .xui-button-group
  dataAttributes:
    - data-orientation
  cssVariables: []
related:
  - button
  - icon-button
  - toggle
  - toggle-group
contentLocale: zh-CN
whenToUse:
  - 需要把几个紧密相关的操作排成一组、共享间距和边框时使用。
  - 需要水平或垂直排列一组按钮时使用 orientation。
  - 需要让用户感知“这些操作属于同一组”时使用。
notes:
  - ButtonGroup 只负责布局，不改变按钮语义，也不管理选中状态。
  - 不要在同一组里混入不相关或危险层级不一致的按钮。
  - 需要保持按下状态时用 ToggleGroup；需要菜单时用 DropdownMenu。
  - 组内仍应有清晰的主次层级，不要因为贴合排列就全部使用 primary。
keywords:
  - 按钮组
  - 分组
  - 工具栏
  - button group
  - segmented
  - actions
propsZh:
  orientation: 按钮组的排列方向：水平或垂直。
---

## Overview

ButtonGroup 把相关按钮贴合排列成水平或垂直的一组，共享边框和间距。它只负责布局，不改变按钮语义，也不管理选中状态。

## Usage

把同一组紧密相关的操作放在一起；需要按下状态时用 ToggleGroup，需要菜单时用 DropdownMenu。

```tsx
import { Button, ButtonGroup } from '@xui/react'

<ButtonGroup>
  <Button>Day</Button>
  <Button>Week</Button>
</ButtonGroup>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/button-group` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
