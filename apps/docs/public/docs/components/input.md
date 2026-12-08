---
name: Input
nameZh: 输入框
slug: input
category: forms
package: "@xui/react"
importPath: "@xui/react/input"
stability: stable
since: 1.0.0-rc.0
summary: 采用 XUI 控件外观的原生文本输入框。
parts:
  - name: Input
    props: InputProps
    element: input
examples:
  - id: basic
    title: 基础用法
    description: 与 Field 组合，使用原生 value 和 onChange。
  - id: states
    title: 禁用与只读
    description: 展示禁用和只读状态；只读值仍可聚焦和复制。
propDefaults: {}
a11y:
  keyboard:
    - keys: 原生文本输入
      descriptionZh: 使用浏览器的文本输入、选择和编辑键盘行为。
  notes:
    - 无效状态必须同时提供可见错误说明，并让 Field 关联到控件。
theming:
  classes:
    - .xui-input
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --input-bg
    - --input-border
    - --input-fg
    - --input-group-bg
    - --input-group-border
related:
  - field
  - input-group
  - textarea
  - number-field
contentLocale: zh-CN
whenToUse:
  - 单行文本、搜索、邮箱、密码等原生输入场景使用。
  - 需要与 Field 组合出标签、说明和错误信息时使用。
  - 需要前后缀或附加操作时改用 InputGroup，而不是在 Input 外手写一层样式。
notes:
  - Input 是原生 input，值用 value 或 defaultValue 与原生 onChange 控制。
  - 多行文本用 Textarea；固定选项用 Select 或 NativeSelect；数字约束优先用 NumberField。
  - 校验状态用 invalid 表达，并同时提供可见错误文本；不要只靠红色边框。
  - 需要不可编辑但可复制的值用 readOnly，不要用 disabled 把内容移出焦点顺序。
keywords:
  - 输入框
  - 文本
  - 表单
  - input
  - text
  - email
  - password
  - search
propsZh: {}
---

## Overview

Input 是采用 XUI 控件外观的原生 `<input>`。标签、描述和错误信息由 Field 提供；Input 原样转发原生输入 API，包括 `value`、`defaultValue`、`onChange`、`name`、`placeholder`、`type`、`disabled`、`readOnly` 和 `required`。

## Usage

Input 通常与 Field 组合，由 Field 提供标签和说明。禁用与只读状态应使用对应属性表达。

```tsx
import { Field, Input } from '@xui/react'

<Field.Root>
  <Field.Label>Email</Field.Label>
  <Input type="email" name="email" placeholder="desk@example.com" />
</Field.Root>

<Input aria-label="Disabled" disabled />
<Input aria-label="Read only" readOnly defaultValue="Locked" />
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/input` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Input`

属性类型：`InputProps`。渲染为 `<input>`。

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

- **Native text input**：使用浏览器的文本输入、选择和编辑键盘行为。

**语义说明**

- 无效状态必须同时提供可见错误说明，并让 Field 关联到控件。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-input`

**数据属性**

- `data-disabled`
- `data-invalid`

**CSS 变量**

- `--input-bg`
- `--input-border`
- `--input-fg`
- `--input-group-bg`
- `--input-group-border`

## Examples

### 基础用法

与 Field 组合，使用原生 value 和 onChange。

已发布源码：[`docs/examples/input/basic.tsx`](../examples/input/basic.tsx)。

```tsx
import { Input } from '@xui/react'

export default function InputBasic() {
  return (
    <div data-testid="example-input-basic">
      <Input aria-label="Search instruments" placeholder="Search instruments" />
    </div>
  )
}
```

### 禁用与只读

展示禁用和只读状态；只读值仍可聚焦和复制。

已发布源码：[`docs/examples/input/states.tsx`](../examples/input/states.tsx)。

```tsx
import { Field, Input } from '@xui/react'

export default function InputStates() {
  return (
    <div data-testid="example-input-states" style={{ display: 'grid', gap: 12, maxWidth: 320 }}>
      <Input aria-label="Disabled input" disabled defaultValue="Disabled" />
      <Input aria-label="Read-only input" readOnly defaultValue="Read only" />
      <Field.Root invalid hasError>
        <Field.Label>Invalid input</Field.Label>
        <Input defaultValue="not-an-email" type="email" required />
        <Field.Error>Enter a valid email address.</Field.Error>
      </Field.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [表单域](./field.md) — 组合标签、控件、描述和错误信息，并共享 id 与 ARIA 属性。
- [输入框组](./input-group.md) — 在输入框周围添加前缀、后缀、附加项和操作。
- [数字输入框](./number-field.md) — 具有原生数字语义的数字输入框。
- [多行文本框](./textarea.md) — 采用 XUI 控件外观的原生多行文本输入控件。
