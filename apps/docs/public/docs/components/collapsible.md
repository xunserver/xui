---
name: Collapsible
nameZh: 折叠面板
slug: collapsible
category: navigation
package: "@xui/react"
importPath: "@xui/react/collapsible"
stability: stable
since: 1.0.0-rc.0
summary: 带有明确触发器和内容的单项折叠区域。
parts:
  - name: Collapsible.Root
    props: CollapsibleRootProps
    element: div
  - name: Collapsible.Trigger
    props: CollapsibleTriggerProps
    element: button
  - name: Collapsible.Indicator
    props: CollapsibleIndicatorProps
    element: span
  - name: Collapsible.Content
    props: CollapsibleContentProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 用一个触发器展开或收起一段内容。
propDefaults: {}
a11y:
  keyboard:
    - keys: Enter / Space
      descriptionZh: 展开或收起区域。
  notes:
    - 触发器通过 aria-expanded 和 aria-controls 与区域关联。
theming:
  classes:
    - .xui-collapsible
    - .xui-collapsible-content
    - .xui-collapsible-indicator
    - .xui-collapsible-trigger
  dataAttributes: []
  cssVariables:
    - --collapsible-trigger-hover-bg
related:
  - tabs
  - accordion
  - breadcrumb
  - pagination
contentLocale: zh-CN
whenToUse:
  - 需要在一个触发器和一块内容之间建立单项展开/收起关系时使用。
  - 内容默认收起、但用户需要时能原地展开时使用。
  - 需要 keepMounted 让内容关闭时仍保留在 DOM 中时使用。
notes:
  - 多个互斥或成组面板用 Accordion；Collapsible 只管理一个区域。
  - 触发器必须有明确的展开状态，不要只用旋转图标表达。
  - 关闭时若内容包含表单，注意 keepMounted 会保留其状态。
  - 需要模态或浮层时用 Dialog、Drawer 或 Popover，不要用 Collapsible 模拟。
keywords:
  - 折叠面板
  - 展开
  - 收起
  - collapsible
  - disclosure
  - toggle region
propsZh:
  open: 受控的展开状态。
  defaultOpen: 非受控用法下的初始展开状态。
  onOpenChange: 展开状态变化时返回下一个状态。
  keepMounted: 关闭时仍保持内容挂载，保留内部状态。
---

## Overview

Collapsible 管理一个触发器与一块内容之间的单项展开/收起关系。关闭时可以用 `keepMounted` 保留内容及其内部状态。

## Usage

内容默认收起、但用户需要时能原地展开时使用；多个面板成组时用 Accordion。

```tsx
import { Collapsible } from '@xui/react'

<Collapsible.Root defaultOpen>
  <Collapsible.Trigger>Details</Collapsible.Trigger>
  <Collapsible.Content>Position details</Collapsible.Content>
</Collapsible.Root>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/collapsible` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
| `keepMounted` | 关闭时仍保持内容挂载，保留内部状态。 | `boolean` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**键盘**

- **Enter / Space**：展开或收起区域。

**语义说明**

- 触发器通过 aria-expanded 和 aria-controls 与区域关联。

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

### 基础用法

用一个触发器展开或收起一段内容。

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
