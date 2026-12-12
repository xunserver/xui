---
name: Combobox
nameZh: 组合框
slug: combobox
category: forms
package: "@xunserver/xui"
importPath: "@xunserver/xui/combobox"
stability: stable
since: 1.0.0-rc.0
summary: 可过滤的单选输入框，查询状态与选中值分离。
parts:
  - name: Combobox.Root
    props: ComboboxRootProps
    element: div
  - name: Combobox.Input
    props: ComboboxInputProps
    element: input
  - name: Combobox.Content
    props: ComboboxContentProps
    element: div
  - name: Combobox.Item
    props: ComboboxItemProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 输入关键字过滤选项，再选择一个值。
  - id: long-list
    title: 长列表
    description: 24 个候选项在受限高度内纵向滚动，末项长文本可换行并可选。
  - id: controlled
    title: 受控用法
    description: 分别控制查询文本与选中值，并同步展示当前状态。
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      descriptionZh: 在过滤后的选项中移动。
    - keys: Enter
      descriptionZh: 选择当前选项。
    - keys: Escape
      descriptionZh: 关闭选项列表并把焦点还给输入框。
  notes:
    - 输入框使用 combobox 语义，并通过 aria-activedescendant 指向当前选项。
theming:
  classes:
    - .x-combobox-content
    - .x-combobox-input
    - .x-combobox-item
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --combobox-bg
    - --combobox-border
    - --combobox-icon
    - --combobox-content-bg
    - --combobox-content-border
related:
  - field
  - input
  - input-group
  - textarea
contentLocale: zh-CN
whenToUse:
  - 选项较多、用户需要输入关键字过滤后再单选时使用。
  - 需要把查询文本与最终选中值分开管理时使用。
  - 需要自定义选项渲染、空结果提示或受控展开状态时使用。
notes:
  - 选项固定且较短时用 Select；原生表单或移动端优先时可用 NativeSelect。
  - Combobox 是单选；多选不属于当前公开契约。
  - 异步搜索由应用负责；组件不发起请求，也不缓存结果。
  - inputValue 是查询文本，value 是选中值；两者不要混用。
keywords:
  - 组合框
  - 搜索选择
  - 过滤
propsZh:
  inputValue: 受控的查询文本。
  defaultInputValue: 非受控用法下的初始查询文本。
  onInputValueChange: 查询文本变化时返回下一个值。
  value: 受控的选中值，与查询文本分开维护。
  defaultValue: 非受控用法下的初始选中值。
  onValueChange: 选中值变化时返回下一个值。
---

## 概述
Combobox 是可过滤的单选输入框。它把查询文本（`inputValue`）与选中值（`value`）分开管理，展开状态独立控制；异步搜索由应用负责。

## 用法
选项较多、需要先输入关键字过滤时使用；选项固定且较短时用 Select。

```tsx
import { Combobox } from '@xunserver/xui'

<Combobox.Root>
  <Combobox.Input aria-label="Instrument" />
  <Combobox.Content><Combobox.Item value="aapl">Apple</Combobox.Item></Combobox.Content>
</Combobox.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/combobox` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `Combobox.Root`

属性类型：`ComboboxRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `value` | 受控的选中值，与查询文本分开维护。 | `string` | — |
| `defaultValue` | 非受控用法下的初始选中值。 | `string` | — |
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
| `value` | 受控的选中值，与查询文本分开维护。 | `string` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Arrow keys**：在过滤后的选项中移动。
- **Enter**：选择当前选项。
- **Escape**：关闭选项列表并把焦点还给输入框。

**语义说明**

- 输入框使用 combobox 语义，并通过 aria-activedescendant 指向当前选项。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-combobox-content`
- `.x-combobox-input`
- `.x-combobox-item`

**数据属性**

- `data-disabled`
- `data-invalid`

**CSS 变量**

- `--combobox-bg`
- `--combobox-border`
- `--combobox-content-bg`
- `--combobox-content-border`
- `--combobox-icon`

## 示例
### 基础用法

输入关键字过滤选项，再选择一个值。

已发布源码：[`docs/examples/combobox/basic.tsx`](../examples/combobox/basic.tsx)。

```tsx
import { Combobox } from '@xunserver/xui'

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

### 长列表

24 个候选项在受限高度内纵向滚动，末项长文本可换行并可选。

已发布源码：[`docs/examples/combobox/long-list.tsx`](../examples/combobox/long-list.tsx)。

```tsx
import { Combobox } from '@xunserver/xui'

const instruments = Array.from({ length: 24 }, (_, index) => ({
  value: `instrument-${index + 1}`,
  label:
    index === 23
      ? 'A very long instrument name used to verify narrow viewport scrolling and wrapping'
      : `Instrument ${index + 1}`,
}))

export default function ComboboxLongList() {
  return (
    <div data-testid="example-combobox-long-list" style={{ maxWidth: 320 }}>
      <Combobox.Root>
        <Combobox.Input aria-label="Long list instrument" placeholder="Filter 24 instruments" />
        <Combobox.Content>
          {instruments.map((instrument) => (
            <Combobox.Item key={instrument.value} value={instrument.value}>
              {instrument.label}
            </Combobox.Item>
          ))}
        </Combobox.Content>
      </Combobox.Root>
    </div>
  )
}
```

### 受控用法

分别控制查询文本与选中值，并同步展示当前状态。

已发布源码：[`docs/examples/combobox/controlled.tsx`](../examples/combobox/controlled.tsx)。

```tsx
import { useState } from 'react'
import { Combobox } from '@xunserver/xui'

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

## 相关组件
相关组件列在组件页面上。

- [表单域](./field.md) — 组合标签、控件、描述和错误信息，并共享 id 与 ARIA 属性。
- [输入框](./input.md) — 采用 XUI 控件外观的原生文本输入框。
- [输入框组](./input-group.md) — 在输入框周围添加前缀、后缀、附加项和操作。
- [多行文本框](./textarea.md) — 采用 XUI 控件外观的原生多行文本输入控件。
