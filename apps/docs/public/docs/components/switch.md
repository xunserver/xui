---
name: Switch
nameZh: 开关
slug: switch
category: forms
package: "@xui/react"
importPath: "@xui/react/switch"
stability: stable
since: 1.0.0-rc.0
summary: 具有开关语义的持久化开关控件。
parts:
  - name: Switch
    props: SwitchProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 用标签关联一个立即生效的开关。
  - id: states
    title: 状态
    description: 展示开启、关闭与禁用状态。
propDefaults: {}
a11y:
  keyboard:
    - keys: Space
      descriptionZh: 切换开关状态。
  notes:
    - 使用 role=switch 和 aria-checked；标签应说明开启后的效果。
theming:
  classes:
    - .xui-switch
    - .xui-switch-thumb
  dataAttributes:
    - data-disabled
    - data-invalid
  cssVariables:
    - --switch-bg
    - --switch-thumb
related:
  - field
  - input
  - input-group
  - textarea
contentLocale: zh-CN
whenToUse:
  - 需要立即生效的持久开关（如启用通知）时使用。
  - 需要 switch 语义而不是“选择”语义时使用。
  - 需要受控或非受控的布尔状态时使用。
notes:
  - Switch 使用 role=switch，没有不确定状态；部分选中用 Checkbox 的 mixed。
  - 需要用户点击“保存”后才生效的选项用 Checkbox。
  - 标签必须与开关关联，并说明开启后的效果。
  - 切换应立即反馈；异步失败时要回滚并提示。
keywords:
  - 开关
  - 切换
  - 启用
  - switch
  - toggle
  - on off
propsZh:
  checked: 受控的开启状态。
  defaultChecked: 非受控用法下的初始开启状态。
  onCheckedChange: 开启状态变化时返回下一个状态。
---

## Overview

Switch 是立即生效的持久开关，使用 `role="switch"` 和 `aria-checked`，没有不确定状态。

## Usage

需要立即切换持久设置时使用；需要保存后才生效的选择用 Checkbox。

```tsx
import { Switch } from '@xui/react'

<Switch aria-label="Live updates" defaultChecked />
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/switch` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Switch`

属性类型：`SwitchProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `checked` | 受控的开启状态。 | `boolean` | — |
| `defaultChecked` | 非受控用法下的初始开启状态。 | `boolean` | — |
| `onCheckedChange` | 开启状态变化时返回下一个状态。 | `((checked: boolean) => void)` | — |
| `required` | 把字段标记为必填，并传递原生 required 属性。 | `boolean` | — |
| `name` | 随表单提交的字段名。 | `string` | — |
| `form` | 拥有当前控件的表单 id。 | `string` | — |
| `value` | 当前值。 | `string` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Space**：切换开关状态。

**语义说明**

- 使用 role=switch 和 aria-checked；标签应说明开启后的效果。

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

### 基础用法

用标签关联一个立即生效的开关。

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

### 状态

展示开启、关闭与禁用状态。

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
