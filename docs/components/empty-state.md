---
name: EmptyState
nameZh: 空状态
slug: empty-state
category: feedback
package: "@xunserver/xui"
importPath: "@xunserver/xui/empty-state"
stability: stable
since: 1.0.0-rc.0
summary: 由标题、描述和操作组成的空结果状态。
parts:
  - name: EmptyState.Root
    props: EmptyStateRootProps
    element: div
  - name: EmptyState.Title
    props: EmptyStateTitleProps
    element: h2
  - name: EmptyState.Description
    props: EmptyStateDescriptionProps
    element: p
  - name: EmptyState.Actions
    props: EmptyStateActionsProps
    element: div
examples:
  - id: basic
    title: 基础用法
    description: 在没有结果时解释原因，并提供一个下一步操作。
  - id: with-icon
    title: 图标与多个操作
    description: 用图标强化空状态，并提供清除筛选和新建两个操作。
  - id: search
    title: 搜索无结果
    description: 说明没有匹配结果，并提供清除筛选的真实操作。
  - id: no-permission
    title: 无权限
    description: 使用无权限文案，不虚构授权操作。
propDefaults: {}
a11y:
  keyboard:
    - keys: Tab
      descriptionZh: 按正常顺序聚焦空状态中的操作。
  notes:
    - 空状态标题应说明结果为空；操作使用普通按钮或链接语义。
theming:
  classes:
    - .x-empty-state
    - .x-empty-state-actions
    - .x-empty-state-description
    - .x-empty-state-title
  dataAttributes: []
  cssVariables:
    - --empty-state-fg
related:
  - alert
  - toast
  - progress
  - spinner
contentLocale: zh-CN
whenToUse:
  - 列表、搜索或数据区域没有结果、需要解释原因时使用。
  - 需要给用户一个明确的下一步（创建、清除筛选、重试）时使用。
  - 需要把空状态与加载状态、错误状态区分开时使用。
notes:
  - 加载中不要用 EmptyState；用 Skeleton 或 Spinner 表达。
  - 请求失败应使用错误提示或 Alert，并说明失败原因。
  - 空状态不是营销位置；文案应简短、直接说明为什么为空。
  - 提供的操作必须真的能解决问题，不要放无效按钮。
keywords:
  - 空状态
  - 无结果
  - 占位
---

## Overview

EmptyState 解释列表、搜索或数据区域为什么为空，并给出一个明确的下一步操作。它把空状态与加载、错误状态区分开。

## Usage

没有结果时使用；加载中用 Skeleton 或 Spinner，请求失败用错误提示或 Alert。

```tsx
import { EmptyState } from '@xunserver/xui'

<EmptyState.Root>
  <EmptyState.Title>No positions</EmptyState.Title>
  <EmptyState.Description>Open a position to begin.</EmptyState.Description>
</EmptyState.Root>
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/empty-state` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
