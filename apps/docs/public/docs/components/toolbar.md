---
name: Toolbar
nameZh: 工具栏
slug: toolbar
category: desktop
package: "@xunserver/xui"
importPath: "@xunserver/xui/toolbar"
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
  - id: vertical
    title: 垂直工具栏
    description: 五个图标操作使用上下方向键移动，分隔线随方向切换。
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      descriptionZh: 在工具栏操作之间移动漫游焦点。
    - keys: Home / End
      descriptionZh: 跳到第一个或最后一个操作。
  notes:
    - 工具栏需要 aria-label；使用漫游焦点时只有一个 Tab 停靠点。
theming:
  classes:
    - .x-toolbar
    - .x-toolbar-item
    - .x-toolbar-link
    - .x-toolbar-separator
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
  - 单行工具栏使用 `--x-chrome-row-height`（36/40/44px），操作使用 `--x-control-height-md`（28/32/36px）。
  - 组内间距 2–4px，组间使用低噪声 Separator；默认操作保持透明或中性，避免整条工具栏都是实心主色。
  - 工具栏适合动作，不适合表单字段或长内容；搜索输入应放在相邻的独立区域。
  - 需要贴合排列但不需要漫游焦点时用 ButtonGroup。
  - 禁用项仍应保留在焦点顺序之外，并说明不可用原因。
keywords:
  - 工具栏
  - 操作组
  - 漫游焦点
propsZh:
  orientation: 工具栏的排列方向，决定方向键行为。
  aria-label: 工具栏的可访问名称，说明这组操作的用途。
---

## 概述
Toolbar 把桌面操作组织成工具栏，使用漫游焦点：方向键在操作之间移动，整组只保留一个 Tab 停靠点。`Toolbar.Root` 必须有 `aria-label`。单行高度跟随密度为 36/40/44px，操作使用 28/32/36px 的 `md` 尺寸；组内间距 2–4px，组间用低噪声 Separator 分隔。

## 用法
需要集中放置格式化、视图或编辑命令时使用；只需要贴合排列时用 ButtonGroup。

```tsx
import { Toolbar } from '@xunserver/xui'

<Toolbar.Root aria-label="Editor toolbar">
  <Toolbar.Item>Bold</Toolbar.Item>
</Toolbar.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/toolbar` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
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

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Arrow keys**：在工具栏操作之间移动漫游焦点。
- **Home / End**：跳到第一个或最后一个操作。

**语义说明**

- 工具栏需要 aria-label；使用漫游焦点时只有一个 Tab 停靠点。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-toolbar`
- `.x-toolbar-item`
- `.x-toolbar-link`
- `.x-toolbar-separator`

**数据属性**

- `data-orientation`

**CSS 变量**

- `--toolbar-bg`
- `--toolbar-border`

## 示例
### 基础用法

一组桌面操作，使用方向键在按钮之间移动。

已发布源码：[`docs/examples/toolbar/basic.tsx`](../examples/toolbar/basic.tsx)。

```tsx
import { Toolbar } from '@xunserver/xui'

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
import { useState } from 'react'
import { Toolbar } from '@xunserver/xui'

export default function ToolbarStates() {
  const [pressed, setPressed] = useState(false)
  return (
    <div data-testid="example-toolbar-states">
      <Toolbar.Root aria-label="Formatting toolbar">
        <Toolbar.Item>Bold</Toolbar.Item>
        <Toolbar.Item aria-pressed={pressed} onClick={() => setPressed((value) => !value)}>
          Italic
        </Toolbar.Item>
        <Toolbar.Item loading>Saving</Toolbar.Item>
        <Toolbar.Separator />
        <Toolbar.Item disabled>Disabled</Toolbar.Item>
        <Toolbar.Link href="#components">Components</Toolbar.Link>
      </Toolbar.Root>
    </div>
  )
}
```

### 垂直工具栏

五个图标操作使用上下方向键移动，分隔线随方向切换。

已发布源码：[`docs/examples/toolbar/vertical.tsx`](../examples/toolbar/vertical.tsx)。

```tsx
import { Toolbar } from '@xunserver/xui'

export default function ToolbarVertical() {
  return (
    <div data-testid="example-toolbar-vertical">
      <Toolbar.Root aria-label="Vertical editor toolbar" orientation="vertical">
        <Toolbar.Item aria-label="Bold">B</Toolbar.Item>
        <Toolbar.Item aria-label="Italic">I</Toolbar.Item>
        <Toolbar.Separator />
        <Toolbar.Item aria-label="Align left">L</Toolbar.Item>
        <Toolbar.Item aria-label="Align center">C</Toolbar.Item>
        <Toolbar.Item aria-label="Align right" disabled>
          R
        </Toolbar.Item>
      </Toolbar.Root>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [面板](./panel.md) — 带可选页眉和可滚动主体的高密度表面容器。
- [可调整布局](./resizable.md) — 使用明确百分比或像素面板尺寸的分栏布局。
