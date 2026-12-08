---
name: "Field"
nameZh: "表单域"
slug: "field"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/field"
stability: "stable"
since: "1.0.0-rc.0"
summary: "组合标签、控件、描述和错误信息，并共享 id 与 ARIA 属性。"
parts:
  - name: "Field.Root"
    props: "FieldRootProps"
    element: "div"
  - name: "Field.Label"
    props: "FieldLabelProps"
    element: "label"
  - name: "Field.Description"
    props: "FieldDescriptionProps"
    element: "div"
  - name: "Field.Error"
    props: "FieldErrorProps"
    element: "div"
examples:
  - id: "basic"
  - id: "validation"
propDefaults: {}
a11y:
  keyboard:
    - "Tab reaches the labelled control."
  notes:
    - "Field owns ids, aria-describedby, aria-invalid, and required wiring. It does not own value or validation state."
    - "invalid controls the error state; hasError tells Field that a Field.Error child exists; Field.Error renders only when invalid is true."
    - "Field.Root required propagates the native required attribute. Use form noValidate when you want onSubmit to run with XUI validation."
    - "In a Server Component, pass hasDescription and hasError explicitly because the client cannot detect server-rendered children."
theming:
  classes:
    - ".xui-field"
    - ".xui-field-description"
    - ".xui-field-error"
    - ".xui-field-label"
  dataAttributes:
    - "data-disabled"
    - "data-group"
    - "data-invalid"
    - "data-required"
  cssVariables: []
related:
  - "input"
  - "input-group"
  - "textarea"
  - "number-field"
---

## Overview

Field is the form layout primitive. It connects label, control, description, and error text without owning the value.

Field owns ids and ARIA wiring: `Field.Label` gets `htmlFor`, the control gets the generated id, and `Field.Description` / `Field.Error` are added to `aria-describedby` when present. It does not own the value or validation result; you pass `invalid` and render `Field.Error` when your validation fails.

`invalid` is the state you own. `hasError` tells the client composition that a `Field.Error` child exists so it can include the error id in `aria-describedby`. `Field.Error` itself renders only when `invalid` is true; outside that condition it returns `null`. Direct children are detected automatically in a Client Component. When a Server Component composes children, pass `hasDescription` and `hasError` explicitly because the client cannot inspect server-rendered children.

`Field.Root required` propagates the native `required` attribute to the control. That is desirable for native validation, but if your form uses XUI `invalid` plus `Field.Error` and you want `onSubmit` to run, set `noValidate` on the `<form>`. Otherwise the browser blocks submission before React sees it.

## Usage

```tsx
import { Field, Input } from '@xui/react'

<Field.Root>
  <Field.Label>Email</Field.Label>
  <Input type="email" />
  <Field.Description>We never share your address.</Field.Description>
</Field.Root>
```

State-driven validation with a controlled value, native `onChange`, `onSubmit`, `invalid`, `Field.Error`, and `hasError`:

```tsx
<form noValidate onSubmit={handleSubmit}>
  <Field.Root invalid={invalid} hasError>
    <Field.Label>Email</Field.Label>
    <Input
      type="email"
      name="email"
      value={email}
      onChange={(event) => setEmail(event.target.value)}
      required
    />
    <Field.Error>Enter a valid email address.</Field.Error>
  </Field.Root>
</form>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/field`. Only components that own browser state need a client boundary.

## Props

### `Field.Root`

属性类型：`FieldRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `invalid` | 把控件标记为无效，供样式和辅助技术识别。 | `boolean` | — |
| `required` | 把字段标记为必填，并传递原生 required 属性。 | `boolean` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `group` | 把相关条目分组，用于选择和样式。 | `boolean` | — |
| `controlId` | 与此表单域部件关联的控件 id。 | `string` | — |
| `hasDescription` | 告知客户端组合逻辑：存在描述子元素。 | `boolean` | — |
| `hasError` | 告知客户端组合逻辑：存在错误子元素。 | `boolean` | — |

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

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Tab reaches the labelled control.**：待补充。

**语义说明**

- 待补充。
- 待补充。
- 待补充。
- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-field`
- `.xui-field-description`
- `.xui-field-error`
- `.xui-field-label`

**数据属性**

- `data-disabled`
- `data-group`
- `data-invalid`
- `data-required`

**CSS 变量**

_None._

## Examples

### basic

已发布源码：[`docs/examples/field/basic.tsx`](../examples/field/basic.tsx)。

```tsx
import { Field, Input } from '@xui/react'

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

### validation

已发布源码：[`docs/examples/field/validation.tsx`](../examples/field/validation.tsx)。

```tsx
import { useState, type FormEvent } from 'react'
import { Field, Input } from '@xui/react'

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
      <form noValidate onSubmit={handleSubmit}>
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
        <button type="submit">Save</button>
        {submitted ? <p role="status">Saved.</p> : null}
      </form>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [输入框](./input.md) — 采用 XUI 控件外观的原生文本输入框。
- [输入框组](./input-group.md) — 在输入框周围添加前缀、后缀、附加项和操作。
- [数字输入框](./number-field.md) — 具有原生数字语义的数字输入框。
- [多行文本框](./textarea.md) — 采用 XUI 控件外观的原生多行文本输入控件。
