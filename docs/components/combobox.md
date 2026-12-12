---
name: Combobox
nameZh: 组合框
slug: combobox
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/combobox"
stability: stable
since: 1.0.0-rc.0
summary: 可过滤的单选输入框，查询状态与选中值分离。
parts:
  - name: Combobox.Root
    props: ComboboxRootProps
    element: div
  - name: Combobox.Input
    props: ComboboxInputProps
    element: input
  - name: Combobox.Content
    props: ComboboxContentProps
    element: div
  - name: Combobox.Item
    props: ComboboxItemProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 输入关键字过滤选项，再选择一个值。
  - id: long-list
    title: 长列表
    description: 24 个候选项在受限高度内纵向滚动，末项长文本可换行并可选。
  - id: controlled
    title: 受控用法
    description: 分别控制查询文本与选中值，并同步展示当前状态。
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      descriptionZh: 在过滤后的选项中移动。
    - keys: Enter
      descriptionZh: 选择当前选项。
    - keys: Escape
      descriptionZh: 关闭选项列表并把焦点还给输入框。
  notes:
    - 输入框使用 combobox 语义，并通过 aria-activedescendant 指向当前选项。
theming:
  classes:
    - .x-combobox-content
    - .x-combobox-input
    - .x-combobox-item
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --combobox-bg
    - --combobox-border
    - --combobox-icon
    - --combobox-content-bg
    - --combobox-content-border
related:
  - field
  - input
  - input-group
  - textarea
contentLocale: zh-CN
whenToUse:
  - 选项较多、用户需要输入关键字过滤后再单选时使用。
  - 需要把查询文本与最终选中值分开管理时使用。
  - 需要自定义选项渲染、空结果提示或受控展开状态时使用。
notes:
  - 选项固定且较短时用 Select；原生表单或移动端优先时可用 NativeSelect。
  - Combobox 是单选；多选不属于当前公开契约。
  - 异步搜索由应用负责；组件不发起请求，也不缓存结果。
  - inputValue 是查询文本，value 是选中值；两者不要混用。
keywords:
  - 组合框
  - 搜索选择
  - 过滤
propsZh:
  inputValue: 受控的查询文本。
  defaultInputValue: 非受控用法下的初始查询文本。
  onInputValueChange: 查询文本变化时返回下一个值。
  value: 受控的选中值，与查询文本分开维护。
  defaultValue: 非受控用法下的初始选中值。
  onValueChange: 选中值变化时返回下一个值。
---

## Overview

Combobox 是可过滤的单选输入框。它把查询文本（`inputValue`）与选中值（`value`）分开管理，展开状态独立控制；异步搜索由应用负责。

## Usage

选项较多、需要先输入关键字过滤时使用；选项固定且较短时用 Select。

```tsx
import { Combobox } from '@xunserver/xui'

<Combobox.Root>
  <Combobox.Input aria-label="Instrument" />
  <Combobox.Content><Combobox.Item value="aapl">Apple</Combobox.Item></Combobox.Content>
</Combobox.Root>
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/combobox` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
