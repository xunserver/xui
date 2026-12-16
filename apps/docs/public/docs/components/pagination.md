---
name: Pagination
nameZh: 分页
slug: pagination
category: navigation
package: "@xunserver/xui"
importPath: "@xunserver/xui/pagination"
stability: stable
since: 1.0.0-rc.0
summary: 带省略号、上一页和下一页控件的分页导航。
parts:
  - name: Pagination
    props: PaginationProps
    element: nav
examples:
  - id: basic
    title: 基础用法
    description: pageCount=20、当前页 7、siblingCount=1 的受控分页。
  - id: boundaries
    title: 页数边界
    description: 1/2/7/10000 页与 siblingCount=0/1/2 的首页、中间页和末页。
  - id: table
    title: 表格分页
    description: 53 条记录每页 10 条，翻页时表格与分页栏保持稳定。
propDefaults: {}
a11y:
  keyboard:
    - keys: Enter / Space
      descriptionZh: 激活当前页码或上一页/下一页控件。
  notes:
    - 当前页使用 aria-current="page"；每个页码控件都需要可访问名称。
theming:
  classes:
    - .x-pagination
    - .x-pagination-ellipsis
    - .x-pagination-item
    - .x-pagination-link
    - .x-pagination-list
  dataAttributes:
    - data-disabled
    - data-state
  cssVariables:
    - --pagination-active-bg
    - --pagination-bg
related:
  - tabs
  - accordion
  - collapsible
  - breadcrumb
contentLocale: zh-CN
whenToUse:
  - 需要把长列表或表格分成多页、并提供页码跳转时使用。
  - 需要上一页/下一页、省略号和当前页高亮时使用。
  - 需要受控页码并与 URL 或数据请求同步时使用。
notes:
  - Pagination 不负责数据请求；页码变化只通过 onPageChange 通知应用。
  - 页数很多时使用 siblingCount 控制省略策略，避免页码条无限增长。
  - 当前页必须有明确状态，不能只靠颜色区分。
  - 无限滚动或虚拟列表场景不要强行加 Pagination；让 DataGrid 自己管理滚动。
keywords:
  - 分页
  - 页码
  - 上一页
  - 下一页
propsZh:
  page: 受控的当前页码。
  pageCount: 总页数。
  onPageChange: 页码变化时返回下一页。
  siblingCount: 当前页两侧显示的页码链接数量。
---

## 概述
Pagination 提供页码、上一页、下一页和省略号，当前页明确标记。它只通过 `onPageChange` 通知应用，不负责数据请求。

每个控件使用 28px 的标准控制高度（随密度为 28/32/36px）和等宽数字。当前页使用中性填充、较强边界和 600 字重，并通过 `aria-current="page"` 标记，不使用大面积品牌色。上一页/下一页保留既有文本字形，不新增图标运行时。

## 用法
长列表或表格需要分页时使用；无限滚动或虚拟列表由 DataGrid 自己管理。

```tsx
import { Pagination } from '@xunserver/xui'

<Pagination page={3} pageCount={10} onPageChange={() => {}} />
```

服务端安全（Server-safe）： 可以从 `@xunserver/xui` 导入命名空间，或从 `@xunserver/xui/pagination` 导入具名部件。只有自身持有浏览器状态的组件才需要 client boundary。

## 属性
### `Pagination`

属性类型：`PaginationProps`。渲染为 `<nav>`。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `page` | 受控的当前页码。 | `number` | — |
| `pageCount` | 总页数。 | `number` | — |
| `onPageChange` | 页码变化时返回下一页。 | `((page: number) => void)` | — |
| `siblingCount` | 当前页两侧显示的页码链接数量。 | `number` | — |
| `label` | 可见的标签文本。 | `string` | — |
| `previousLabel` | 上一个控件的可访问标签。 | `string` | — |
| `nextLabel` | 下一个控件的可访问标签。 | `string` | — |

同时接受原生 `<nav>` 属性：`aria-label`、`className`、`children`。

## 无障碍
键盘与辅助技术说明由本片段 frontmatter 生成，并渲染在组件页面上。

**键盘**

- **Enter / Space**：激活当前页码或上一页/下一页控件。

**语义说明**

- 当前页使用 aria-current="page"；每个页码控件都需要可访问名称。

## 主题定制
类名、数据属性和 CSS 变量由 frontmatter 生成，并对照构建后的样式表校验。

**类名**

- `.x-pagination`
- `.x-pagination-ellipsis`
- `.x-pagination-item`
- `.x-pagination-link`
- `.x-pagination-list`

**数据属性**

- `data-disabled`
- `data-state`

**CSS 变量**

- `--pagination-active-bg`
- `--pagination-bg`

## 示例
### 基础用法

pageCount=20、当前页 7、siblingCount=1 的受控分页。

已发布源码：[`docs/examples/pagination/basic.tsx`](../examples/pagination/basic.tsx)。

```tsx
import { useState } from 'react'
import { Pagination } from '@xunserver/xui'

export default function PaginationBasic() {
  const [page, setPage] = useState(7)
  return (
    <div data-testid="example-pagination-basic" style={{ display: 'grid', gap: 8 }}>
      <Pagination
        page={page}
        pageCount={20}
        siblingCount={1}
        onPageChange={setPage}
        label="Pagination: basic"
      />
      <p>Showing 121–140 of 398 records</p>
      <p>Current page: {page}</p>
    </div>
  )
}
```

### 页数边界

1/2/7/10000 页与 siblingCount=0/1/2 的首页、中间页和末页。

已发布源码：[`docs/examples/pagination/boundaries.tsx`](../examples/pagination/boundaries.tsx)。

```tsx
import { useState } from 'react'
import { Pagination } from '@xunserver/xui'

function Boundary({ pageCount, siblingCount, start }: { pageCount: number; siblingCount: number; start: number }) {
  const [page, setPage] = useState(start)
  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <small>
        pageCount={pageCount} siblingCount={siblingCount} page={page}
      </small>
      <Pagination
        page={page}
        pageCount={pageCount}
        siblingCount={siblingCount}
        onPageChange={setPage}
        label={`Pagination: pageCount ${pageCount}, siblingCount ${siblingCount}, page ${start}`}
      />
    </div>
  )
}

export default function PaginationBoundaries() {
  return (
    <div data-testid="example-pagination-boundaries" style={{ display: 'grid', gap: 16 }}>
      <Boundary pageCount={1} siblingCount={1} start={1} />
      <Boundary pageCount={2} siblingCount={1} start={1} />
      <Boundary pageCount={7} siblingCount={0} start={4} />
      <Boundary pageCount={7} siblingCount={2} start={4} />
      <Boundary pageCount={10000} siblingCount={1} start={500} />
      <Boundary pageCount={0} siblingCount={1} start={1} />
    </div>
  )
}
```

### 表格分页

53 条记录每页 10 条，翻页时表格与分页栏保持稳定。

已发布源码：[`docs/examples/pagination/table.tsx`](../examples/pagination/table.tsx)。

```tsx
import { useState } from 'react'
import { Pagination, Table } from '@xunserver/xui'

const records = Array.from({ length: 53 }, (_, index) => ({
  id: `REC-${String(index + 1).padStart(3, '0')}`,
  name: `Record ${index + 1}`,
  quantity: (index + 1) * 10,
}))

const PAGE_SIZE = 10

export default function PaginationTable() {
  const [page, setPage] = useState(1)
  const start = (page - 1) * PAGE_SIZE
  const visible = records.slice(start, start + PAGE_SIZE)
  return (
    <div data-testid="example-pagination-table" style={{ display: 'grid', gap: 12 }}>
      <Table.Root>
        <Table.Caption>Records</Table.Caption>
        <Table.Header>
          <Table.Row>
            <Table.Head scope="col">ID</Table.Head>
            <Table.Head scope="col">Name</Table.Head>
            <Table.Head scope="col" style={{ textAlign: 'right' }}>
              Quantity
            </Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {visible.map((record) => (
            <Table.Row key={record.id} data-testid="example-pagination-row">
              <Table.Cell>{record.id}</Table.Cell>
              <Table.Cell>{record.name}</Table.Cell>
              <Table.Cell style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                {record.quantity}
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
      <p data-testid="example-pagination-range">
        Showing {start + 1}–{Math.min(start + PAGE_SIZE, records.length)} of {records.length}
      </p>
      <Pagination
        page={page}
        pageCount={Math.ceil(records.length / PAGE_SIZE)}
        onPageChange={setPage}
        label="Pagination: records table"
      />
    </div>
  )
}
```

## 相关组件
相关组件列在组件页面上。

- [手风琴](./accordion.md) — 可单项或多项展开的折叠列表，用于收纳同级内容。
- [面包屑](./breadcrumb.md) — 以当前页面结尾的语义化链接路径。
- [折叠面板](./collapsible.md) — 带有明确触发器和内容的单项折叠区域。
- [标签页](./tabs.md) — 使用字符串标识和手动或自动激活的标签列表与面板。
