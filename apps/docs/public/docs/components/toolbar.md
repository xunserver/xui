---
name: Toolbar
nameZh: 工具栏
slug: toolbar
category: desktop
package: "@xui/react"
importPath: "@xui/react/toolbar"
stability: stable
since: 1.0.0-rc.0
summary: 用于桌面操作组的漫游焦点工具栏。
parts:
  - name: Toolbar.Root
    props: ToolbarRootProps
    element: div
  - name: Toolbar.Item
    props: ToolbarItemProps
    element: button
  - name: Toolbar.Link
    props: ToolbarLinkProps
    element: a
  - name: Toolbar.Separator
    props: ToolbarSeparatorProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 一组桌面操作，使用方向键在按钮之间移动。
  - id: states
    title: 状态
    description: 展示禁用与按下状态在工具栏中的表现。
propDefaults: {}
a11y:
  keyboard:
    - keys: 方向键
      descriptionZh: 在工具栏操作之间移动漫游焦点。
    - keys: Home / End
      descriptionZh: 跳到第一个或最后一个操作。
  notes:
    - 工具栏需要 aria-label；使用漫游焦点时只有一个 Tab 停靠点。
theming:
  classes:
    - .xui-toolbar
    - .xui-toolbar-item
    - .xui-toolbar-link
    - .xui-toolbar-separator
  dataAttributes:
    - data-orientation
  cssVariables:
    - --toolbar-bg
    - --toolbar-border
related:
  - panel
  - resizable
contentLocale: zh-CN
whenToUse:
  - 需要把一组桌面操作组织成工具栏、并使用漫游焦点时使用。
  - 需要方向键在操作之间移动、只保留一个 Tab 停靠点时使用。
  - 需要把格式化、视图切换或编辑命令集中在一行时使用。
notes:
  - Toolbar.Root 必须有 aria-label，说明工具栏用途。
  - 工具栏适合动作，不适合表单字段或长内容。
  - 需要贴合排列但不需要漫游焦点时用 ButtonGroup。
  - 禁用项仍应保留在焦点顺序之外，并说明不可用原因。
keywords:
  - 工具栏
  - 操作组
  - 漫游焦点
  - toolbar
  - roving focus
  - actions
propsZh:
  orientation: 工具栏的排列方向，决定方向键行为。
  aria-label: 工具栏的可访问名称，说明这组操作的用途。
---

## Overview

Toolbar 把桌面操作组织成工具栏，使用漫游焦点：方向键在操作之间移动，整组只保留一个 Tab 停靠点。`Toolbar.Root` 必须有 `aria-label`。

## Usage

需要集中放置格式化、视图或编辑命令时使用；只需要贴合排列时用 ButtonGroup。

```tsx
import { Toolbar } from '@xui/react'

<Toolbar.Root aria-label="Editor toolbar">
  <Toolbar.Item>Bold</Toolbar.Item>
</Toolbar.Root>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/toolbar` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Toolbar.Root`

属性类型：`ToolbarRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `aria-label` | 工具栏的可访问名称，说明这组操作的用途。 | `string` | — |
| `orientation` | 工具栏的排列方向，决定方向键行为。 | `ToolbarOrientation` | — |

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
| `orientation` | 工具栏的排列方向，决定方向键行为。 | `ToolbarOrientation` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **方向键**：在工具栏操作之间移动漫游焦点。
- **Home / End**：跳到第一个或最后一个操作。

**语义说明**

- 工具栏需要 aria-label；使用漫游焦点时只有一个 Tab 停靠点。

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

### 基础用法

一组桌面操作，使用方向键在按钮之间移动。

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

### 状态

展示禁用与按下状态在工具栏中的表现。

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
