---
name: "Accordion"
nameZh: "手风琴"
slug: "accordion"
category: "navigation"
package: "@xui/react"
importPath: "@xui/react/accordion"
stability: "stable"
since: "1.0.0-rc.0"
summary: "可单项或多项展开的折叠列表，用于收纳同级内容。"
parts:
  - name: "Accordion.Root (single)"
    props: "AccordionSingleRootProps"
    element: "div"
  - name: "Accordion.Root (multiple)"
    props: "AccordionMultipleRootProps"
    element: "div"
  - name: "Accordion.Item"
    props: "AccordionItemProps"
    element: "div"
  - name: "Accordion.Header"
    props: "AccordionHeaderProps"
    element: "h3"
  - name: "Accordion.Trigger"
    props: "AccordionTriggerProps"
    element: "button"
  - name: "Accordion.Indicator"
    props: "AccordionIndicatorProps"
    element: "span"
  - name: "Accordion.Content"
    props: "AccordionContentProps"
    element: "div"
examples:
  - id: "basic"
  - id: "multiple"
propDefaults: {}
a11y:
  keyboard:
    - "Enter and Space expand; Arrow keys move between headers."
  notes:
    - "selectionMode chooses single or multiple. Single mode can allow collapse."
theming:
  classes:
    - ".xui-accordion"
    - ".xui-accordion-content"
    - ".xui-accordion-header"
    - ".xui-accordion-indicator"
    - ".xui-accordion-item"
    - ".xui-accordion-trigger"
  dataAttributes: []
  cssVariables:
    - "--accordion-bg"
    - "--accordion-trigger-hover-bg"
related:
  - "tabs"
  - "collapsible"
  - "breadcrumb"
  - "pagination"
---

## Overview

Accordion expands one or more sections. `selectionMode` is required so the value type is explicit.

## Usage

```tsx
import { Accordion } from '@xui/react'

<Accordion.Root selectionMode="single" defaultValue="shipping">
  <Accordion.Item value="shipping">
    <Accordion.Header><Accordion.Trigger>Shipping</Accordion.Trigger></Accordion.Header>
    <Accordion.Content>Ships today.</Accordion.Content>
  </Accordion.Item>
</Accordion.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/accordion`. Only components that own browser state need a client boundary.

## Props

### `Accordion.Root (single)`

属性类型：`AccordionSingleRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `selectionMode` | 行选择模式：none、single 或 multiple。 | `'single'` | — |
| `allowCollapse` | 是否允许再次点击已展开项，使所有面板都收起。 | `boolean` | — |
| `value` | 当前值。 | `string` | — |
| `defaultValue` | 非受控用法下的初始值。 | `string` | — |
| `onValueChange` | 选中值变化时返回下一个值。 | `((value: string) => void)` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `orientation` | 组件的布局方向。 | `'horizontal' \| 'vertical'` | — |
| `className` | 追加到元素上的类名。 | `string` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Accordion.Root (multiple)`

属性类型：`AccordionMultipleRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `selectionMode` | 行选择模式：none、single 或 multiple。 | `'multiple'` | — |
| `value` | 当前值。 | `string[]` | — |
| `defaultValue` | 非受控用法下的初始值。 | `string[]` | — |
| `onValueChange` | 选中值变化时返回下一个值。 | `((value: string[]) => void)` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `orientation` | 组件的布局方向。 | `'horizontal' \| 'vertical'` | — |
| `className` | 追加到元素上的类名。 | `string` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Accordion.Item`

属性类型：`AccordionItemProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 当前值。 | `string` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |

同时接受原生 `<div>` 属性：`id`、`className`、`style`、`role`、`onClick`、`children`。

### `Accordion.Header`

属性类型：`AccordionHeaderProps`。渲染为 `<h3>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<h3>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Accordion.Trigger`

属性类型：`AccordionTriggerProps`。渲染为 `<button>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `render` | 用于替代默认元素渲染组件的元素。 | `ReactElement<Record<string, unknown>>` | — |

同时接受原生 `<button>` 属性：`type`、`name`、`value`、`disabled`、`form`、`onClick`、`onFocus`、`onBlur`、`className`、`children`。

### `Accordion.Indicator`

属性类型：`AccordionIndicatorProps`。渲染为 `<span>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<span>` 属性

| 参数 | 说明 |
| --- | --- |
| `id` | 元素 id。 |
| `className` | 追加的类名。 |
| `style` | 内联样式。 |
| `children` | 元素子内容。 |

### `Accordion.Content`

属性类型：`AccordionContentProps`。渲染为 `<div>`。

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

- **Enter and Space expand; Arrow keys move between headers.**：待补充。

**语义说明**

- 待补充。

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**类名**

- `.xui-accordion`
- `.xui-accordion-content`
- `.xui-accordion-header`
- `.xui-accordion-indicator`
- `.xui-accordion-item`
- `.xui-accordion-trigger`

**数据属性**

_None._

**CSS 变量**

- `--accordion-bg`
- `--accordion-trigger-hover-bg`

## Examples

### basic

已发布源码：[`docs/examples/accordion/basic.tsx`](../examples/accordion/basic.tsx)。

```tsx
import { Accordion } from '@xui/react'

export default function AccordionBasic() {
  return (
    <div data-testid="example-accordion-basic">
      <Accordion.Root selectionMode="single" defaultValue="shipping">
        <Accordion.Item value="shipping">
          <Accordion.Header>
            <Accordion.Trigger>
              Shipping
              <Accordion.Indicator>+</Accordion.Indicator>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Ships today.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="returns">
          <Accordion.Header>
            <Accordion.Trigger>Returns</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Thirty-day returns.</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </div>
  )
}
```

### multiple

已发布源码：[`docs/examples/accordion/multiple.tsx`](../examples/accordion/multiple.tsx)。

```tsx
import { Accordion } from '@xui/react'

export default function AccordionMultiple() {
  return (
    <div data-testid="example-accordion-multiple">
      <Accordion.Root selectionMode="multiple" defaultValue={['shipping', 'returns']}>
        <Accordion.Item value="shipping">
          <Accordion.Header>
            <Accordion.Trigger>
              Shipping
              <Accordion.Indicator>+</Accordion.Indicator>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Ships today.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="returns">
          <Accordion.Header>
            <Accordion.Trigger>Returns</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Thirty-day returns.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="fees">
          <Accordion.Header>
            <Accordion.Trigger>Fees</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>No account fees.</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [面包屑](./breadcrumb.md) — 以当前页面结尾的语义化链接路径。
- [折叠面板](./collapsible.md) — 带有明确触发器和内容的单项折叠区域。
- [分页](./pagination.md) — 带省略号、上一页和下一页控件的分页导航。
- [标签页](./tabs.md) — 使用字符串标识和手动或自动激活的标签列表与面板。
