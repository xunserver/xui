---
name: "Switch"
nameZh: "开关"
slug: "switch"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/switch"
stability: "stable"
since: "1.0.0-rc.0"
summary: "具有开关语义的持久化开关控件。"
parts:
  - name: "Switch"
    props: "SwitchProps"
    element: "button"
examples:
  - id: "basic"
  - id: "states"
propDefaults: {}
a11y:
  keyboard:
    - "Space toggles the switch."
  notes:
    - "Switch uses role=switch; it has no indeterminate state."
theming:
  classes:
    - ".xui-switch"
    - ".xui-switch-thumb"
  dataAttributes:
    - "data-disabled"
    - "data-invalid"
  cssVariables:
    - "--switch-bg"
    - "--switch-thumb"
related:
  - "field"
  - "input"
  - "input-group"
  - "textarea"
---

## Overview

Switch turns a persistent setting on or off. Use Checkbox for form choices and Toggle for pressed actions.

## Usage

```tsx
import { Switch } from '@xui/react'

<Switch aria-label="Live updates" defaultChecked />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/switch`. Only components that own browser state need a client boundary.

## Props

### `Switch`

属性类型：`SwitchProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `checked` | 受控的选中状态。 | `boolean` | — |
| `defaultChecked` | 非受控用法下的初始选中状态。 | `boolean` | — |
| `onCheckedChange` | 选中状态变化时返回下一个状态。 | `((checked: boolean) => void)` | — |
| `required` | 把字段标记为必填，并传递原生 required 属性。 | `boolean` | — |
| `name` | 随表单提交的字段名。 | `string` | — |
| `form` | 拥有当前控件的表单 id。 | `string` | — |
| `value` | 当前值。 | `string` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Space toggles the switch.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-switch`
- `.xui-switch-thumb`

**数据属性**

- `data-disabled`
- `data-invalid`

**CSS 变量**

- `--switch-bg`
- `--switch-thumb`

## Examples

### basic

已发布源码：[`docs/examples/switch/basic.tsx`](../examples/switch/basic.tsx)。

```tsx
import { Switch } from '@xui/react'

export default function SwitchBasic() {
  return (
    <div data-testid="example-switch-basic">
      <Switch aria-label="Live updates" defaultChecked />
    </div>
  )
}
```

### states

已发布源码：[`docs/examples/switch/states.tsx`](../examples/switch/states.tsx)。

```tsx
import { Switch } from '@xui/react'

export default function SwitchStates() {
  return (
    <div data-testid="example-switch-states" style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      <Switch aria-label="Off" />
      <Switch aria-label="On" defaultChecked />
      <Switch aria-label="Disabled on" defaultChecked disabled />
      <Switch aria-label="Disabled off" disabled />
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
