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

### `NumberField`

属性类型：`NumberFieldProps`。渲染为 `<input>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<input>` 属性

| 参数 | 说明 |
| --- | --- |
| `value` | 当前值。受控时配合 `onChange` 或组件的受控属性使用。 |
| `defaultValue` | 非受控用法下的初始值。 |
| `onChange` | 原生 change 事件处理器。 |
| `onBlur` | 原生 blur 事件处理器。 |
| `onFocus` | 原生 focus 事件处理器。 |
| `name` | 表单字段名。 |
| `placeholder` | 占位提示文本。 |
| `type` | 原生输入类型。 |
| `disabled` | 禁用控件。 |
| `readOnly` | 让值保持只读。 |
| `required` | 原生必填标记，参与浏览器表单校验。 |
| `autoComplete` | 自动填充提示。 |
| `inputMode` | 虚拟键盘类型提示。 |
| `pattern` | 原生校验正则。 |
| `min` | 最小值。 |
| `max` | 最大值。 |
| `step` | 数值步长。 |
| `title` | 原生提示文本。 |
| `form` | 关联的表单 id。 |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **方向键**：在浏览器支持时按步长调整数值。

**语义说明**

- 保留原生 number 语义；范围与步长应同时通过可见说明表达。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-number-field`

**数据属性**

- `data-disabled`
- `data-invalid`

**CSS 变量**

- `--number-field-bg`
- `--number-field-border`
- `--number-field-fg`

## Examples

### 基础用法

使用原生 number 语义输入数字，并保留步长与范围约束。

已发布源码：[`docs/examples/number-field/basic.tsx`](../examples/number-field/basic.tsx)。

```tsx
import { NumberField } from '@xui/react'

export default function NumberFieldBasic() {
  return (
    <div data-testid="example-number-field-basic">
      <NumberField aria-label="Quantity" defaultValue={10} min={0} step={1} />
    </div>
  )
}
```

### 状态

展示禁用与只读状态。

已发布源码：[`docs/examples/number-field/states.tsx`](../examples/number-field/states.tsx)。

```tsx
import { Field, NumberField } from '@xui/react'

export default function NumberFieldStates() {
  return (
    <div data-testid="example-number-field-states" style={{ display: 'grid', gap: 12, maxWidth: 320 }}>
      <NumberField aria-label="Disabled quantity" disabled defaultValue={10} />
      <NumberField aria-label="Read-only quantity" readOnly defaultValue={25} />
      <Field.Root invalid hasError>
        <Field.Label>Invalid quantity</Field.Label>
        <NumberField defaultValue={-1} min={0} required />
        <Field.Error>Quantity must be zero or greater.</Field.Error>
      </Field.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [表单域](./field.md) — 组合标签、控件、描述和错误信息，并共享 id 与 ARIA 属性。
- [输入框](./input.md) — 采用 XUI 控件外观的原生文本输入框。
- [输入框组](./input-group.md) — 在输入框周围添加前缀、后缀、附加项和操作。
- [多行文本框](./textarea.md) — 采用 XUI 控件外观的原生多行文本输入控件。
