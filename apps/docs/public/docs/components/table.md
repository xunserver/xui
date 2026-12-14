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

## 概述
Table 渲染语义化的 HTML 表格结构。它使用连续表面和细水平分隔线，表头 12px medium、正文 13px；不提供虚拟化、排序或选择，这些属于 DataGrid 或应用自身。

## 用法
Table 保持语义化表格结构；表头应使用正确的 scope。

```tsx
import { Table } from '@xunserver/xui'

<Table.Root>
  <Table.Caption>Positions</Table.Caption>
  <Table.Header><Table.Row><Table.Head>Symbol</Table.Head></Table.Row></Table.Header>
  <Table.Body><Table.Row><Table.Cell>AAPL</Table.Cell></Table.Row></Table.Body>
</Table.Root>
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/table` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `Table.Root`

属性类型：`TableRootProps`。渲染为 `<table>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<table>` 属性

| 参数 | 说明 |
| --- | --- |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Table.Header`

属性类型：`TableHeaderProps`。渲染为 `<thead>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<thead>` 属性

| 参数 | 说明 |
| --- | --- |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Table.Body`

属性类型：`TableBodyProps`。渲染为 `<tbody>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<tbody>` 属性

| 参数 | 说明 |
| --- | --- |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Table.Footer`

属性类型：`TableFooterProps`。渲染为 `<tfoot>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<tfoot>` 属性

| 参数 | 说明 |
| --- | --- |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Table.Row`

属性类型：`TableRowProps`。渲染为 `<tr>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<tr>` 属性

| 参数 | 说明 |
| --- | --- |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Table.Head`

属性类型：`TableHeadProps`。渲染为 `<th>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<th>` 属性

| 参数 | 说明 |
| --- | --- |
| `scope` | 表头作用范围。 |
| `colSpan` | 跨列数。 |
| `rowSpan` | 跨行数。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Table.Cell`

属性类型：`TableCellProps`。渲染为 `<td>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<td>` 属性

| 参数 | 说明 |
| --- | --- |
| `colSpan` | 跨列数。 |
| `rowSpan` | 跨行数。 |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

### `Table.Caption`

属性类型：`TableCaptionProps`。渲染为 `<caption>`。

没有组件专属属性，只接受下方列出的原生属性。

#### 原生 `<caption>` 属性

| 参数 | 说明 |
| --- | --- |
| `className` | 追加的类名。 |
| `children` | 元素子内容。 |

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Native table navigation**：使用浏览器的表格与链接键盘行为。

**语义说明**

- 表头使用正确的 scope；标题通过 Table.Caption 提供。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-table`
- `.x-table-body`
- `.x-table-caption`
- `.x-table-cell`
- `.x-table-footer`
- `.x-table-head`
- `.x-table-header`
- `.x-table-row`

**数据属性**

_None._

**CSS 变量**

- `--table-header-bg`
- `--table-row-hover-bg`

## 示例
### 基础用法

带标题、表头和行表头的基础数据表。

已发布源码：[`docs/examples/table/basic.tsx`](../examples/table/basic.tsx)。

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

### 宽表格

六列策略数据、数值右对齐和页脚汇总行。

已发布源码：[`docs/examples/table/wide.tsx`](../examples/table/wide.tsx)。

```tsx
import { Table } from '@xunserver/xui'

const numeric = { textAlign: 'right', fontVariantNumeric: 'tabular-nums' } as const

const rows = [
  ['Mean Reversion', 'STR-001', 'Running', '120', '12.34', '+1,480.80'],
  ['Momentum', 'STR-002', 'Draft', '0', '—', '0.00'],
  ['Spread Monitor', 'STR-003', 'Failed', '30', '105.20', '−3,156.00'],
] as const

export default function TableWide() {
  return (
    <div data-testid="example-table-wide" style={{ overflowX: 'auto' }}>
      <Table.Root style={{ minWidth: 720 }}>
        <Table.Caption>Strategies</Table.Caption>
        <Table.Header>
          <Table.Row>
            <Table.Head scope="col">Name</Table.Head>
            <Table.Head scope="col">ID</Table.Head>
            <Table.Head scope="col">Status</Table.Head>
            <Table.Head scope="col" style={numeric}>
              Quantity
            </Table.Head>
            <Table.Head scope="col" style={numeric}>
              Price
            </Table.Head>
            <Table.Head scope="col" style={numeric}>
              Amount
            </Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {rows.map((row) => (
            <Table.Row key={row[1]}>
              <Table.Head scope="row">{row[0]}</Table.Head>
              <Table.Cell>{row[1]}</Table.Cell>
              <Table.Cell>{row[2]}</Table.Cell>
              <Table.Cell style={numeric}>{row[3]}</Table.Cell>
              <Table.Cell style={numeric}>{row[4]}</Table.Cell>
              <Table.Cell style={numeric}>{row[5]}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
        <Table.Footer>
          <Table.Row>
            <Table.Cell colSpan={3}>Total</Table.Cell>
            <Table.Cell style={numeric}>150</Table.Cell>
            <Table.Cell style={numeric}>—</Table.Cell>
            <Table.Cell style={numeric}>−1,675.20</Table.Cell>
          </Table.Row>
        </Table.Footer>
      </Table.Root>
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

_无。_
