---
name: DescriptionList
nameZh: 描述列表
slug: description-list
category: display
package: "@xunserver/xui"
importPath: "@xunserver/xui/description-list"
stability: stable
since: 1.0.0-rc.0
summary: 语义化的术语与描述配对列表。
parts:
  - name: DescriptionList.Root
    props: DescriptionListRootProps
    element: dl
  - name: DescriptionList.Term
    props: DescriptionListTermProps
    element: dt
  - name: DescriptionList.Description
    props: DescriptionListDescriptionProps
    element: dd
examples:
  - id: basic
    title: 基础用法
    description: 展示一组术语与描述配对的只读信息。
  - id: detail
    title: 详情键值
    description: 八组详情，包含 Badge、Kbd、链接、长 ID 和空值。
propDefaults: {}
a11y:
  keyboard:
    - keys: Not focusable
      descriptionZh: 描述列表本身不进入 Tab 顺序。
  notes:
    - 使用原生 dl/dt/dd 结构，让读屏器正确关联术语与描述。
theming:
  classes:
    - .x-description-list
    - .x-description-list-description
    - .x-description-list-term
  dataAttributes: []
  cssVariables:
    - --description-list-term-fg
related:
  - badge
  - avatar
  - card
  - kbd
contentLocale: zh-CN
whenToUse:
  - 需要展示只读的术语与值配对（如订单摘要、账户信息）时使用。
  - 需要语义化的 dl/dt/dd 结构而不是表格时使用。
  - 需要在详情面板或卡片中排列多组键值时使用。
notes:
  - DescriptionList 是只读展示，不承载输入或编辑。
  - 需要可排序、可比较的多列数据时用 Table；需要批量数据时用 DataGrid。
  - 术语与描述必须一一对应，不要用空 dd 占位。
  - term 使用 12px muted foreground，description 使用 13px foreground；值可以组合 Badge、Kbd 和链接。
  - 宽详情区保持两列对齐，窄区自然堆叠；布局仍由外部容器控制，不要把 DescriptionList 当作网格系统。
keywords:
  - 描述列表
  - 键值
  - 详情
---

## Overview

DescriptionList 用语义化的 `dl`、`dt`、`dd` 展示只读的术语与描述配对。term 为 12px muted foreground，description 为 13px foreground；宽区两列对齐，窄区自然堆叠，适合订单摘要、账户信息等键值场景。

## Usage

需要只读的键值展示时使用；可排序、可比较的多列数据用 Table。

```tsx
import { DescriptionList } from '@xunserver/xui'

<DescriptionList.Root>
  <DescriptionList.Term>Symbol</DescriptionList.Term>
  <DescriptionList.Description>AAPL</DescriptionList.Description>
</DescriptionList.Root>
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/description-list` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
