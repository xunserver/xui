---
name: Accordion
nameZh: 手风琴
slug: accordion
category: navigation
package: "@xunserver/xui"
importPath: "@xunserver/xui/accordion"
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
    description: 单开手风琴：三个同级设置区，使用薄分隔线而非独立卡片。
  - id: multiple
    title: 多项展开
    description: 多开模式：允许同时展开多个面板，便于对照阅读。
  - id: states
    title: 状态对照
    description: 打开、关闭、禁用与 allowCollapse 收起行为。
  - id: settings
    title: 设置内容
    description: 面板内组合 Field、Input、Textarea 与 Switch，标题与指示器保持稳定。
  - id: dense
    title: 窄容器与长内容
    description: 10 个分组、长标题和长正文在 320px 的 Panel 内独立滚动。
propDefaults: {}
a11y:
  keyboard:
    - keys: Enter / Space
      descriptionZh: 展开或收起当前面板。
    - keys: Arrow keys
      descriptionZh: 在面板标题之间移动焦点。
  notes:
    - 标题按钮通过 aria-expanded 暴露展开状态；面板与标题保持关联。
theming:
  classes:
    - .x-accordion
    - .x-accordion-content
    - .x-accordion-header
    - .x-accordion-indicator
    - .x-accordion-item
    - .x-accordion-trigger
  dataAttributes:
    - data-state
    - data-disabled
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
  - Accordion 没有 keepMounted API；关闭会卸载内容。需要保留输入状态时，由应用提升并控制字段状态。
  - 与 Collapsible 的区别：Collapsible 是单个折叠区域，Accordion 管理一组互斥或独立的面板。
keywords:
  - 手风琴
  - 折叠
  - 展开
propsZh:
  selectionMode: 单开或多开模式；单开时一次只展开一个面板。
  allowCollapse: 单开模式下是否允许再次点击已展开项，使所有面板收起。
  defaultValue: 非受控用法下初始展开的面板值。
  value: 受控展开的面板值；单开时是一个值，多开时是值数组。
  onValueChange: 展开项变化时返回下一个值。
---

## Overview

Accordion 把一组同级内容收进可展开的面板。单开模式一次只展开一个面板，多开模式允许同时展开多个；`selectionMode` 决定模式，单开模式下 `allowCollapse` 决定是否允许全部收起。

分组本身是一组共享表面的行：标题行使用 `--x-nav-row-height`、13px medium 文字，行之间用 1px 装饰分隔线，不再把整组画成带边框和圆角的卡片。指示器随展开旋转，但 `aria-expanded` 才是语义来源。

## Usage

需要把设置项、说明或分组内容收纳起来时，用标题承载摘要，让用户按需展开。

```tsx
import { Accordion } from '@xunserver/xui'

<Accordion.Root selectionMode="single" defaultValue="shipping">
  <Accordion.Item value="shipping">
    <Accordion.Header><Accordion.Trigger>Shipping</Accordion.Trigger></Accordion.Header>
    <Accordion.Content>Ships today.</Accordion.Content>
  </Accordion.Item>
</Accordion.Root>
```

内容较重时可以把 Accordion 放进 Panel.Body，由 Panel 提供唯一的滚动区域。

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/accordion` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
