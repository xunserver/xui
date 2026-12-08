---
name: "Panel"
nameZh: "面板"
slug: "panel"
category: "desktop"
package: "@xui/react"
importPath: "@xui/react/panel"
stability: "stable"
since: "1.0.0-rc.0"
summary: "带可选页眉和可滚动主体的高密度表面容器。"
parts:
  - name: "Panel.Root"
    props: "PanelRootProps"
    element: "div"
  - name: "Panel.Header"
    props: "PanelHeaderProps"
    element: "div"
  - name: "Panel.Body"
    props: "PanelBodyProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Panel is a container; focus follows its contents."
  notes:
    - "Panel.Body owns its scroll region. Do not wrap it in another scroll container."
theming:
  classes:
    - ".xui-panel"
    - ".xui-panel-body"
    - ".xui-panel-header"
  dataAttributes: []
  cssVariables:
    - "--panel-bg"
    - "--panel-border"
    - "--panel-header-bg"
related:
  - "toolbar"
  - "resizable"
---

## Overview

Panel is a desktop surface with a header and a body that owns scrolling.

## Usage

```tsx
import { Panel } from '@xui/react'

<Panel.Root>
  <Panel.Header>Positions</Panel.Header>
  <Panel.Body>Rows</Panel.Body>
</Panel.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/panel`. Only components that own browser state need a client boundary.

## Props

### `Panel.Root`

属性类型：`PanelRootProps`。渲染为 `<div>`。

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

### `Panel.Header`

属性类型：`PanelHeaderProps`。渲染为 `<div>`。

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

### `Panel.Body`

属性类型：`PanelBodyProps`。渲染为 `<div>`。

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

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Panel is a container; focus follows its contents.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-panel`
- `.xui-panel-body`
- `.xui-panel-header`

**数据属性**

_None._

**CSS 变量**

- `--panel-bg`
- `--panel-border`
- `--panel-header-bg`

## Examples

### basic

已发布源码：[`docs/examples/panel/basic.tsx`](../examples/panel/basic.tsx)。

```tsx
import { Panel } from '@xui/react'

export default function PanelBasic() {
  return (
    <div data-testid="example-panel-basic" style={{ height: 180 }}>
      <Panel.Root>
        <Panel.Header>Positions</Panel.Header>
        <Panel.Body>AAPL 10 · NVDA 4</Panel.Body>
      </Panel.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [可调整布局](./resizable.md) — 使用明确百分比或像素面板尺寸的分栏布局。
- [工具栏](./toolbar.md) — 用于桌面操作组的漫游焦点工具栏。
