---
name: "Toggle"
nameZh: "切换按钮"
slug: "toggle"
category: "actions"
package: "@xui/react"
importPath: "@xui/react/toggle"
stability: "stable"
since: "1.0.0-rc.0"
summary: "带按下状态的双态操作按钮。"
parts:
  - name: "Toggle"
    props: "ToggleProps"
    element: "button"
examples:
  - id: "basic"
  - id: "states"
propDefaults: 
  variant: "secondary"
  size: "md"
a11y:
  keyboard:
    - "Enter and Space toggle the pressed state."
  notes:
    - "Toggle uses aria-pressed, not checkbox semantics."
theming:
  classes:
    - ".xui-toggle"
  dataAttributes:
    - "data-size"
    - "data-variant"
  cssVariables:
    - "--toggle-bg"
    - "--toggle-border"
    - "--toggle-fg"
related:
  - "button"
  - "icon-button"
  - "button-group"
  - "toggle-group"
---

## Overview

Toggle is a button that stays pressed. Use it for formatting or view modes; use Switch for a persistent setting.

## Usage

```tsx
import { Toggle } from '@xui/react'

<Toggle defaultPressed>Bold</Toggle>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/toggle`. Only components that own browser state need a client boundary.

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

- **Enter and Space toggle the pressed state.**：待补充。

**语义说明**

- 待补充。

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

### basic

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

### states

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
