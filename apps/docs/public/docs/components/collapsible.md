---
name: "Collapsible"
nameZh: "折叠面板"
slug: "collapsible"
category: "navigation"
package: "@xui/react"
importPath: "@xui/react/collapsible"
stability: "stable"
since: "1.0.0-rc.0"
summary: "带有明确触发器和内容的单项折叠区域。"
parts:
  - name: "Collapsible.Root"
    props: "CollapsibleRootProps"
    element: "div"
  - name: "Collapsible.Trigger"
    props: "CollapsibleTriggerProps"
    element: "button"
  - name: "Collapsible.Indicator"
    props: "CollapsibleIndicatorProps"
    element: "span"
  - name: "Collapsible.Content"
    props: "CollapsibleContentProps"
    element: "div"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Enter and Space toggle the region."
  notes:
    - "Collapsible supports keepMounted for content that must stay in the DOM."
theming:
  classes:
    - ".xui-collapsible"
    - ".xui-collapsible-content"
    - ".xui-collapsible-indicator"
    - ".xui-collapsible-trigger"
  dataAttributes: []
  cssVariables:
    - "--collapsible-trigger-hover-bg"
related:
  - "tabs"
  - "accordion"
  - "breadcrumb"
  - "pagination"
---

## Overview

Collapsible is one expandable region. Use Accordion when several sections share one selection model.

## Usage

```tsx
import { Collapsible } from '@xui/react'

<Collapsible.Root defaultOpen>
  <Collapsible.Trigger>Details</Collapsible.Trigger>
  <Collapsible.Content>Position details</Collapsible.Content>
</Collapsible.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/collapsible`. Only components that own browser state need a client boundary.

## Props

### `Collapsible.Root`

属性类型：`CollapsibleRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `open` | 受控的展开状态。 | `boolean` | — |
| `defaultOpen` | 非受控用法下的初始展开状态。 | `boolean` | — |
| `onOpenChange` | 展开状态变化时返回下一个状态。 | `((open: boolean) => void)` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `className` | 追加到元素上的类名。 | `string` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Collapsible.Trigger`

属性类型：`CollapsibleTriggerProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `render` | 用于替代默认元素渲染组件的元素。 | `ReactElement<Record<string, unknown>>` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

### `Collapsible.Indicator`

属性类型：`CollapsibleIndicatorProps`。渲染为 `<span>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<span>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `children` | 元素子内容。 |

### `Collapsible.Content`

属性类型：`CollapsibleContentProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `keepMounted` | 关闭时仍保持内容挂载。 | `boolean` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Enter and Space toggle the region.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-collapsible`
- `.xui-collapsible-content`
- `.xui-collapsible-indicator`
- `.xui-collapsible-trigger`

**数据属性**

_None._

**CSS 变量**

- `--collapsible-trigger-hover-bg`

## Examples

### basic

已发布源码：[`docs/examples/collapsible/basic.tsx`](../examples/collapsible/basic.tsx)。

```tsx
import { Collapsible } from '@xui/react'

export default function CollapsibleBasic() {
  return (
    <div data-testid="example-collapsible-basic">
      <Collapsible.Root defaultOpen>
        <Collapsible.Trigger>
          Details
          <Collapsible.Indicator>+</Collapsible.Indicator>
        </Collapsible.Trigger>
        <Collapsible.Content>Position details and fees.</Collapsible.Content>
      </Collapsible.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [手风琴](./accordion.md) — 可单项或多项展开的折叠列表，用于收纳同级内容。
- [面包屑](./breadcrumb.md) — 以当前页面结尾的语义化链接路径。
- [分页](./pagination.md) — 带省略号、上一页和下一页控件的分页导航。
- [标签页](./tabs.md) — 使用字符串标识和手动或自动激活的标签列表与面板。
