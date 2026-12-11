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
propDefaults: {}
a11y:
  keyboard:
    - keys: Native table navigation
      description: Use the browser table and link keyboard behavior.
  notes:
    - Headers use the correct scope; provide a title through Table.Caption.
theming:
  classes:
    - .xui-table
    - .xui-table-body
    - .xui-table-caption
    - .xui-table-cell
    - .xui-table-footer
    - .xui-table-head
    - .xui-table-header
    - .xui-table-row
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
  - For horizontal scrolling, wrap the Table in a controlled scroll container and keep the semantic structure.
keywords:
  - table
  - semantic
  - rows
---

## Overview

Table renders semantic HTML table markup. It has no virtualization, sorting, or selection; DataGrid owns those.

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

### `Table.Root`

Props type: `TableRootProps`. Renders `<table>`.

No component-specific props. It accepts the native props listed below.

#### Native `<table>` props

| Prop | Notes |
| --- | --- |
| `className` | Additional class names. |
| `children` | Element children. |

### `Table.Header`

Props type: `TableHeaderProps`. Renders `<thead>`.

No component-specific props. It accepts the native props listed below.

#### Native `<thead>` props

| Prop | Notes |
| --- | --- |
| `className` | Additional class names. |
| `children` | Element children. |

### `Table.Body`

Props type: `TableBodyProps`. Renders `<tbody>`.

No component-specific props. It accepts the native props listed below.

#### Native `<tbody>` props

| Prop | Notes |
| --- | --- |
| `className` | Additional class names. |
| `children` | Element children. |

### `Table.Footer`

Props type: `TableFooterProps`. Renders `<tfoot>`.

No component-specific props. It accepts the native props listed below.

#### Native `<tfoot>` props

| Prop | Notes |
| --- | --- |
| `className` | Additional class names. |
| `children` | Element children. |

### `Table.Row`

Props type: `TableRowProps`. Renders `<tr>`.

No component-specific props. It accepts the native props listed below.

#### Native `<tr>` props

| Prop | Notes |
| --- | --- |
| `className` | Additional class names. |
| `children` | Element children. |

### `Table.Head`

Props type: `TableHeadProps`. Renders `<th>`.

No component-specific props. It accepts the native props listed below.

#### Native `<th>` props

| Prop | Notes |
| --- | --- |
| `scope` | Table header scope. |
| `colSpan` | Number of spanned columns. |
| `rowSpan` | Number of spanned rows. |
| `className` | Additional class names. |
| `children` | Element children. |

### `Table.Cell`

Props type: `TableCellProps`. Renders `<td>`.

No component-specific props. It accepts the native props listed below.

#### Native `<td>` props

| Prop | Notes |
| --- | --- |
| `colSpan` | Number of spanned columns. |
| `rowSpan` | Number of spanned rows. |
| `className` | Additional class names. |
| `children` | Element children. |

### `Table.Caption`

Props type: `TableCaptionProps`. Renders `<caption>`.

No component-specific props. It accepts the native props listed below.

#### Native `<caption>` props

| Prop | Notes |
| --- | --- |
| `className` | Additional class names. |
| `children` | Element children. |

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Native table navigation**: Use the browser table and link keyboard behavior.

**Notes**

- Headers use the correct scope; provide a title through Table.Caption.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-table`
- `.xui-table-body`
- `.xui-table-caption`
- `.xui-table-cell`
- `.xui-table-footer`
- `.xui-table-head`
- `.xui-table-header`
- `.xui-table-row`

**Data attributes**

_None._

**CSS variables**

- `--table-header-bg`
- `--table-row-hover-bg`

## Examples

### Basic usage

A basic table with a caption, column headers, and row headers.

Published source: [`docs/examples/table/basic.tsx`](../examples/table/basic.tsx).

```tsx
import { Table } from '@xunserver/xui'

export default function TableBasic() {
  return (
    <div data-testid="example-table-basic">
      <Table.Root>
        <Table.Caption>Positions</Table.Caption>
        <Table.Header>
          <Table.Row>
            <Table.Head scope="col">Symbol</Table.Head>
            <Table.Head scope="col">Quantity</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Head scope="row">AAPL</Table.Head>
            <Table.Cell>10</Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Head scope="row">NVDA</Table.Head>
            <Table.Cell>4</Table.Cell>
          </Table.Row>
        </Table.Body>
        <Table.Footer>
          <Table.Row>
            <Table.Cell>Total</Table.Cell>
            <Table.Cell>14</Table.Cell>
          </Table.Row>
        </Table.Footer>
      </Table.Root>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

_None._
