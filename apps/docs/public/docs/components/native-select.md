---
name: "NativeSelect"
nameZh: "原生选择器"
slug: "native-select"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/native-select"
stability: "stable"
since: "1.0.0-rc.0"
summary: "采用 XUI 控件外观的原生 select 元素。"
parts:
  - name: "NativeSelect"
    props: "NativeSelectProps"
    element: "select"
examples:
  - id: "basic"
  - id: "states"
propDefaults: {}
a11y:
  keyboard:
    - "Uses native select keyboard behavior."
  notes:
    - "NativeSelect is the native select; use it when platform behavior matters."
theming:
  classes:
    - ".xui-native-select"
  dataAttributes:
    - "data-disabled"
    - "data-invalid"
  cssVariables:
    - "--native-select-bg"
    - "--native-select-border"
    - "--native-select-fg"
related:
  - "field"
  - "input"
  - "input-group"
  - "textarea"
---

## Overview

NativeSelect keeps the platform dropdown. Use Select when you need a styled listbox.

## Usage

```tsx
import { NativeSelect } from '@xui/react'

<NativeSelect aria-label="Side" defaultValue="buy">
  <option value="buy">Buy</option>
</NativeSelect>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/native-select`. Only components that own browser state need a client boundary.

## Props

### `NativeSelect`

属性类型：`NativeSelectProps`。渲染为 `<select>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<select>` 属性

| 参数 | 说明 |
| --- | --- |
| `value` | 当前值。受控时配合 `onChange` 或组件的受控属性使用。 |
| `defaultValue` | 非受控用法下的初始值。 |
| `onChange` | 原生 change 事件处理器。 |
| `name` | 表单字段名。 |
| `disabled` | 禁用控件。 |
| `required` | 原生必填标记，参与浏览器表单校验。 |
| `size` | 原生 select 的显示行数。 |
| `form` | 关联的表单 id。 |
| `children` | 元素子内容。 |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Uses native select keyboard behavior.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-native-select`

**数据属性**

- `data-disabled`
- `data-invalid`

**CSS 变量**

- `--native-select-bg`
- `--native-select-border`
- `--native-select-fg`

## Examples

### basic

已发布源码：[`docs/examples/native-select/basic.tsx`](../examples/native-select/basic.tsx)。

```tsx
import { NativeSelect } from '@xui/react'

export default function NativeSelectBasic() {
  return (
    <div data-testid="example-native-select-basic">
      <NativeSelect aria-label="Side" defaultValue="buy">
        <option value="buy">Buy</option>
        <option value="sell">Sell</option>
      </NativeSelect>
    </div>
  )
}
```

### states

已发布源码：[`docs/examples/native-select/states.tsx`](../examples/native-select/states.tsx)。

```tsx
import { Field, NativeSelect } from '@xui/react'

export default function NativeSelectStates() {
  return (
    <div data-testid="example-native-select-states" style={{ display: 'grid', gap: 12, maxWidth: 320 }}>
      <NativeSelect aria-label="Disabled side" defaultValue="buy" disabled>
        <option value="buy">Buy</option>
        <option value="sell">Sell</option>
      </NativeSelect>
      <Field.Root invalid hasError>
        <Field.Label>Venue</Field.Label>
        <NativeSelect defaultValue="" required aria-invalid>
          <option value="" disabled>
            Choose a venue
          </option>
          <option value="nasdaq">NASDAQ</option>
          <option value="nyse">NYSE</option>
        </NativeSelect>
        <Field.Error>Choose a venue.</Field.Error>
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
