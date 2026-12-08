---
name: "RadioGroup"
nameZh: "单选组"
slug: "radio-group"
category: "forms"
package: "@xui/react"
importPath: "@xui/react/radio-group"
stability: "stable"
since: "1.0.0-rc.0"
summary: "带漫游焦点的单选组，由 Radio 项组成。"
parts:
  - name: "RadioGroup"
    props: "RadioGroupProps"
    element: "div"
  - name: "Radio"
    props: "RadioProps"
    element: "button"
examples:
  - id: "basic"
  - id: "states"
propDefaults: {}
a11y:
  keyboard:
    - "Arrow keys move and select within the group."
  notes:
    - "The group owns value; Radio only supplies a value."
theming:
  classes:
    - ".xui-radio"
    - ".xui-radio-field"
    - ".xui-radio-group"
    - ".xui-radio-indicator"
    - ".xui-radio-label"
  dataAttributes:
    - "data-disabled"
    - "data-invalid"
    - "data-orientation"
  cssVariables:
    - "--radio-bg"
    - "--radio-border"
    - "--radio-indicator"
related:
  - "field"
  - "input"
  - "input-group"
  - "textarea"
---

## Overview

RadioGroup owns the selected value and arrow-key navigation. Radio renders one choice inside the group.

## Usage

```tsx
import { Radio, RadioGroup } from '@xui/react'

<RadioGroup defaultValue="free" aria-label="Plan">
  <Radio value="free">Free</Radio>
  <Radio value="pro">Pro</Radio>
</RadioGroup>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/radio-group`. Only components that own browser state need a client boundary.

## Props

### `RadioGroup`

属性类型：`RadioGroupProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 当前值。 | `string` | — |
| `defaultValue` | 非受控用法下的初始值。 | `string` | — |
| `onValueChange` | 选中值变化时返回下一个值。 | `((value: string) => void)` | — |
| `orientation` | 组件的布局方向。 | `'horizontal' \| 'vertical'` | — |
| `dir` | 子树的文本方向。 | `'ltr' \| 'rtl'` | — |
| `required` | 把字段标记为必填，并传递原生 required 属性。 | `boolean` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `Radio`

属性类型：`RadioProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 当前值。 | `string` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Arrow keys move and select within the group.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-radio`
- `.xui-radio-field`
- `.xui-radio-group`
- `.xui-radio-indicator`
- `.xui-radio-label`

**数据属性**

- `data-disabled`
- `data-invalid`
- `data-orientation`

**CSS 变量**

- `--radio-bg`
- `--radio-border`
- `--radio-indicator`

## Examples

### basic

已发布源码：[`docs/examples/radio-group/basic.tsx`](../examples/radio-group/basic.tsx)。

```tsx
import { Radio, RadioGroup } from '@xui/react'

export default function RadioGroupBasic() {
  return (
    <div data-testid="example-radio-group-basic">
      <RadioGroup defaultValue="free" aria-label="Plan">
        <Radio value="free">Free</Radio>
        <Radio value="pro">Pro</Radio>
      </RadioGroup>
    </div>
  )
}
```

### states

已发布源码：[`docs/examples/radio-group/states.tsx`](../examples/radio-group/states.tsx)。

```tsx
import { Radio, RadioGroup } from '@xui/react'

export default function RadioGroupStates() {
  return (
    <div data-testid="example-radio-group-states" style={{ display: 'grid', gap: 12 }}>
      <RadioGroup defaultValue="limit" aria-label="Order type">
        <Radio value="market">Market</Radio>
        <Radio value="limit">Limit</Radio>
        <Radio value="stop">Stop</Radio>
      </RadioGroup>
      <RadioGroup defaultValue="day" disabled aria-label="Disabled order type">
        <Radio value="day">Day</Radio>
        <Radio value="gtc">GTC</Radio>
      </RadioGroup>
      <RadioGroup orientation="horizontal" defaultValue="buy" aria-label="Side">
        <Radio value="buy">Buy</Radio>
        <Radio value="sell">Sell</Radio>
      </RadioGroup>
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
