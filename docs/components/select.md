---
name: Select
nameZh: 选择器
slug: select
category: forms
package: "@xui/react"
importPath: "@xui/react/select"
stability: stable
since: 1.0.0-rc.0
summary: 自定义单选列表箱，使用受控值。
parts:
  - name: Select.Root
    props: SelectRootProps
    element: div
  - name: Select.Trigger
    props: SelectTriggerProps
    element: button
  - name: Select.Value
    props: SelectValueProps
    element: span
  - name: Select.Content
    props: SelectContentProps
    element: div
  - name: Select.Item
    props: SelectItemProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 用 defaultValue 提供非受控初始值，触发器通过 aria-label 命名。
  - id: controlled
    title: 受控用法
    description: 用 value/onValueChange 控制选中值，并同步展示当前状态。
propDefaults:
  side: bottom
  distance: "4"
  align: center
  viewportPadding: "8"
a11y:
  keyboard:
    - keys: Enter / Space
      descriptionZh: 打开选项列表并确认当前选项。
    - keys: 方向键
      descriptionZh: 在选项之间移动。
    - keys: Escape
      descriptionZh: 关闭选项列表并把焦点还给触发器。
  notes:
    - 触发器必须提供可访问名称；选项值应与展示文本分开维护。
theming:
  classes:
    - .xui-select-content
    - .xui-select-item
    - .xui-select-item-indicator
    - .xui-select-trigger
    - .xui-select-value
    - .xui-select-viewport
  dataAttributes:
    - data-invalid
  cssVariables:
    - --select-bg
    - --select-border
    - --select-content-bg
    - --select-content-border
related:
  - field
  - input
  - input-group
  - textarea
contentLocale: zh-CN
whenToUse:
  - 从固定、较短的选项列表中单选时使用。
  - 需要完全控制触发器外观和选项渲染时使用。
  - 选项数量较多但仍可直接浏览、不需要输入过滤时使用。
notes:
  - 需要输入关键字过滤时用 Combobox；原生表单提交或移动端优先时可用 NativeSelect。
  - Select 是单选；多选不属于当前公开契约。
  - 触发器必须提供可访问名称，通常来自 Field.Label 或 aria-label。
  - 选项值必须是稳定字符串；不要把展示文案当作值。
keywords:
  - 选择器
  - 单选
  - 下拉
  - select
  - listbox
  - option
  - dropdown
propsZh:
  value: 受控的选中值；必须与某个 Select.Item 的 value 对应。
  defaultValue: 非受控用法下的初始选中值。
  onValueChange: 选中值变化时返回下一个值。
  textValue: 用于键盘预输入匹配的文本；与展示内容不同时显式提供。
  placeholder: 没有选中值时显示的占位内容。
  side: 选项浮层相对触发器的首选方向。
  distance: 触发器与选项浮层之间的距离。
  align: 选项浮层相对触发器的对齐方式。
  keepInView: 在可能的情况下让选项浮层保持位于视口内。
  viewportPadding: 选项浮层与视口边缘保持的最小距离。
---

## Overview

Select 是带样式的单选列表箱。它把选中值、展开状态和浮层定位与触发器分开，由 `Select.Root` 统一持有状态。

## Usage

用 `defaultValue` 提供非受控初始值，并为触发器提供可访问名称。

```tsx
import { Select } from '@xui/react'

<Select.Root defaultValue="aapl">
  <Select.Trigger aria-label="Symbol"><Select.Value /></Select.Trigger>
  <Select.Content><Select.Item value="aapl">Apple</Select.Item></Select.Content>
</Select.Root>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/select` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
