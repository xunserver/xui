---
name: NumberField
nameZh: 数字输入框
slug: number-field
category: forms
package: "@xui/react"
importPath: "@xui/react/number-field"
stability: stable
since: 1.0.0-rc.0
summary: 具有原生数字语义的数字输入框。
parts:
  - name: NumberField
    props: NumberFieldProps
    element: input
examples:
  - id: basic
    title: 基础用法
    description: 使用原生 number 语义输入数字，并保留步长与范围约束。
  - id: states
    title: 状态
    description: 展示禁用与只读状态。
propDefaults: {}
a11y:
  keyboard:
    - keys: 方向键
      descriptionZh: 在浏览器支持时按步长调整数值。
  notes:
    - 保留原生 number 语义；范围与步长应同时通过可见说明表达。
theming:
  classes:
    - .xui-number-field
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --number-field-bg
    - --number-field-border
    - --number-field-fg
related:
  - field
  - input
  - input-group
  - textarea
contentLocale: zh-CN
whenToUse:
  - 需要输入数字、并保留原生 number 语义时使用。
  - 需要最小/最大/步长约束时使用。
  - 需要数字键盘提示与原生校验时使用。
notes:
  - NumberField 不包含交易语义；价格、数量等业务规则由应用处理。
  - 需要格式化展示（千分位、货币）时由应用或上层组件负责。
  - 不要用 NumberField 代替滑块或步进器；它仍是文本输入。
  - 浮点精度问题由应用处理，组件不改变原生数值行为。
keywords:
  - 数字输入框
  - 数字
  - number
  - numeric
  - stepper
  - input
---

## Overview

NumberField 是保留原生 number 语义的数字输入框，支持最小值、最大值和步长。它不包含交易业务语义。

## Usage

需要输入数字并保留原生约束时使用；格式化展示由应用负责。

```tsx
import { NumberField } from '@xui/react'

<NumberField aria-label="Quantity" defaultValue={10} />
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/number-field` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
