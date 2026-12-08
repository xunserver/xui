---
name: "Checkbox"
nameZh: "复选框"
slug: "checkbox"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/checkbox"
stability: "stable"
since: "1.0.0-rc.0"
summary: "支持布尔值和不确定状态的三态复选框。"
parts:
  - name: "Checkbox"
    props: "CheckboxProps"
    element: "button"
examples:
  - id: "basic"
  - id: "states"
propDefaults: {}
a11y:
  keyboard:
    - "Space toggles the checkbox."
  notes:
    - "Checkbox uses aria-checked and supports the mixed state."
theming:
  classes:
    - ".xui-checkbox"
    - ".xui-checkbox-indicator"
  dataAttributes:
    - "data-disabled"
    - "data-invalid"
  cssVariables:
    - "--checkbox-bg"
    - "--checkbox-border"
    - "--checkbox-indicator"
related:
  - "field"
  - "input"
  - "input-group"
  - "textarea"
---

## Overview

Checkbox is a tri-state control: checked, unchecked, or indeterminate. It is not a Switch or a Toggle.

## Usage

```tsx
import { Checkbox } from '@xui/react'

<Checkbox aria-label="Hedge position" defaultChecked />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/checkbox`. Only components that own browser state need a client boundary.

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

- **Space toggles the checkbox.**：待补充。

**语义说明**

- 待补充。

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

### basic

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

### states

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
