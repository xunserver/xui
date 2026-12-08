---
name: "ButtonGroup"
nameZh: "按钮组"
slug: "button-group"
category: "actions"
package: "@xui/react"
importPath: "@xui/react/button-group"
stability: "stable"
since: "1.0.0-rc.0"
summary: "把相关按钮组合成水平或垂直的一组控件。"
parts:
  - name: "ButtonGroup"
    props: "ButtonGroupProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: 
  orientation: "horizontal"
a11y:
  keyboard:
    - "Tab moves between the buttons in the group."
  notes:
    - "The group is layout-only and does not change button semantics."
theming:
  classes:
    - ".xui-button-group"
  dataAttributes:
    - "data-orientation"
  cssVariables: []
related:
  - "button"
  - "icon-button"
  - "toggle"
  - "toggle-group"
---

## Overview

ButtonGroup removes the doubled border between adjacent buttons. It is presentational and does not own selection state.

## Usage

```tsx
import { Button, ButtonGroup } from '@xui/react'

<ButtonGroup>
  <Button>Day</Button>
  <Button>Week</Button>
</ButtonGroup>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/button-group`. Only components that own browser state need a client boundary.

## Props

### `ButtonGroup`

属性类型：`ButtonGroupProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `orientation` | 组件的布局方向。 | `'horizontal' \| 'vertical'` | `horizontal` |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Tab moves between the buttons in the group.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-button-group`

**数据属性**

- `data-orientation`

**CSS 变量**

_None._

## Examples

### basic

已发布源码：[`docs/examples/button-group/basic.tsx`](../examples/button-group/basic.tsx)。

```tsx
import { Button, ButtonGroup } from '@xui/react'

export default function ButtonGroupBasic() {
  return (
    <div data-testid="example-button-group-basic">
      <ButtonGroup aria-label="Range">
        <Button>Day</Button>
        <Button>Week</Button>
        <Button>Month</Button>
      </ButtonGroup>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [按钮](./button.md) — 主要操作控件，提供五种变体和四种尺寸。
- [图标按钮](./icon-button.md) — 方形操作控件，必须提供可访问名称。
- [切换按钮](./toggle.md) — 带按下状态的双态操作按钮。
- [切换按钮组](./toggle-group.md) — 把切换按钮组合成单选或多选。
