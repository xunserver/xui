---
name: "NumberField"
nameZh: "数字输入框"
slug: "number-field"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/number-field"
stability: "stable"
since: "1.0.0-rc.0"
summary: "具有原生数字语义的数字输入框。"
parts:
  - name: "NumberField"
    props: "NumberFieldProps"
    element: "input"
examples:
  - id: "basic"
  - id: "states"
propDefaults: {}
a11y:
  keyboard:
    - "Arrow keys step the value where the browser supports it."
  notes:
    - "NumberField is a generic numeric control; it carries no trading semantics."
theming:
  classes:
    - ".xui-number-field"
  dataAttributes:
    - "data-disabled"
    - "data-invalid"
  cssVariables:
    - "--number-field-bg"
    - "--number-field-border"
    - "--number-field-fg"
related:
  - "field"
  - "input"
  - "input-group"
  - "textarea"
---

## Overview

NumberField is a numeric native input. It owns no formatting or market behavior.

## Usage

```tsx
import { NumberField } from '@xui/react'

<NumberField aria-label="Quantity" defaultValue={10} />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/number-field`. Only components that own browser state need a client boundary.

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

- **Arrow keys step the value where the browser supports it.**：待补充。

**语义说明**

- 待补充。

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

### basic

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

### states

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
