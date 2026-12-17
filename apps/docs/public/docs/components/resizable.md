---
name: Resizable
nameZh: 可调整布局
slug: resizable
category: desktop
package: "@xunserver/xui"
importPath: "@xunserver/xui/resizable"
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
  - id: vertical
    title: 垂直分栏
    description: 上下两个面板，手柄方向与键盘操作一致。
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      descriptionZh: 调整聚焦手柄对应的面板尺寸。
    - keys: Home / End
      descriptionZh: 把面板尺寸移到最小或最大。
  notes:
    - 调整手柄使用 separator 语义并暴露 aria-valuenow/min/max；键盘必须可调整。
theming:
  classes:
    - .x-resizable-handle
    - .x-resizable-panel
    - .x-resizable-root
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
  - 静止手柄是 1px 低噪声分隔线；可操作命中区约 9px，不靠粗圆柱或永久高亮表达可拖动。
  - 相邻 Panel 共用一条接缝；不要为每一个 Pane 再包一层厚重卡片。
  - 不要用 Resizable 做普通栅格；固定布局交给 Tailwind。
keywords:
  - 可调整布局
  - 分栏
  - 拖拽
propsZh:
  initialLayout: 非受控分栏布局的初始面板尺寸。
  initialSize: 面板的初始尺寸。
  onLayoutChange: 面板调整尺寸过程中持续调用。
  onLayoutCommit: 一次调整尺寸交互结束时调用一次。
---

## 概述
Resizable 提供可拖拽调整尺寸的分栏布局，尺寸必须带明确单位（`%`、`px` 或 `rem`）。静止时只有 1px 分隔线，指针命中区扩展到约 9px；支持横向、纵向与嵌套分栏，布局持久化属于应用。

## 用法
需要用户调整面板尺寸时使用；固定布局交给 Tailwind。

```tsx
import { Resizable } from '@xunserver/xui'

<Resizable.Root>
  <Resizable.Panel id="left" initialSize="40%">Left</Resizable.Panel>
  <Resizable.Handle aria-label="Resize panels" />
  <Resizable.Panel id="right">Right</Resizable.Panel>
</Resizable.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/resizable` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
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

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Arrow keys**：调整聚焦手柄对应的面板尺寸。
- **Home / End**：把面板尺寸移到最小或最大。

**语义说明**

- 调整手柄使用 separator 语义并暴露 aria-valuenow/min/max；键盘必须可调整。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-resizable-handle`
- `.x-resizable-panel`
- `.x-resizable-root`

**数据属性**

- `data-disabled`
- `data-orientation`

**CSS 变量**

- `--resizable-handle-active-bg`
- `--resizable-handle-bg`

## 示例
### 基础用法

两个可拖拽调整尺寸的面板，使用明确单位。

已发布源码：[`docs/examples/resizable/basic.tsx`](../examples/resizable/basic.tsx)。

```tsx
import { Resizable } from '@xunserver/xui'

export default function ResizableBasic() {
  return (
    <div data-testid="example-resizable-basic" style={{ height: 220 }}>
      <Resizable.Root style={{ height: '100%' }}>
        <Resizable.Panel id="x-resizable-basic-sidebar" initialSize="40%">
          Sidebar
        </Resizable.Panel>
        <Resizable.Handle aria-label="Resize sidebar" />
        <Resizable.Panel id="x-resizable-basic-main">Main</Resizable.Panel>
      </Resizable.Root>
    </div>
  )
}
```

### 嵌套分栏

在分栏中再嵌套分栏，展示复杂桌面布局。

已发布源码：[`docs/examples/resizable/nested.tsx`](../examples/resizable/nested.tsx)。

```tsx
import { Resizable } from '@xunserver/xui'

export default function ResizableNested() {
  return (
    <div data-testid="example-resizable-nested" style={{ height: 220 }}>
      <Resizable.Root style={{ height: '100%' }}>
        <Resizable.Panel id="x-resizable-nested-left" initialSize="50%">
          <Resizable.Root orientation="vertical" style={{ height: '100%' }}>
            <Resizable.Panel id="x-resizable-nested-top" initialSize="50%">
              Top
            </Resizable.Panel>
            <Resizable.Handle aria-label="Resize top panel" />
            <Resizable.Panel id="x-resizable-nested-bottom">Bottom</Resizable.Panel>
          </Resizable.Root>
        </Resizable.Panel>
        <Resizable.Handle aria-label="Resize left panel" />
        <Resizable.Panel id="x-resizable-nested-right" disabled>
          Disabled
        </Resizable.Panel>
      </Resizable.Root>
    </div>
  )
}
```

### 垂直分栏

上下两个面板，手柄方向与键盘操作一致。

已发布源码：[`docs/examples/resizable/vertical.tsx`](../examples/resizable/vertical.tsx)。

```tsx
import { Resizable } from '@xunserver/xui'

export default function ResizableVertical() {
  return (
    <div data-testid="example-resizable-vertical" style={{ height: 220 }}>
      <Resizable.Root orientation="vertical" style={{ height: '100%' }}>
        <Resizable.Panel id="x-resizable-vertical-top" initialSize="50%" minimum="30%">
          <div style={{ padding: 12 }}>Top</div>
        </Resizable.Panel>
        <Resizable.Handle aria-label="Resize vertical panels" />
        <Resizable.Panel id="x-resizable-vertical-bottom" minimum="30%">
          <div style={{ padding: 12 }}>Bottom</div>
        </Resizable.Panel>
      </Resizable.Root>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [面板](./panel.md) — 带可选页眉和可滚动主体的高密度表面容器。
- [工具栏](./toolbar.md) — 用于桌面操作组的漫游焦点工具栏。
