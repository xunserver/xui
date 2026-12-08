---
name: "Textarea"
nameZh: "多行文本框"
slug: "textarea"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/textarea"
stability: "stable"
since: "1.0.0-rc.0"
summary: "采用 XUI 控件外观的原生多行文本输入控件。"
parts:
  - name: "Textarea"
    props: "TextareaProps"
    element: "textarea"
examples:
  - id: "basic"
  - id: "states"
propDefaults: {}
a11y:
  keyboard:
    - "Uses native textarea keyboard behavior."
  notes:
    - "Textarea is a native textarea; use native React onChange."
theming:
  classes:
    - ".xui-textarea"
  dataAttributes:
    - "data-disabled"
    - "data-invalid"
  cssVariables:
    - "--textarea-bg"
    - "--textarea-border"
    - "--textarea-fg"
related:
  - "field"
  - "input"
  - "input-group"
  - "number-field"
---

## Overview

Textarea is a native multi-line input with the XUI control surface.

## Usage

```tsx
import { Textarea } from '@xui/react'

<Textarea aria-label="Notes" rows={3} />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/textarea`. Only components that own browser state need a client boundary.

## Props

### `Textarea`

属性类型：`TextareaProps`。渲染为 `<textarea>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<textarea>` 属性

| 参数 | 说明 |
| --- | --- |
| `value` | 当前值。受控时配合 `onChange` 或组件的受控属性使用。 |
| `defaultValue` | 非受控用法下的初始值。 |
| `onChange` | 原生 change 事件处理器。 |
| `name` | 表单字段名。 |
| `placeholder` | 占位提示文本。 |
| `rows` | 可见文本行数。 |
| `cols` | 可见文本列数。 |
| `disabled` | 禁用控件。 |
| `readOnly` | 让值保持只读。 |
| `required` | 原生必填标记，参与浏览器表单校验。 |
| `maxLength` | 最大文本长度。 |
| `wrap` | 文本换行方式。 |
| `form` | 关联的表单 id。 |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Uses native textarea keyboard behavior.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-textarea`

**数据属性**

- `data-disabled`
- `data-invalid`

**CSS 变量**

- `--textarea-bg`
- `--textarea-border`
- `--textarea-fg`

## Examples

### basic

已发布源码：[`docs/examples/textarea/basic.tsx`](../examples/textarea/basic.tsx)。

```tsx
import { Textarea } from '@xui/react'

export default function TextareaBasic() {
  return (
    <div data-testid="example-textarea-basic">
      <Textarea aria-label="Desk note" rows={3} defaultValue="Watch the open." />
    </div>
  )
}
```

### states

已发布源码：[`docs/examples/textarea/states.tsx`](../examples/textarea/states.tsx)。

```tsx
import { Field, Textarea } from '@xui/react'

export default function TextareaStates() {
  return (
    <div data-testid="example-textarea-states" style={{ display: 'grid', gap: 12, maxWidth: 340 }}>
      <Textarea aria-label="Disabled note" disabled defaultValue="Disabled" rows={2} />
      <Textarea aria-label="Read-only note" readOnly defaultValue="Read only" rows={2} />
      <Field.Root invalid hasError>
        <Field.Label>Invalid note</Field.Label>
        <Textarea defaultValue="Short" rows={2} required />
        <Field.Error>Use at least twenty characters.</Field.Error>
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
- [数字输入框](./number-field.md) — 具有原生数字语义的数字输入框。
