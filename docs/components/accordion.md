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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
