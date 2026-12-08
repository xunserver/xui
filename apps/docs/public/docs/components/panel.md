---
name: Panel
nameZh: 面板
slug: panel
category: desktop
package: "@xui/react"
importPath: "@xui/react/panel"
stability: stable
since: 1.0.0-rc.0
summary: 带可选页眉和可滚动主体的高密度表面容器。
parts:
  - name: Panel.Root
    props: PanelRootProps
    element: div
  - name: Panel.Header
    props: PanelHeaderProps
    element: div
  - name: Panel.Body
    props: PanelBodyProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 带页眉和可滚动主体的高密度面板。
propDefaults: {}
a11y:
  keyboard:
    - keys: Tab
      descriptionZh: 焦点按正常顺序进入面板内容。
  notes:
    - 面板页眉应使用合适的标题层级；滚动区域要能被键盘访问。
theming:
  classes:
    - .xui-panel
    - .xui-panel-body
    - .xui-panel-header
  dataAttributes: []
  cssVariables:
    - --panel-bg
    - --panel-border
    - --panel-header-bg
related:
  - toolbar
  - resizable
contentLocale: zh-CN
whenToUse:
  - 需要在桌面布局中放置带页眉的高密度表面时使用。
  - 需要主体区域独立滚动、页眉保持可见时使用。
  - 需要把复杂内容分块、但不使用模态时使用。
notes:
  - Panel.Body 自己拥有滚动区域；不要再套一层滚动容器。
  - Panel 是常驻布局容器；需要滑入/滑出时用 Drawer。
  - 页眉中的操作应有清晰层级，避免和主体内容争夺注意力。
  - 需要可调整分栏时用 Resizable 组合 Panel。
keywords:
  - 面板
  - 容器
  - 滚动
  - panel
  - surface
  - layout
  - desktop
---

## Overview

Panel 是桌面布局中的高密度表面，可带页眉，主体区域独立滚动。它是常驻容器，不是模态。

## Usage

需要把复杂内容分块并让主体滚动时使用；需要滑入面板时用 Drawer。

```tsx
import { Panel } from '@xui/react'

<Panel.Root>
  <Panel.Header>Positions</Panel.Header>
  <Panel.Body>Rows</Panel.Body>
</Panel.Root>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/panel` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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

- **Tab**：焦点按正常顺序进入面板内容。

**语义说明**

- 面板页眉应使用合适的标题层级；滚动区域要能被键盘访问。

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

### 基础用法

带页眉和可滚动主体的高密度面板。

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
