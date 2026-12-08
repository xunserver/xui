---
name: "Combobox"
nameZh: "组合框"
slug: "combobox"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/combobox"
stability: "stable"
since: "1.0.0-rc.0"
summary: "可过滤的单选输入框，查询状态与选中值分离。"
parts:
  - name: "Combobox.Root"
    props: "ComboboxRootProps"
    element: "div"
  - name: "Combobox.Input"
    props: "ComboboxInputProps"
    element: "input"
  - name: "Combobox.Content"
    props: "ComboboxContentProps"
    element: "div"
  - name: "Combobox.Item"
    props: "ComboboxItemProps"
    element: "div"
examples:
  - id: "basic"
  - id: "controlled"
propDefaults: {}
a11y:
  keyboard:
    - "Arrow keys move through filtered options; Enter selects."
  notes:
    - "Combobox separates selected value, input text, and open state. Async fetching is application-owned."
theming:
  classes:
    - ".xui-combobox-content"
    - ".xui-combobox-input"
    - ".xui-combobox-item"
  dataAttributes:
    - "data-disabled"
    - "data-invalid"
  cssVariables:
    - "--combobox-bg"
    - "--combobox-border"
    - "--combobox-content-bg"
    - "--combobox-content-border"
related:
  - "field"
  - "input"
  - "input-group"
  - "textarea"
---

## Overview

Combobox filters a list as the user types. The application owns the option data and any async request.

## Usage

```tsx
import { Combobox } from '@xui/react'

<Combobox.Root>
  <Combobox.Input aria-label="Instrument" />
  <Combobox.Content><Combobox.Item value="aapl">Apple</Combobox.Item></Combobox.Content>
</Combobox.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/combobox`. Only components that own browser state need a client boundary.

## Props

### `Combobox.Root`

属性类型：`ComboboxRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `value` | 当前值。 | `string` | — |
| `defaultValue` | 非受控用法下的初始值。 | `string` | — |
| `onValueChange` | 选中值变化时返回下一个值。 | `((value: string) => void)` | — |
| `inputValue` | 受控的查询文本。 | `string` | — |
| `defaultInputValue` | 非受控用法下的初始查询文本。 | `string` | — |
| `onInputValueChange` | 查询文本变化时返回下一个值。 | `((value: string) => void)` | — |
| `open` | 受控的展开状态。 | `boolean` | — |
| `defaultOpen` | 非受控用法下的初始展开状态。 | `boolean` | — |
| `onOpenChange` | 展开状态变化时返回下一个状态。 | `((open: boolean) => void)` | — |
| `name` | 随表单提交的字段名。 | `string` | — |
| `form` | 拥有当前控件的表单 id。 | `string` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Combobox.Input`

属性类型：`ComboboxInputProps`。渲染为 `<input>`。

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

### `Combobox.Content`

属性类型：`ComboboxContentProps`。渲染为 `<div>`。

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

### `Combobox.Item`

属性类型：`ComboboxItemProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 当前值。 | `string` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Arrow keys move through filtered options; Enter selects.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-combobox-content`
- `.xui-combobox-input`
- `.xui-combobox-item`

**数据属性**

- `data-disabled`
- `data-invalid`

**CSS 变量**

- `--combobox-bg`
- `--combobox-border`
- `--combobox-content-bg`
- `--combobox-content-border`

## Examples

### basic

已发布源码：[`docs/examples/combobox/basic.tsx`](../examples/combobox/basic.tsx)。

```tsx
import { Combobox } from '@xui/react'

export default function ComboboxBasic() {
  return (
    <div data-testid="example-combobox-basic">
      <Combobox.Root>
        <Combobox.Input aria-label="Instrument" placeholder="Filter instruments" />
        <Combobox.Content>
          <Combobox.Item value="aapl">Apple</Combobox.Item>
          <Combobox.Item value="msft">Microsoft</Combobox.Item>
          <Combobox.Item value="nvda">NVIDIA</Combobox.Item>
        </Combobox.Content>
      </Combobox.Root>
    </div>
  )
}
```

### controlled

已发布源码：[`docs/examples/combobox/controlled.tsx`](../examples/combobox/controlled.tsx)。

```tsx
import { useState } from 'react'
import { Combobox } from '@xui/react'

export default function ComboboxControlled() {
  const [value, setValue] = useState('')
  const [inputValue, setInputValue] = useState('')

  return (
    <div data-testid="example-combobox-controlled">
      <Combobox.Root
        value={value}
        onValueChange={setValue}
        inputValue={inputValue}
        onInputValueChange={setInputValue}
      >
        <Combobox.Input aria-label="Instrument" placeholder="Filter instruments" />
        <Combobox.Content>
          <Combobox.Item value="aapl">Apple</Combobox.Item>
          <Combobox.Item value="msft">Microsoft</Combobox.Item>
          <Combobox.Item value="nvda">NVIDIA</Combobox.Item>
        </Combobox.Content>
      </Combobox.Root>
      <p role="status">
        Query {inputValue || '(empty)'}; selected {value || '(none)'}
      </p>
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
