---
name: Tabs
nameZh: 标签页
slug: tabs
category: navigation
package: "@xunserver/xui"
importPath: "@xunserver/xui/tabs"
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
    description: Overview、Orders、Settings 三个标签，选中态使用细下划线标记。
  - id: manual
    title: 手动激活
    description: 方向键只移动焦点，按 Enter/Space 才切换面板。
  - id: states
    title: 状态对照
    description: 选中、未选中、禁用与无默认选中值的行为。
  - id: controlled
    title: 受控切换
    description: 由外部状态驱动当前标签，并在重复点击当前项时保持稳定。
  - id: vertical
    title: 纵向标签
    description: 在 200px 详情列中使用纵向标签，选中标记随方向适配。
  - id: many
    title: 多标签与窄容器
    description: 10 个标签和长英文标签在窄容器内滚动，不挤压正文。
propDefaults: {}
a11y:
  keyboard:
    - keys: Arrow keys
      descriptionZh: 在标签之间移动焦点。
    - keys: Enter / Space
      descriptionZh: 在手动激活模式下切换面板。
    - keys: Home / End
      descriptionZh: 移动到第一个或最后一个标签。
  notes:
    - 标签与面板通过稳定的字符串值关联；手动激活模式不会在焦点移动时切换内容。
theming:
  classes:
    - .x-tabs
    - .x-tabs-content
    - .x-tabs-list
    - .x-tabs-trigger
  dataAttributes:
    - data-state
    - data-disabled
    - data-orientation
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

标签行使用 `--x-nav-row-height`，与 Panel.Header 共享同一文字轴。选中态是文字权重加一条细下划线（纵向时为起始侧细线），hover 只使用轻微中性背景；焦点环与选中标记彼此独立，切换不会改变行高或相邻标签宽度。

## Usage

用字符串值把标签与面板关联。需要手动激活时使用 `activationMode="manual"`。

标签较多或容器较窄时，标签条在自身范围内横向滚动，正文不会被挤压，也不需要新增溢出菜单 API。

```tsx
import { Tabs } from '@xunserver/xui'

<Tabs.Root defaultValue="overview">
  <Tabs.List><Tabs.Trigger value="overview">Overview</Tabs.Trigger></Tabs.List>
  <Tabs.Content value="overview">Positions</Tabs.Content>
</Tabs.Root>
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/tabs` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
