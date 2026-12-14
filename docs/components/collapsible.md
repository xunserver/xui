---
name: Collapsible
nameZh: 折叠面板
slug: collapsible
category: navigation
package: "@xunserver/xui"
importPath: "@xunserver/xui/collapsible"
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
    description: 默认收起的「高级选项」，展开后显示 3 个 Field。
  - id: keep-mounted
    title: 保留挂载
    description: keepMounted 让输入值在关闭后仍然保留。
  - id: independent
    title: 面板内多个独立区域
    description: 同一个 Panel 中的三个 Collapsible 各自展开，互不互斥。
propDefaults: {}
a11y:
  keyboard:
    - keys: Enter / Space
      descriptionZh: 展开或收起区域。
  notes:
    - 触发器通过 aria-expanded 和 aria-controls 与区域关联。
theming:
  classes:
    - .x-collapsible
    - .x-collapsible-content
    - .x-collapsible-indicator
    - .x-collapsible-trigger
  dataAttributes:
    - data-state
    - data-disabled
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
propsZh:
  open: 受控的展开状态。
  defaultOpen: 非受控用法下的初始展开状态。
  onOpenChange: 展开状态变化时返回下一个状态。
  keepMounted: 关闭时仍保持内容挂载，保留内部状态。
---

## Overview

Collapsible 管理一个触发器与一块内容之间的单项展开/收起关系。关闭时可以用 `keepMounted` 保留内容及其内部状态。

触发器是整行点击目标，使用与 Accordion 相同的 `--x-nav-row-height`、13px medium 文字和右侧指示器。单独使用时不会强制添加分组边框或卡片；内容区域的显隐由 `aria-expanded` 与 `hidden` 属性决定。

## Usage

内容默认收起、但用户需要时能原地展开时使用；多个面板成组时用 Accordion。

```tsx
import { Collapsible } from '@xunserver/xui'

<Collapsible.Root defaultOpen>
  <Collapsible.Trigger>Details</Collapsible.Trigger>
  <Collapsible.Content>Position details</Collapsible.Content>
</Collapsible.Root>
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/collapsible` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
