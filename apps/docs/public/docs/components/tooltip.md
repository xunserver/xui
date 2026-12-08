---
name: "Tooltip"
nameZh: "文字提示"
slug: "tooltip"
category: "overlay"
package: "@xui/react"
importPath: "@xui/react/tooltip"
stability: "stable"
since: "1.0.0-rc.0"
summary: "在悬停或聚焦时显示的非交互式浮动提示。"
parts:
  - name: "Tooltip.Provider"
    props: "TooltipProviderProps"
    element: "div"
  - name: "Tooltip.Root"
    props: "TooltipRootProps"
    element: "div"
  - name: "Tooltip.Trigger"
    props: "TooltipTriggerProps"
    element: "button"
  - name: "Tooltip.Content"
    props: "TooltipContentProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: 
  side: "top"
  distance: "4"
  align: "center"
  viewportPadding: "8"
a11y:
  keyboard:
    - "Focus shows the tooltip; Escape dismisses it."
  notes:
    - "Tooltip content is non-interactive and never holds actions."
theming:
  classes:
    - ".xui-tooltip-content"
  dataAttributes: []
  cssVariables:
    - "--tooltip-bg"
    - "--tooltip-border"
    - "--tooltip-fg"
related:
  - "popover"
  - "dialog"
  - "dropdown-menu"
  - "context-menu"
---

## Overview

Tooltip supplies a short, non-interactive hint. Wrap the application once in Tooltip.Provider.

## Usage

```tsx
import { Tooltip } from '@xui/react'

<Tooltip.Root>
  <Tooltip.Trigger>Hover for help</Tooltip.Trigger>
  <Tooltip.Content>Short hint</Tooltip.Content>
</Tooltip.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/tooltip`. Only components that own browser state need a client boundary.

## Props

### `Tooltip.Provider`

属性类型：`TooltipProviderProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `delay` | 浮层打开前的延迟时间，单位为毫秒。 | `number` | — |
| `skipDelay` | 后续浮层跳过打开延迟。 | `number` | — |
| `hoverableContent` | 指针移入内容区域时是否保持浮层打开。 | `boolean` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Tooltip.Root`

属性类型：`TooltipRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `open` | 受控的展开状态。 | `boolean` | — |
| `defaultOpen` | 非受控用法下的初始展开状态。 | `boolean` | — |
| `onOpenChange` | 展开状态变化时返回下一个状态。 | `((open: boolean) => void)` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Tooltip.Trigger`

属性类型：`TooltipTriggerProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `render` | 用于替代默认元素渲染组件的元素。 | `ReactElement<Record<string, unknown>>` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

### `Tooltip.Content`

属性类型：`TooltipContentProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `side` | 浮层相对触发器的首选方向。 | `'top' \| 'right' \| 'bottom' \| 'left'` | `top` |
| `distance` | 触发器与浮层之间的距离，单位为像素。 | `number` | `4` |
| `align` | 浮层相对于触发器的对齐方式。 | `'start' \| 'center' \| 'end'` | `center` |
| `alignmentOffset` | 沿对齐轴方向的偏移量。 | `number` | — |
| `keepInView` | 在可能的情况下让浮层保持位于视口内。 | `boolean` | — |
| `viewportPadding` | 与视口边缘保持的最小距离。 | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | `8` |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Focus shows the tooltip; Escape dismisses it.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-tooltip-content`

**数据属性**

_None._

**CSS 变量**

- `--tooltip-bg`
- `--tooltip-border`
- `--tooltip-fg`

## Examples

### basic

已发布源码：[`docs/examples/tooltip/basic.tsx`](../examples/tooltip/basic.tsx)。

```tsx
import { Tooltip } from '@xui/react'

export default function TooltipBasic() {
  return (
    <div data-testid="example-tooltip-basic">
      <Tooltip.Root>
        <Tooltip.Trigger>Hover for help</Tooltip.Trigger>
        <Tooltip.Content>Shortcuts are listed in the help menu.</Tooltip.Content>
      </Tooltip.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [上下文菜单](./context-menu.md) — 由右键或上下文菜单键在指针位置打开的菜单。
- [对话框](./dialog.md) — 带焦点陷阱和必需标题语义的模态对话框。
- [下拉菜单](./dropdown-menu.md) — 由按钮触发的菜单，支持复选、单选和嵌套子菜单。
- [气泡卡片](./popover.md) — 锚定在触发器上的非模态浮层。
