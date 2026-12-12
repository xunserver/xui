---
name: Field
nameZh: 表单域
slug: field
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/field"
stability: stable
since: 1.0.0-rc.0
summary: 组合标签、控件、描述和错误信息，并共享 id 与 ARIA 属性。
parts:
  - name: Field.Root
    props: FieldRootProps
    element: div
  - name: Field.Label
    props: FieldLabelProps
    element: label
  - name: Field.Description
    props: FieldDescriptionProps
    element: div
  - name: Field.Error
    props: FieldErrorProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 组合标签、输入框和描述，自动关联 id 与 ARIA。
  - id: validation
    title: 校验与错误
    description: 用 invalid 与 Field.Error 展示错误，并在 noValidate 表单中提交。
propDefaults: {}
a11y:
  keyboard:
    - keys: Tab
      descriptionZh: 焦点进入与 Field 关联的控件。
  notes:
    - Field 负责 id、aria-describedby、aria-invalid 与 required 的关联；错误文本必须可被读到。
theming:
  classes:
    - .x-field
    - .x-field-description
    - .x-field-error
    - .x-field-label
  dataAttributes:
    - data-disabled
    - data-group
    - data-invalid
    - data-required
  cssVariables: []
related:
  - input
  - input-group
  - textarea
  - number-field
contentLocale: zh-CN
whenToUse:
  - 需要把标签、控件、描述和错误信息组合成一个可访问字段时使用。
  - 需要 Field 自动生成并关联 id、aria-describedby、aria-invalid 和 required 时使用。
  - 需要在服务端组件中组合表单控件、并显式传递 hasDescription/hasError 时使用。
notes:
  - Field 不持有值或校验状态；值仍由控件控制，invalid 是应用传入的校验结果。
  - invalid 控制错误状态，hasError 告诉客户端存在 Field.Error 子元素；只有 invalid 为 true 时 Field.Error 才渲染。
  - Field.Root required 会传递原生 required，并在标签后渲染必填标记；标记跟随标签所属的 Field 上下文，不会泄漏到嵌套或包装的可选字段。若想用 onSubmit 运行 XUI 校验，请在表单上设置 noValidate。
  - 在服务端组件中，客户端无法检查服务端渲染的子元素，必须显式传入 hasDescription 和 hasError。
  - 需要前后缀或附加操作时用 InputGroup，不要绕过 Field 自己拼 id 和 ARIA。
keywords:
  - 表单域
  - 标签
  - 错误
  - 字段
propsZh:
  controlId: 与此表单域部件关联的控件 id，由 Field 自动生成并传递。
  hasDescription: 告知客户端组合逻辑存在描述子元素。
  hasError: 告知客户端组合逻辑存在错误子元素。
  invalid: 应用维护的校验状态；为 true 时渲染错误并提供 aria-invalid。
  required: 标记字段必填，并把原生 required 传给控件。
---

## 概述
Field 把标签、控件、描述和错误信息组合成一个可访问字段，负责生成并关联 `id`、`aria-describedby`、`aria-invalid` 和 `required`。它不持有值或校验状态。

`invalid` 是应用传入的校验结果；`hasError` 告诉客户端存在 `Field.Error` 子元素，只有 `invalid` 为 true 时错误才渲染。`Field.Root required` 会传递原生 `required`。在服务端组件中，必须显式传入 `hasDescription` 和 `hasError`。

## 用法
组合表单控件时使用 Field；需要前后缀或附加操作时在 Field 内使用 InputGroup。

```tsx
import { Field, Input } from '@xunserver/xui'

<Field.Root>
  <Field.Label>Email</Field.Label>
  <Input type="email" />
  <Field.Description>We never share your address.</Field.Description>
</Field.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/field` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `Field.Root`

属性类型：`FieldRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `invalid` | 应用维护的校验状态；为 true 时渲染错误并提供 aria-invalid。 | `boolean` | — |
| `required` | 标记字段必填，并把原生 required 传给控件。 | `boolean` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `group` | 把相关条目分组，用于选择和样式。 | `boolean` | — |
| `controlId` | 与此表单域部件关联的控件 id，由 Field 自动生成并传递。 | `string` | — |
| `hasDescription` | 告知客户端组合逻辑存在描述子元素。 | `boolean` | — |
| `hasError` | 告知客户端组合逻辑存在错误子元素。 | `boolean` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `Field.Label`

属性类型：`FieldLabelProps`。渲染为 `<label>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<label>` 属性

| 参数 | 说明 |
| --- | --- |
| `htmlFor` | 关联控件的 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Field.Description`

属性类型：`FieldDescriptionProps`。渲染为 `<div>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<div>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `role` | ARIA 角色。 |
| `onClick` | 点击事件处理器。 |
| `children` | 元素子内容。 |

### `Field.Error`

属性类型：`FieldErrorProps`。渲染为 `<div>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<div>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `role` | ARIA 角色。 |
| `onClick` | 点击事件处理器。 |
| `children` | 元素子内容。 |

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Tab**：焦点进入与 Field 关联的控件。

**语义说明**

- Field 负责 id、aria-describedby、aria-invalid 与 required 的关联；错误文本必须可被读到。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-field`
- `.x-field-description`
- `.x-field-error`
- `.x-field-label`

**数据属性**

- `data-disabled`
- `data-group`
- `data-invalid`
- `data-required`

**CSS 变量**

_None._

## 示例
### 基础用法

组合标签、输入框和描述，自动关联 id 与 ARIA。

已发布源码：[`docs/examples/field/basic.tsx`](../examples/field/basic.tsx)。

```tsx
import { Field, Input } from '@xunserver/xui'

export default function FieldBasic() {
  return (
    <div data-testid="example-field-basic">
      <Field.Root invalid required>
        <Field.Label>Email</Field.Label>
        <Input type="email" defaultValue="not-an-email" />
        <Field.Description>We never share your address.</Field.Description>
        <Field.Error>Enter a valid email address.</Field.Error>
      </Field.Root>
    </div>
  )
}
```

### 校验与错误

用 invalid 与 Field.Error 展示错误，并在 noValidate 表单中提交。

已发布源码：[`docs/examples/field/validation.tsx`](../examples/field/validation.tsx)。

```tsx
import { useState, type FormEvent } from 'react'
import { Button, Field, Input } from '@xunserver/xui'

export default function FieldValidation() {
  const [email, setEmail] = useState('not-an-email')
  const [invalid, setInvalid] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const valid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
    setInvalid(!valid)
    setSubmitted(valid)
  }

  return (
    <div data-testid="example-field-validation">
      <form noValidate onSubmit={handleSubmit} style={{ display: 'grid', gap: 'var(--x-space-3)', justifyItems: 'start' }}>
        <Field.Root invalid={invalid} hasError>
          <Field.Label>Email</Field.Label>
          <Input
            type="email"
            name="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <Field.Description>Used for confirmations.</Field.Description>
          <Field.Error>Enter a valid email address.</Field.Error>
        </Field.Root>
        <Button type="submit" variant="primary">Save</Button>
        {submitted ? <p role="status">Saved.</p> : null}
      </form>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [输入框](./input.md) — 采用 XUI 控件外观的原生文本输入框。
- [输入框组](./input-group.md) — 在输入框周围添加前缀、后缀、附加项和操作。
- [数字输入框](./number-field.md) — 具有原生数字语义的数字输入框。
- [多行文本框](./textarea.md) — 采用 XUI 控件外观的原生多行文本输入控件。
