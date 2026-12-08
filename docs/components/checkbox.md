---
name: Checkbox
nameZh: 复选框
slug: checkbox
category: forms
package: "@xui/react"
importPath: "@xui/react/checkbox"
stability: stable
since: 1.0.0-rc.0
summary: 支持布尔值和不确定状态的三态复选框。
parts:
  - name: Checkbox
    props: CheckboxProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 用标签关联一个可切换的复选框。
  - id: states
    title: 状态
    description: 展示选中、未选中、不确定与禁用状态。
propDefaults: {}
a11y:
  keyboard:
    - keys: Space
      descriptionZh: 切换选中状态。
  notes:
    - 使用原生 checkbox 语义和 aria-checked；不确定状态应暴露为 mixed。
theming:
  classes:
    - .xui-checkbox
    - .xui-checkbox-indicator
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --checkbox-bg
    - --checkbox-border
    - --checkbox-indicator
related:
  - field
  - input
  - input-group
  - textarea
contentLocale: zh-CN
whenToUse:
  - 需要用户从一组选项中独立选择多个项目时使用。
  - 需要表达布尔开关但语义是“选择”而不是“立即生效”时使用。
  - 需要不确定状态（例如部分子项选中）时使用 indeterminate。
notes:
  - 立即生效的持久开关用 Switch；互斥选择用 RadioGroup。
  - Checkbox 使用 aria-checked，不确定状态是 mixed，不要用自定义图标代替。
  - 标签必须与控件关联；点击标签也应切换状态。
  - 不要用 Checkbox 承担导航或提交动作；它只表达选择状态。
keywords:
  - 复选框
  - 多选
  - 勾选
  - checkbox
  - indeterminate
  - selection
propsZh:
  checked: 受控的选中状态。
  defaultChecked: 非受控用法下的初始选中状态。
  onCheckedChange: 选中状态变化时返回下一个状态。
---

## Overview

Checkbox 表达可独立选择的多选项，支持布尔值和不确定状态。它使用原生 checkbox 语义和 `aria-checked`，不确定状态暴露为 `mixed`。

## Usage

需要用户独立勾选多个项目时使用；立即生效的持久开关用 Switch，互斥选择用 RadioGroup。

```tsx
import { Checkbox } from '@xui/react'

<Checkbox aria-label="Hedge position" defaultChecked />
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/checkbox` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
