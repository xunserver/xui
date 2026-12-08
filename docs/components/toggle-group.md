---
name: ToggleGroup
nameZh: 切换按钮组
slug: toggle-group
category: actions
package: "@xui/react"
importPath: "@xui/react/toggle-group"
stability: stable
since: 1.0.0-rc.0
summary: 把切换按钮组合成单选或多选。
parts:
  - name: ToggleGroup.Root (single)
    props: ToggleGroupSingleProps
    element: div
  - name: ToggleGroup.Root (multiple)
    props: ToggleGroupMultipleProps
    element: div
  - name: ToggleGroup.Item
    props: ToggleGroupItemProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 单选切换按钮组，一次只有一个按钮处于按下状态。
  - id: multiple
    title: 多选
    description: 多选模式，允许同时按下多个按钮。
propDefaults: {}
a11y:
  keyboard:
    - keys: 方向键
      descriptionZh: 在组内移动焦点。
    - keys: Enter / Space
      descriptionZh: 切换当前项的按下状态。
  notes:
    - 每个切换项使用 aria-pressed；组应有可访问名称。
theming:
  classes:
    - .xui-toggle-group
    - .xui-toggle-group-item
  dataAttributes:
    - data-orientation
    - data-size
    - data-variant
  cssVariables:
    - --toggle-bg
    - --toggle-border
    - --toggle-fg
related:
  - button
  - icon-button
  - button-group
  - toggle
contentLocale: zh-CN
whenToUse:
  - 需要把一组切换按钮组织成单选或多选时使用。
  - 需要方向键在组内移动、并保持按下状态时使用。
  - 需要与 Tabs 区分：ToggleGroup 表达状态，不切换面板。
notes:
  - 单选模式只允许一个按下项；多选模式允许任意数量。
  - ToggleGroup 不管理面板内容；需要切换视图时用 Tabs。
  - 每个切换项都需要可访问名称，只有图标时尤其重要。
  - 不要把 ToggleGroup 当作工具栏；需要漫游焦点的操作组用 Toolbar。
keywords:
  - 切换按钮组
  - 多选
  - 单选
  - toggle group
  - segmented
  - pressed
propsZh:
  value: 受控的按下项；单选时是一个值，多选时是值数组。
  defaultValue: 非受控用法下的初始按下项。
  onValueChange: 按下项变化时返回下一个值。
---

## Overview

ToggleGroup 把切换按钮组织成单选或多选，支持方向键移动和按下状态。它不管理面板内容。

## Usage

需要一组可保持按下状态的操作时使用；需要切换视图时用 Tabs。

```tsx
import { ToggleGroup } from '@xui/react'

<ToggleGroup.Root type="single" defaultValue="left">
  <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
</ToggleGroup.Root>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/toggle-group` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
