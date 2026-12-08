---
name: Accordion
nameZh: 手风琴
slug: accordion
category: navigation
package: "@xui/react"
importPath: "@xui/react/accordion"
stability: stable
since: 1.0.0-rc.0
summary: 可单项或多项展开的折叠列表，用于收纳同级内容。
parts:
  - name: Accordion.Root (single)
    props: AccordionSingleRootProps
    element: div
  - name: Accordion.Root (multiple)
    props: AccordionMultipleRootProps
    element: div
  - name: Accordion.Item
    props: AccordionItemProps
    element: div
  - name: Accordion.Header
    props: AccordionHeaderProps
    element: h3
  - name: Accordion.Trigger
    props: AccordionTriggerProps
    element: button
  - name: Accordion.Indicator
    props: AccordionIndicatorProps
    element: span
  - name: Accordion.Content
    props: AccordionContentProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 单开手风琴：一次只展开一个面板，适合设置项或分组说明。
  - id: multiple
    title: 多项展开
    description: 多开模式：允许同时展开多个面板，便于对照阅读。
propDefaults: {}
a11y:
  keyboard:
    - keys: Enter / Space
      descriptionZh: 展开或收起当前面板。
    - keys: 方向键
      descriptionZh: 在面板标题之间移动焦点。
  notes:
    - 标题按钮通过 aria-expanded 暴露展开状态；面板与标题保持关联。
theming:
  classes:
    - .xui-accordion
    - .xui-accordion-content
    - .xui-accordion-header
    - .xui-accordion-indicator
    - .xui-accordion-item
    - .xui-accordion-trigger
  dataAttributes: []
  cssVariables:
    - --accordion-bg
    - --accordion-trigger-hover-bg
related:
  - tabs
  - collapsible
  - breadcrumb
  - pagination
contentLocale: zh-CN
whenToUse:
  - 需要把多组同级内容收进一个区域、让用户按需展开时使用。
  - 标题足以说明内容、用户不需要同时看到全部细节时使用。
  - 需要在单开（一次只展开一个）和多开之间切换时使用 selectionMode。
notes:
  - 单开模式默认允许再次点击已展开项收起全部面板；不希望收起时设置 allowCollapse。
  - 手风琴适合内容分组，不适合页面级导航；导航请用 Tabs 或侧边导航。
  - 面板内容较重时考虑 keepMounted，避免每次展开都重新挂载。
  - 与 Collapsible 的区别：Collapsible 是单个折叠区域，Accordion 管理一组互斥或独立的面板。
keywords:
  - 手风琴
  - 折叠
  - 展开
  - accordion
  - collapse
  - disclosure
propsZh:
  selectionMode: 单开或多开模式；单开时一次只展开一个面板。
  allowCollapse: 单开模式下是否允许再次点击已展开项，使所有面板收起。
  defaultValue: 非受控用法下初始展开的面板值。
  value: 受控展开的面板值；单开时是一个值，多开时是值数组。
  onValueChange: 展开项变化时返回下一个值。
---

## Overview

Accordion 把一组同级内容收进可展开的面板。单开模式一次只展开一个面板，多开模式允许同时展开多个；`selectionMode` 决定模式，单开模式下 `allowCollapse` 决定是否允许全部收起。

## Usage

需要把设置项、说明或分组内容收纳起来时，用标题承载摘要，让用户按需展开。

```tsx
import { Accordion } from '@xui/react'

<Accordion.Root selectionMode="single" defaultValue="shipping">
  <Accordion.Item value="shipping">
    <Accordion.Header><Accordion.Trigger>Shipping</Accordion.Trigger></Accordion.Header>
    <Accordion.Content>Ships today.</Accordion.Content>
  </Accordion.Item>
</Accordion.Root>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/accordion` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## Props

### `Accordion.Root (single)`

属性类型：`AccordionSingleRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `selectionMode` | 单开或多开模式；单开时一次只展开一个面板。 | `'single'` | — |
| `allowCollapse` | 单开模式下是否允许再次点击已展开项，使所有面板收起。 | `boolean` | — |
| `value` | 受控展开的面板值；单开时是一个值，多开时是值数组。 | `string` | — |
| `defaultValue` | 非受控用法下初始展开的面板值。 | `string` | — |
| `onValueChange` | 展开项变化时返回下一个值。 | `((value: string) => void)` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `orientation` | 组件的布局方向。 | `'horizontal' \| 'vertical'` | — |
| `className` | 追加到元素上的类名。 | `string` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Accordion.Root (multiple)`

属性类型：`AccordionMultipleRootProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `selectionMode` | 单开或多开模式；单开时一次只展开一个面板。 | `'multiple'` | — |
| `value` | 受控展开的面板值；单开时是一个值，多开时是值数组。 | `string[]` | — |
| `defaultValue` | 非受控用法下初始展开的面板值。 | `string[]` | — |
| `onValueChange` | 展开项变化时返回下一个值。 | `((value: string[]) => void)` | — |
| `disabled` | 禁用控件并阻止交互。 | `boolean` | — |
| `orientation` | 组件的布局方向。 | `'horizontal' \| 'vertical'` | — |
| `className` | 追加到元素上的类名。 | `string` | — |
| `children` | 组件内部渲染的子内容。 | `ReactNode` | — |

### `Accordion.Item`

属性类型：`AccordionItemProps`。渲染为 `<div>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 受控展开的面板值；单开时是一个值，多开时是值数组。 | `string` | — |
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

- **Enter / Space**：展开或收起当前面板。
- **方向键**：在面板标题之间移动焦点。

**语义说明**

- 标题按钮通过 aria-expanded 暴露展开状态；面板与标题保持关联。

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

### 基础用法

单开手风琴：一次只展开一个面板，适合设置项或分组说明。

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

### 多项展开

多开模式：允许同时展开多个面板，便于对照阅读。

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
