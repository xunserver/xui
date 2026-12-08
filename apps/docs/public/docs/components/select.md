---
name: Select
nameZh: 选择器
slug: select
category: forms
package: "@xui/react"
importPath: "@xui/react/select"
stability: stable
since: 1.0.0-rc.0
summary: 自定义单选列表箱，使用受控值。
parts:
  - name: Select.Root
    props: SelectRootProps
    element: div
  - name: Select.Trigger
    props: SelectTriggerProps
    element: button
  - name: Select.Value
    props: SelectValueProps
    element: span
  - name: Select.Content
    props: SelectContentProps
    element: div
  - name: Select.Item
    props: SelectItemProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 用 defaultValue 提供非受控初始值，触发器通过 aria-label 命名。
  - id: controlled
    title: 受控用法
    description: 用 value/onValueChange 控制选中值，并同步展示当前状态。
propDefaults:
  side: bottom
  distance: "4"
  align: center
  viewportPadding: "8"
a11y:
  keyboard:
    - keys: Enter / Space
      descriptionZh: 打开选项列表并确认当前选项。
    - keys: 方向键
      descriptionZh: 在选项之间移动。
    - keys: Escape
      descriptionZh: 关闭选项列表并把焦点还给触发器。
  notes:
    - 触发器必须提供可访问名称；选项值应与展示文本分开维护。
theming:
  classes:
    - .xui-select-content
    - .xui-select-item
    - .xui-select-item-indicator
    - .xui-select-trigger
    - .xui-select-value
    - .xui-select-viewport
  dataAttributes:
    - data-invalid
  cssVariables:
    - --select-bg
    - --select-border
    - --select-content-bg
    - --select-content-border
related:
  - field
  - input
  - input-group
  - textarea
contentLocale: zh-CN
whenToUse:
  - 从固定、较短的选项列表中单选时使用。
  - 需要完全控制触发器外观和选项渲染时使用。
  - 选项数量较多但仍可直接浏览、不需要输入过滤时使用。
notes:
  - 需要输入关键字过滤时用 Combobox；原生表单提交或移动端优先时可用 NativeSelect。
  - Select 是单选；多选不属于当前公开契约。
  - 触发器必须提供可访问名称，通常来自 Field.Label 或 aria-label。
  - 选项值必须是稳定字符串；不要把展示文案当作值。
keywords:
  - 选择器
  - 单选
  - 下拉
  - select
  - listbox
  - option
  - dropdown
propsZh:
  value: 受控的选中值；必须与某个 Select.Item 的 value 对应。
  defaultValue: 非受控用法下的初始选中值。
  onValueChange: 选中值变化时返回下一个值。
  textValue: 用于键盘预输入匹配的文本；与展示内容不同时显式提供。
  placeholder: 没有选中值时显示的占位内容。
  side: 选项浮层相对触发器的首选方向。
  distance: 触发器与选项浮层之间的距离。
  align: 选项浮层相对触发器的对齐方式。
  keepInView: 在可能的情况下让选项浮层保持位于视口内。
  viewportPadding: 选项浮层与视口边缘保持的最小距离。
---

## Overview

Select 是带样式的单选列表箱。它把选中值、展开状态和浮层定位与触发器分开，由 `Select.Root` 统一持有状态。

## Usage

用 `defaultValue` 提供非受控初始值，并为触发器提供可访问名称。

```tsx
import { Select } from '@xui/react'

<Select.Root defaultValue="aapl">
  <Select.Trigger aria-label="Symbol"><Select.Value /></Select.Trigger>
  <Select.Content><Select.Item value="aapl">Apple</Select.Item></Select.Content>
</Select.Root>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/select` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Select.Root`

属性类型：`SelectRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 受控的选中值；必须与某个 Select.Item 的 value 对应。 | `string` | — |
| `defaultValue` | 非受控用法下的初始选中值。 | `string` | — |
| `onValueChange` | 选中值变化时返回下一个值。 | `((value: string) => void)` | — |
| `open` | 受控的展开状态。 | `boolean` | — |
| `defaultOpen` | 非受控用法下的初始展开状态。 | `boolean` | — |
| `onOpenChange` | 展开状态变化时返回下一个状态。 | `((open: boolean) => void)` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `required` | 把字段标记为必填，并传递原生 required 属性。 | `boolean` | — |
| `name` | 随表单提交的字段名。 | `string` | — |
| `form` | 拥有当前控件的表单 id。 | `string` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Select.Trigger`

属性类型：`SelectTriggerProps`。渲染为 `<button>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<button>` 属性

| 参数 | 说明 |
| --- | --- |
| `type` | 原生输入类型。 |
| `name` | 表单字段名。 |
| `value` | 当前值。受控时配合 `onChange` 或组件的受控属性使用。 |
| `disabled` | 禁用控件。 |
| `form` | 关联的表单 id。 |
| `onClick` | 点击事件处理器。 |
| `onFocus` | 原生 focus 事件处理器。 |
| `onBlur` | 原生 blur 事件处理器。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Select.Value`

属性类型：`SelectValueProps`。渲染为 `<span>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `placeholder` | 没有选中值时显示的占位内容。 | `ReactNode` | — |

同时接受原生 `<span>` 属性：`id`、`className`、`style`、`children`。

### `Select.Content`

属性类型：`SelectContentProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `side` | 选项浮层相对触发器的首选方向。 | `SelectSide` | `bottom` |
| `distance` | 触发器与选项浮层之间的距离。 | `number` | `4` |
| `align` | 选项浮层相对触发器的对齐方式。 | `SelectAlign` | `center` |
| `alignmentOffset` | 沿对齐轴方向的偏移量。 | `number` | — |
| `keepInView` | 在可能的情况下让选项浮层保持位于视口内。 | `boolean` | — |
| `viewportPadding` | 选项浮层与视口边缘保持的最小距离。 | `number \| Partial<Record<SelectSide, number>>` | `8` |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `Select.Item`

属性类型：`SelectItemProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 受控的选中值；必须与某个 Select.Item 的 value 对应。 | `string` | — |
| `textValue` | 用于键盘预输入匹配的文本；与展示内容不同时显式提供。 | `string` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Enter / Space**：打开选项列表并确认当前选项。
- **Arrow keys**：在选项之间移动。
- **Escape**：关闭选项列表并把焦点还给触发器。

**语义说明**

- 触发器必须提供可访问名称；选项值应与展示文本分开维护。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-select-content`
- `.xui-select-item`
- `.xui-select-item-indicator`
- `.xui-select-trigger`
- `.xui-select-value`
- `.xui-select-viewport`

**数据属性**

- `data-invalid`

**CSS 变量**

- `--select-bg`
- `--select-border`
- `--select-content-bg`
- `--select-content-border`

## Examples

### 基础用法

用 defaultValue 提供非受控初始值，触发器通过 aria-label 命名。

已发布源码：[`docs/examples/select/basic.tsx`](../examples/select/basic.tsx)。

```tsx
import { Select } from '@xui/react'

export default function SelectBasic() {
  return (
    <div data-testid="example-select-basic">
      <Select.Root defaultValue="aapl">
        <Select.Trigger aria-label="Symbol">
          <Select.Value placeholder="Choose a symbol" />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="aapl" textValue="Apple">Apple</Select.Item>
          <Select.Item value="msft" textValue="Microsoft">Microsoft</Select.Item>
          <Select.Item value="nvda" textValue="NVIDIA">NVIDIA</Select.Item>
        </Select.Content>
      </Select.Root>
    </div>
  )
}
```

### 受控用法

用 value/onValueChange 控制选中值，并同步展示当前状态。

已发布源码：[`docs/examples/select/controlled.tsx`](../examples/select/controlled.tsx)。

```tsx
import { useState } from 'react'
import { Select } from '@xui/react'

export default function SelectControlled() {
  const [value, setValue] = useState('aapl')
  const [open, setOpen] = useState(false)

  return (
    <div data-testid="example-select-controlled">
      <Select.Root value={value} onValueChange={setValue} open={open} onOpenChange={setOpen}>
        <Select.Trigger aria-label="Symbol">
          <Select.Value placeholder="Choose a symbol" />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="aapl" textValue="Apple">Apple</Select.Item>
          <Select.Item value="msft" textValue="Microsoft">Microsoft</Select.Item>
          <Select.Item value="nvda" textValue="NVIDIA">NVIDIA</Select.Item>
        </Select.Content>
      </Select.Root>
      <p role="status">
        Selected {value}; {open ? 'open' : 'closed'}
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
