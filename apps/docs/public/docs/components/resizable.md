---
name: Resizable
nameZh: 可调整布局
slug: resizable
category: desktop
package: "@xui/react"
importPath: "@xui/react/resizable"
stability: stable
since: 1.0.0-rc.0
summary: 使用明确百分比或像素面板尺寸的分栏布局。
parts:
  - name: Resizable.Root
    props: ResizableRootProps
    element: div
  - name: Resizable.Panel
    props: ResizablePanelProps
    element: div
  - name: Resizable.Handle
    props: ResizableHandleProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 两个可拖拽调整尺寸的面板，使用明确单位。
  - id: nested
    title: 嵌套分栏
    description: 在分栏中再嵌套分栏，展示复杂桌面布局。
propDefaults: {}
a11y:
  keyboard:
    - keys: 方向键
      descriptionZh: 调整聚焦手柄对应的面板尺寸。
    - keys: Home / End
      descriptionZh: 把面板尺寸移到最小或最大。
  notes:
    - 调整手柄使用 separator 语义并暴露 aria-valuenow/min/max；键盘必须可调整。
theming:
  classes:
    - .xui-resizable-handle
    - .xui-resizable-panel
    - .xui-resizable-root
  dataAttributes:
    - data-disabled
    - data-orientation
  cssVariables:
    - --resizable-handle-active-bg
    - --resizable-handle-bg
related:
  - toolbar
  - panel
contentLocale: zh-CN
whenToUse:
  - 需要用户调整分栏尺寸、并记住或上报布局时使用。
  - 需要百分比、像素或 rem 明确尺寸的面板布局时使用。
  - 需要嵌套分栏或可折叠面板时使用。
notes:
  - 尺寸必须带明确单位（%、px、rem）；无单位数字不会被猜测。
  - 布局持久化属于应用；XUI 不保存布局。
  - 键盘用户必须能用方向键调整手柄；Home/End 移到极限。
  - 不要用 Resizable 做普通栅格；固定布局交给 Tailwind。
keywords:
  - 可调整布局
  - 分栏
  - 拖拽
  - resizable
  - split
  - pane
  - layout
propsZh:
  initialLayout: 非受控分栏布局的初始面板尺寸。
  initialSize: 面板的初始尺寸。
  onLayoutChange: 面板调整尺寸过程中持续调用。
  onLayoutCommit: 一次调整尺寸交互结束时调用一次。
---

## Overview

Resizable 提供可拖拽调整尺寸的分栏布局，尺寸必须带明确单位（`%`、`px` 或 `rem`）。它支持嵌套分栏，布局持久化属于应用。

## Usage

需要用户调整面板尺寸时使用；固定布局交给 Tailwind。

```tsx
import { Resizable } from '@xui/react'

<Resizable.Root>
  <Resizable.Panel id="left" initialSize="40%">Left</Resizable.Panel>
  <Resizable.Handle aria-label="Resize panels" />
  <Resizable.Panel id="right">Right</Resizable.Panel>
</Resizable.Root>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/resizable` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Resizable.Root`

属性类型：`ResizableRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `orientation` | 组件的布局方向。 | `ResizableOrientation` | — |
| `initialLayout` | 非受控分栏布局的初始面板尺寸。 | `Readonly<Record<string, `${number}%`>>` | — |
| `onLayoutChange` | 面板调整尺寸过程中持续调用。 | `((layout: ResizableLayout) => void)` | — |
| `onLayoutCommit` | 一次调整尺寸交互结束时调用一次。 | `((layout: ResizableLayout, detail: { isUserInteraction: boolean; }) => void)` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `Resizable.Panel`

属性类型：`ResizablePanelProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `id` | 元素标识。 | `string` | — |
| `initialSize` | 面板的初始尺寸。 | ``${number}%` \| `${number}px` \| `${number}rem`` | — |
| `minimum` | 允许的最小值。 | ``${number}%` \| `${number}px` \| `${number}rem`` | — |
| `maximum` | 允许的最大值。 | ``${number}%` \| `${number}px` \| `${number}rem`` | — |
| `allowCollapse` | 是否允许再次点击已展开项，使所有面板都收起。 | `boolean` | — |
| `collapsed` | 面板的受控折叠状态。 | ``${number}%` \| `${number}px` \| `${number}rem`` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `Resizable.Handle`

属性类型：`ResizableHandleProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **方向键**：调整聚焦手柄对应的面板尺寸。
- **Home / End**：把面板尺寸移到最小或最大。

**语义说明**

- 调整手柄使用 separator 语义并暴露 aria-valuenow/min/max；键盘必须可调整。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-resizable-handle`
- `.xui-resizable-panel`
- `.xui-resizable-root`

**数据属性**

- `data-disabled`
- `data-orientation`

**CSS 变量**

- `--resizable-handle-active-bg`
- `--resizable-handle-bg`

## Examples

### 基础用法

两个可拖拽调整尺寸的面板，使用明确单位。

已发布源码：[`docs/examples/resizable/basic.tsx`](../examples/resizable/basic.tsx)。

```tsx
import { Resizable } from '@xui/react'

export default function ResizableBasic() {
  return (
    <div data-testid="example-resizable-basic" style={{ height: 220 }}>
      <Resizable.Root style={{ height: '100%' }}>
        <Resizable.Panel id="sidebar" initialSize="40%">
          Sidebar
        </Resizable.Panel>
        <Resizable.Handle aria-label="Resize sidebar" />
        <Resizable.Panel id="main">Main</Resizable.Panel>
      </Resizable.Root>
    </div>
  )
}
```

### 嵌套分栏

在分栏中再嵌套分栏，展示复杂桌面布局。

已发布源码：[`docs/examples/resizable/nested.tsx`](../examples/resizable/nested.tsx)。

```tsx
import { Resizable } from '@xui/react'

export default function ResizableNested() {
  return (
    <div data-testid="example-resizable-nested" style={{ height: 220 }}>
      <Resizable.Root style={{ height: '100%' }}>
        <Resizable.Panel id="left" initialSize="50%">
          <Resizable.Root orientation="vertical" style={{ height: '100%' }}>
            <Resizable.Panel id="top" initialSize="50%">
              Top
            </Resizable.Panel>
            <Resizable.Handle aria-label="Resize top panel" />
            <Resizable.Panel id="bottom">Bottom</Resizable.Panel>
          </Resizable.Root>
        </Resizable.Panel>
        <Resizable.Handle aria-label="Resize left panel" />
        <Resizable.Panel id="right" disabled>
          Disabled
        </Resizable.Panel>
      </Resizable.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [面板](./panel.md) — 带可选页眉和可滚动主体的高密度表面容器。
- [工具栏](./toolbar.md) — 用于桌面操作组的漫游焦点工具栏。
