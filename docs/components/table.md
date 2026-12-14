---
name: Table
nameZh: 表格
slug: table
category: data
package: "@xunserver/xui"
importPath: "@xunserver/xui/table"
stability: stable
since: 1.0.0-rc.0
summary: 带标题、分区和行表头的语义化 HTML 表格。
parts:
  - name: Table.Root
    props: TableRootProps
    element: table
  - name: Table.Header
    props: TableHeaderProps
    element: thead
  - name: Table.Body
    props: TableBodyProps
    element: tbody
  - name: Table.Footer
    props: TableFooterProps
    element: tfoot
  - name: Table.Row
    props: TableRowProps
    element: tr
  - name: Table.Head
    props: TableHeadProps
    element: th
  - name: Table.Cell
    props: TableCellProps
    element: td
  - name: Table.Caption
    props: TableCaptionProps
    element: caption
examples:
  - id: basic
    title: 基础用法
    description: 带标题、表头和行表头的基础数据表。
  - id: wide
    title: 宽表格
    description: 六列策略数据、数值右对齐和页脚汇总行。
propDefaults: {}
a11y:
  keyboard:
    - keys: Native table navigation
      descriptionZh: 使用浏览器的表格与链接键盘行为。
  notes:
    - 表头使用正确的 scope；标题通过 Table.Caption 提供。
theming:
  classes:
    - .x-table
    - .x-table-body
    - .x-table-caption
    - .x-table-cell
    - .x-table-footer
    - .x-table-head
    - .x-table-header
    - .x-table-row
  dataAttributes: []
  cssVariables:
    - --table-header-bg
    - --table-row-hover-bg
related: []
contentLocale: zh-CN
whenToUse:
  - 展示结构化、行数有限、需要语义化表头和行的数据时使用。
  - 需要屏幕阅读器正确理解列头、行头和标题时使用。
  - 数据量适合一次渲染或由应用自行分页时使用。
notes:
  - 大数据集、固定行高和虚拟滚动场景用 DataGrid；Table 不做虚拟化。
  - Table 不负责排序、筛选或选择状态；这些由应用自己实现。
  - 每个数据列都应有表头；纯布局不要用 Table。
  - 表头与短行为 28/32/36px（`--x-table-row-height`），单元格水平内边距为 8/10/12px（`--x-cell-padding-inline`）。
  - 数值列由应用添加右对齐与 tabular-nums；组件不新增对齐 API。
  - 需要横向滚动时把 Table 放在受控的滚动容器中，并保留语义结构。
keywords:
  - 表格
  - 数据表
  - 表头
propsZh: {}
---

## Overview

Table 渲染语义化的 HTML 表格结构。它使用连续表面和细水平分隔线，表头 12px medium、正文 13px；不提供虚拟化、排序或选择，这些属于 DataGrid 或应用自身。

## Usage

Table 保持语义化表格结构；表头应使用正确的 scope。

```tsx
import { Table } from '@xunserver/xui'

<Table.Root>
  <Table.Caption>Positions</Table.Caption>
  <Table.Header><Table.Row><Table.Head>Symbol</Table.Head></Table.Row></Table.Header>
  <Table.Body><Table.Row><Table.Cell>AAPL</Table.Cell></Table.Row></Table.Body>
</Table.Root>
```

Server-safe: 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/table` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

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
