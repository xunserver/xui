---
name: "Toolbar"
nameZh: "工具栏"
slug: "toolbar"
category: "desktop"
package: "@xui/react"
importPath: "@xui/react/toolbar"
stability: "stable"
since: "1.0.0-rc.0"
summary: "用于桌面操作组的漫游焦点工具栏。"
parts:
  - name: "Toolbar.Root"
    props: "ToolbarRootProps"
    element: "div"
  - name: "Toolbar.Item"
    props: "ToolbarItemProps"
    element: "button"
  - name: "Toolbar.Link"
    props: "ToolbarLinkProps"
    element: "a"
  - name: "Toolbar.Separator"
    props: "ToolbarSeparatorProps"
    element: "div"
examples:
  - id: "basic"
  - id: "states"
propDefaults: {}
a11y:
  keyboard:
    - "Arrow keys move a roving tab stop; Home and End jump to the ends."
  notes:
    - "Toolbar.Root requires an aria-label."
theming:
  classes:
    - ".xui-toolbar"
    - ".xui-toolbar-item"
    - ".xui-toolbar-link"
    - ".xui-toolbar-separator"
  dataAttributes:
    - "data-orientation"
  cssVariables:
    - "--toolbar-bg"
    - "--toolbar-border"
related:
  - "panel"
  - "resizable"
---

## Overview

Toolbar groups desktop actions with one roving tab stop. It is designed for dense application chrome.

## Usage

```tsx
import { Toolbar } from '@xui/react'

<Toolbar.Root aria-label="Editor toolbar">
  <Toolbar.Item>Bold</Toolbar.Item>
</Toolbar.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/toolbar`. Only components that own browser state need a client boundary.

## Props

### `Toolbar.Root`

属性类型：`ToolbarRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `aria-label` | 没有可见标签时使用的可访问名称。 | `string` | — |
| `orientation` | 组件的布局方向。 | `ToolbarOrientation` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `Toolbar.Item`

属性类型：`ToolbarItemProps`。渲染为 `<button>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<button>` 属性

| 参数 | 说明 |
| --- | --- |
| `type` | 原生输入类型。 |
| `name` | 表单字段名。 |
| `value` | 当前值。受控时配合 `onChange` 或组件的受控属性使用。 |
| `disabled` | 禁用控件。 |
| `form` | 关联的表单 id。 |
| `onClick` | 点击事件处理器。 |
| `onFocus` | 原生 focus 事件处理器。 |
| `onBlur` | 原生 blur 事件处理器。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Toolbar.Link`

属性类型：`ToolbarLinkProps`。渲染为 `<a>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `render` | 用于替代默认元素渲染组件的元素。 | `ReactElement<Record<string, unknown>>` | — |

同时接受原生 `<a>` 属性：`href`、`target`、`rel`、`download`、`onClick`、`className`、`children`。

### `Toolbar.Separator`

属性类型：`ToolbarSeparatorProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `orientation` | 组件的布局方向。 | `ToolbarOrientation` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Arrow keys move a roving tab stop; Home and End jump to the ends.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-toolbar`
- `.xui-toolbar-item`
- `.xui-toolbar-link`
- `.xui-toolbar-separator`

**数据属性**

- `data-orientation`

**CSS 变量**

- `--toolbar-bg`
- `--toolbar-border`

## Examples

### basic

已发布源码：[`docs/examples/toolbar/basic.tsx`](../examples/toolbar/basic.tsx)。

```tsx
import { Toolbar } from '@xui/react'

export default function ToolbarBasic() {
  return (
    <div data-testid="example-toolbar-basic">
      <Toolbar.Root aria-label="Editor toolbar">
        <Toolbar.Item>Bold</Toolbar.Item>
        <Toolbar.Item>Italic</Toolbar.Item>
        <Toolbar.Separator />
        <Toolbar.Link href="#components">Components</Toolbar.Link>
      </Toolbar.Root>
    </div>
  )
}
```

### states

已发布源码：[`docs/examples/toolbar/states.tsx`](../examples/toolbar/states.tsx)。

```tsx
import { Toolbar } from '@xui/react'

export default function ToolbarStates() {
  return (
    <div data-testid="example-toolbar-states">
      <Toolbar.Root aria-label="Formatting toolbar">
        <Toolbar.Item>Bold</Toolbar.Item>
        <Toolbar.Item loading>Saving</Toolbar.Item>
        <Toolbar.Separator />
        <Toolbar.Item disabled>Disabled</Toolbar.Item>
        <Toolbar.Link href="#components">Components</Toolbar.Link>
      </Toolbar.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [面板](./panel.md) — 带可选页眉和可滚动主体的高密度表面容器。
- [可调整布局](./resizable.md) — 使用明确百分比或像素面板尺寸的分栏布局。
