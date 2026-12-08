---
name: Toggle
nameZh: 切换按钮
slug: toggle
category: actions
package: "@xui/react"
importPath: "@xui/react/toggle"
stability: stable
since: 1.0.0-rc.0
summary: 带按下状态的双态操作按钮。
parts:
  - name: Toggle
    props: ToggleProps
    element: button
examples:
  - id: basic
    title: 基础用法
    description: 用按钮外观表达一个可保持的按下状态。
  - id: states
    title: 状态
    description: 展示按下、未按下与禁用状态。
propDefaults:
  variant: secondary
  size: md
a11y:
  keyboard:
    - keys: Enter / Space
      descriptionZh: 切换按下状态。
  notes:
    - 使用 aria-pressed 暴露状态；视觉上也要区分按下与未按下。
theming:
  classes:
    - .xui-toggle
  dataAttributes:
    - data-size
    - data-variant
  cssVariables:
    - --toggle-bg
    - --toggle-border
    - --toggle-fg
related:
  - button
  - icon-button
  - button-group
  - toggle-group
contentLocale: zh-CN
whenToUse:
  - 需要表达一个可保持的按下状态（加粗、固定、收藏）时使用。
  - 需要按钮外观、但语义是切换而不是一次性操作时使用。
  - 需要与 Button 共享变体与尺寸、并暴露按下状态时使用。
notes:
  - Toggle 使用 aria-pressed，不是 checkbox 语义；需要表单选中值用 Checkbox。
  - 普通一次性操作用 Button，不要用 Toggle 伪装。
  - 按下状态必须有视觉反馈，不能只靠读屏器。
  - 多个相关切换项用 ToggleGroup，而不是散落的 Toggle。
keywords:
  - 切换按钮
  - 按下
  - toggle
  - pressed
  - stateful button
propsZh:
  pressed: 受控的按下状态。
  defaultPressed: 非受控用法下的初始按下状态。
  onPressedChange: 按下状态变化时返回下一个状态。
---

## Overview

Toggle 是带按下状态的按钮，使用 `aria-pressed` 表达状态，而不是 checkbox 语义。

## Usage

需要可保持的按下状态时使用；一次性操作用 Button，多个相关切换项用 ToggleGroup。

```tsx
import { Toggle } from '@xui/react'

<Toggle defaultPressed>Bold</Toggle>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/toggle` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Toggle`

属性类型：`ToggleProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `pressed` | 受控的按下状态。 | `boolean` | — |
| `defaultPressed` | 非受控用法下的初始按下状态。 | `boolean` | — |
| `onPressedChange` | 按下状态变化时返回下一个状态。 | `((pressed: boolean) => void)` | — |
| `variant` | 视觉变体。 | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger'` | `secondary` |
| `size` | 控件尺寸。 | `'xs' \| 'sm' \| 'md' \| 'lg'` | `md` |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Enter / Space**：切换按下状态。

**语义说明**

- 使用 aria-pressed 暴露状态；视觉上也要区分按下与未按下。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-toggle`

**数据属性**

- `data-size`
- `data-variant`

**CSS 变量**

- `--toggle-bg`
- `--toggle-border`
- `--toggle-fg`

## Examples

### 基础用法

用按钮外观表达一个可保持的按下状态。

已发布源码：[`docs/examples/toggle/basic.tsx`](../examples/toggle/basic.tsx)。

```tsx
import { Toggle } from '@xui/react'

export default function ToggleBasic() {
  return (
    <div data-testid="example-toggle-basic">
      <Toggle defaultPressed>Bold</Toggle>
    </div>
  )
}
```

### 状态

展示按下、未按下与禁用状态。

已发布源码：[`docs/examples/toggle/states.tsx`](../examples/toggle/states.tsx)。

```tsx
import { Toggle } from '@xui/react'

export default function ToggleStates() {
  return (
    <div data-testid="example-toggle-states" style={{ display: 'flex', gap: 8 }}>
      <Toggle defaultPressed>Bold</Toggle>
      <Toggle>Italic</Toggle>
      <Toggle variant="outline" defaultPressed>
        Outline on
      </Toggle>
      <Toggle disabled>Disabled</Toggle>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [按钮](./button.md) — 主要操作控件，提供五种变体和四种尺寸。
- [按钮组](./button-group.md) — 把相关按钮组合成水平或垂直的一组控件。
- [图标按钮](./icon-button.md) — 方形操作控件，必须提供可访问名称。
- [切换按钮组](./toggle-group.md) — 把切换按钮组合成单选或多选。
