---
name: "Table"
slug: "table"
category: "data"
package: "@xui/react"
importPath: "@xui/react/table"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Semantic HTML table with caption, sections, and row headers."
parts:
  - name: "Table.Root"
    props: "TableRootProps"
    element: "table"
  - name: "Table.Header"
    props: "TableHeaderProps"
    element: "thead"
  - name: "Table.Body"
    props: "TableBodyProps"
    element: "tbody"
  - name: "Table.Footer"
    props: "TableFooterProps"
    element: "tfoot"
  - name: "Table.Row"
    props: "TableRowProps"
    element: "tr"
  - name: "Table.Head"
    props: "TableHeadProps"
    element: "th"
  - name: "Table.Cell"
    props: "TableCellProps"
    element: "td"
  - name: "Table.Caption"
    props: "TableCaptionProps"
    element: "caption"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Native table navigation; interactive cells keep their own focus behavior."
  notes:
    - "Table is a semantic, non-virtualized HTML table. DataGrid is a separate package for large interactive datasets."
theming:
  classes:
    - ".xui-table"
    - ".xui-table-body"
    - ".xui-table-caption"
    - ".xui-table-cell"
    - ".xui-table-footer"
    - ".xui-table-head"
    - ".xui-table-header"
    - ".xui-table-row"
  dataAttributes: []
  cssVariables:
    - "--table-header-bg"
    - "--table-row-hover-bg"
related: []
---

## Overview

Table renders semantic HTML table markup. It has no virtualization, sorting, or selection; DataGrid owns those.

## Usage

```tsx
import { Table } from '@xui/react'

<Table.Root>
  <Table.Caption>Positions</Table.Caption>
  <Table.Header><Table.Row><Table.Head>Symbol</Table.Head></Table.Row></Table.Header>
  <Table.Body><Table.Row><Table.Cell>AAPL</Table.Cell></Table.Row></Table.Body>
</Table.Root>
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/table`. Only components that own browser state need a client boundary.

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
