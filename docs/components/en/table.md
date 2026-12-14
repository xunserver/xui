---
name: Table
slug: table
category: data
package: "@xunserver/xui"
importPath: "@xunserver/xui/table"
stability: stable
since: 1.0.0-rc.0
summary: Semantic HTML table with caption, sections, and row headers.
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
    title: Basic usage
    description: A basic table with a caption, column headers, and row headers.
  - id: wide
    title: Wide table
    description: Six strategy columns, right-aligned numbers, and a footer summary.
propDefaults: {}
a11y:
  keyboard:
    - keys: Native table navigation
      description: Use the browser table and link keyboard behavior.
  notes:
    - Headers use the correct scope; provide a title through Table.Caption.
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
whenToUse:
  - Use for structured data with a limited number of rows that needs semantic headers.
  - Use when screen readers must understand column headers, row headers, and a caption.
  - Use when the dataset can render at once or the application paginates it.
notes:
  - Use DataGrid for large datasets, fixed row heights, and virtual scrolling; Table does not virtualize.
  - Table does not own sorting, filtering, or selection state; the application implements those.
  - Every data column should have a header; do not use Table for layout.
  - Headers and short rows are 28/32/36px (`--x-table-row-height`), and cells use 8/10/12px inline padding (`--x-cell-padding-inline`).
  - Numeric alignment is applied by the application with right alignment and tabular numerals; the component adds no alignment API.
  - For horizontal scrolling, wrap the Table in a controlled scroll container and keep the semantic structure.
keywords:
  - table
  - semantic
  - rows
---

## Overview

Table renders semantic HTML table markup with a continuous surface, fine horizontal dividers, 12px medium headers, and 13px body text. It has no virtualization, sorting, or selection; DataGrid owns those.

## Usage

```tsx
import { Table } from '@xunserver/xui'

<Table.Root>
  <Table.Caption>Positions</Table.Caption>
  <Table.Header><Table.Row><Table.Head>Symbol</Table.Head></Table.Row></Table.Header>
  <Table.Body><Table.Row><Table.Cell>AAPL</Table.Cell></Table.Row></Table.Body>
</Table.Root>
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/table`. Only components that own browser state need a client boundary.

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
