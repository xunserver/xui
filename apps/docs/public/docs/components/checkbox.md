---
name: Checkbox
nameZh: 复选框
slug: checkbox
category: forms
package: "@xui/react"
importPath: "@xui/react/checkbox"
stability: stable
since: 1.0.0-rc.0
summary: 支持布尔值和不确定状态的三态复选框。
parts:
  - name: Checkbox
    props: CheckboxProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 用标签关联一个可切换的复选框。
  - id: states
    title: 状态
    description: 展示选中、未选中、不确定与禁用状态。
propDefaults: {}
a11y:
  keyboard:
    - keys: Space
      descriptionZh: 切换选中状态。
  notes:
    - 使用原生 checkbox 语义和 aria-checked；不确定状态应暴露为 mixed。
theming:
  classes:
    - .xui-checkbox
    - .xui-checkbox-indicator
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --checkbox-bg
    - --checkbox-border
    - --checkbox-indicator
related:
  - field
  - input
  - input-group
  - textarea
contentLocale: zh-CN
whenToUse:
  - 需要用户从一组选项中独立选择多个项目时使用。
  - 需要表达布尔开关但语义是“选择”而不是“立即生效”时使用。
  - 需要不确定状态（例如部分子项选中）时使用 indeterminate。
notes:
  - 立即生效的持久开关用 Switch；互斥选择用 RadioGroup。
  - Checkbox 使用 aria-checked，不确定状态是 mixed，不要用自定义图标代替。
  - 标签必须与控件关联；点击标签也应切换状态。
  - 不要用 Checkbox 承担导航或提交动作；它只表达选择状态。
keywords:
  - 复选框
  - 多选
  - 勾选
  - checkbox
  - indeterminate
  - selection
propsZh:
  checked: 受控的选中状态。
  defaultChecked: 非受控用法下的初始选中状态。
  onCheckedChange: 选中状态变化时返回下一个状态。
---

## Overview

Checkbox 表达可独立选择的多选项，支持布尔值和不确定状态。它使用原生 checkbox 语义和 `aria-checked`，不确定状态暴露为 `mixed`。

## Usage

需要用户独立勾选多个项目时使用；立即生效的持久开关用 Switch，互斥选择用 RadioGroup。

```tsx
import { Checkbox } from '@xui/react'

<Checkbox aria-label="Hedge position" defaultChecked />
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/checkbox` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Checkbox`

属性类型：`CheckboxProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `checked` | 受控的选中状态。 | `boolean \| 'indeterminate'` | — |
| `defaultChecked` | 非受控用法下的初始选中状态。 | `boolean \| 'indeterminate'` | — |
| `onCheckedChange` | 选中状态变化时返回下一个状态。 | `((checked: CheckboxState) => void)` | — |
| `required` | 把字段标记为必填，并传递原生 required 属性。 | `boolean` | — |
| `name` | 随表单提交的字段名。 | `string` | — |
| `form` | 拥有当前控件的表单 id。 | `string` | — |
| `value` | 当前值。 | `string` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Space**：切换选中状态。

**语义说明**

- 使用原生 checkbox 语义和 aria-checked；不确定状态应暴露为 mixed。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-checkbox`
- `.xui-checkbox-indicator`

**数据属性**

- `data-disabled`
- `data-invalid`

**CSS 变量**

- `--checkbox-bg`
- `--checkbox-border`
- `--checkbox-indicator`

## Examples

### 基础用法

用标签关联一个可切换的复选框。

已发布源码：[`docs/examples/checkbox/basic.tsx`](../examples/checkbox/basic.tsx)。

```tsx
import { Checkbox } from '@xui/react'

export default function CheckboxBasic() {
  return (
    <div data-testid="example-checkbox-basic">
      <Checkbox aria-label="Hedge position" defaultChecked="indeterminate" />
    </div>
  )
}
```

### 状态

展示选中、未选中、不确定与禁用状态。

已发布源码：[`docs/examples/checkbox/states.tsx`](../examples/checkbox/states.tsx)。

```tsx
import { Checkbox } from '@xui/react'

export default function CheckboxStates() {
  return (
    <div data-testid="example-checkbox-states" style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      <Checkbox aria-label="Unchecked" />
      <Checkbox aria-label="Checked" defaultChecked />
      <Checkbox aria-label="Indeterminate" defaultChecked="indeterminate" />
      <Checkbox aria-label="Disabled checked" defaultChecked disabled />
      <Checkbox aria-label="Disabled unchecked" disabled />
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
