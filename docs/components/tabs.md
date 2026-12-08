---
name: Tabs
nameZh: 标签页
slug: tabs
category: navigation
package: "@xui/react"
importPath: "@xui/react/tabs"
stability: stable
since: 1.0.0-rc.0
summary: 使用字符串标识和手动或自动激活的标签列表与面板。
parts:
  - name: Tabs.Root
    props: TabsRootProps
    element: div
  - name: Tabs.List
    props: TabsListProps
    element: div
  - name: Tabs.Trigger
    props: TabsTriggerProps
    element: button
  - name: Tabs.Content
    props: TabsContentProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 三个标签与对应面板，使用字符串值标识。
  - id: manual
    title: 手动激活
    description: 方向键只移动焦点，按 Enter/Space 才切换面板。
propDefaults: {}
a11y:
  keyboard:
    - keys: 方向键
      descriptionZh: 在标签之间移动焦点。
    - keys: Enter / Space
      descriptionZh: 在手动激活模式下切换面板。
    - keys: Home / End
      descriptionZh: 移动到第一个或最后一个标签。
  notes:
    - 标签与面板通过稳定的字符串值关联；手动激活模式不会在焦点移动时切换内容。
theming:
  classes:
    - .xui-tabs
    - .xui-tabs-content
    - .xui-tabs-list
    - .xui-tabs-trigger
  dataAttributes: []
  cssVariables:
    - --tabs-list-bg
    - --tabs-trigger-active-bg
    - --tabs-trigger-fg
related:
  - accordion
  - collapsible
  - breadcrumb
  - pagination
contentLocale: zh-CN
whenToUse:
  - 在同一上下文中切换多个互斥视图，且用户需要快速来回比较时使用。
  - 标签数量适中、标签文字能清楚区分内容时使用。
  - 需要手动激活（键盘移动焦点但不立即切换）以适配重内容面板时使用。
notes:
  - Tabs 不是路由；需要 URL 驱动的页面切换时由应用自己同步路由。
  - 标签值必须是稳定字符串；不要用索引作为身份。
  - 标签过多时应改用侧边导航或 Select，避免横向滚动难以发现。
  - 每个面板都应有明确的标签关联；不要只靠视觉位置。
keywords:
  - 标签页
  - 选项卡
  - 切换
  - tabs
  - tablist
  - panel
propsZh:
  value: 受控的当前标签值。
  defaultValue: 非受控用法下的初始标签值；不提供时没有标签被选中。
  onValueChange: 当前标签变化时返回下一个值。
  orientation: 标签列表的方向。
  activationMode: 焦点移动时自动激活，还是等待 Enter/Space 手动激活。
  wrapFocus: 焦点到达末尾后是否回到第一个标签。
---

## Overview

Tabs 通过字符串值在多个面板之间切换。没有提供 `value` 或 `defaultValue` 时，不会默认选中任何标签。

## Usage

用字符串值把标签与面板关联。需要手动激活时使用 `activationMode="manual"`。

```tsx
import { Tabs } from '@xui/react'

<Tabs.Root defaultValue="overview">
  <Tabs.List><Tabs.Trigger value="overview">Overview</Tabs.Trigger></Tabs.List>
  <Tabs.Content value="overview">Positions</Tabs.Content>
</Tabs.Root>
```

Server-safe: 可以从 `@xui/react` 导入命名空间，或从 `@xui/react/tabs` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
