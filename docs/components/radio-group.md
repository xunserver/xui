---
name: RadioGroup
nameZh: 单选组
slug: radio-group
category: forms
package: "@xui/react"
importPath: "@xui/react/radio-group"
stability: stable
since: 1.0.0-rc.0
summary: 带漫游焦点的单选组，由 Radio 项组成。
parts:
  - name: RadioGroup
    props: RadioGroupProps
    element: div
  - name: Radio
    props: RadioProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 一组互斥选项，使用方向键移动并选择。
  - id: states
    title: 状态
    description: 展示选中、未选中与禁用状态。
propDefaults: {}
a11y:
  keyboard:
    - keys: 方向键
      descriptionZh: 在组内移动并选择选项。
  notes:
    - 组使用 radiogroup 语义；每个 Radio 都有可访问名称。
theming:
  classes:
    - .xui-radio
    - .xui-radio-field
    - .xui-radio-group
    - .xui-radio-indicator
    - .xui-radio-label
  dataAttributes:
    - data-disabled
    - data-invalid
    - data-orientation
  cssVariables:
    - --radio-bg
    - --radio-border
    - --radio-indicator
related:
  - field
  - input
  - input-group
  - textarea
contentLocale: zh-CN
whenToUse:
  - 需要从一组互斥选项中选择一个时使用。
  - 选项数量较少、希望用户一眼看到全部选项时使用。
  - 需要方向键在组内移动并立即选择时使用。
notes:
  - 组负责 value；Radio 只提供选项值。
  - 选项较多时用 Select 或 Combobox，避免长列表占满页面。
  - 默认选中项要符合业务默认值，不要为了“看起来完整”强行预选。
  - 不要用 RadioGroup 表达多选；多选用 Checkbox。
keywords:
  - 单选组
  - 单选
  - 选项
  - radio group
  - radio
  - choice
propsZh:
  value: 受控的选中值。
  defaultValue: 非受控用法下的初始选中值。
  onValueChange: 选中值变化时返回下一个值。
---

## Overview

RadioGroup 管理一组互斥选项，组持有选中值，方向键在组内移动并立即选择。每个 Radio 只提供选项值。

## Usage

选项较少、需要一次看清全部选择时使用；选项较多时用 Select 或 Combobox。

```tsx
import { Radio, RadioGroup } from '@xui/react'

<RadioGroup defaultValue="free" aria-label="Plan">
  <Radio value="free">Free</Radio>
  <Radio value="pro">Pro</Radio>
</RadioGroup>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/radio-group` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
