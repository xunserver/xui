---
name: Pagination
slug: pagination
category: navigation
package: "@xunserver/xui"
importPath: "@xunserver/xui/pagination"
stability: stable
since: 1.0.0-rc.0
summary: Page navigation with ellipsis, previous, and next controls.
parts:
  - name: Pagination
    props: PaginationProps
    element: nav
examples:
  - id: basic
    title: Basic usage
    description: Controlled pagination with pageCount=20, current page 7, and siblingCount=1.
  - id: boundaries
    title: Page boundaries
    description: One, two, seven, and ten-thousand pages with siblingCount 0/1/2 at first, middle, and last pages.
  - id: table
    title: Table pagination
    description: Fifty-three records at ten per page keep the table and pagination bar stable while paging.
propDefaults: {}
a11y:
  keyboard:
    - keys: Enter / Space
      description: Activate the page, previous, or next control.
  notes:
    - The current page uses aria-current="page"; every page control needs an accessible name.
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
whenToUse:
  - Use to split long lists or tables into pages with direct page navigation.
  - Use when previous/next, ellipsis, and a clear current page are needed.
  - Use controlled page state to sync with the URL or a data request.
notes:
  - Pagination does not fetch data; onPageChange only notifies the application.
  - Use siblingCount to control ellipsis when there are many pages.
  - The current page needs a non-color signal.
  - Do not force Pagination onto infinite or virtualized lists; let DataGrid own scrolling.
keywords:
  - pagination
  - page
  - ellipsis
---

## Overview

Pagination renders numbered page controls with ellipses. The application owns the current page.

Every control uses the 28px standard control height (28/32/36px by density) with tabular numerals. The current page uses a neutral fill, stronger border, 600 weight, and `aria-current="page"`, never a large primary-colored block. Previous/next keep the existing text glyphs; no icon runtime is added.

## Usage

```tsx
import { Pagination } from '@xunserver/xui'

<Pagination page={3} pageCount={10} onPageChange={() => {}} />
```

Server-safe: import the namespace from `@xunserver/xui` or the part from `@xunserver/xui/pagination`. Only components that own browser state need a client boundary.

## Props

### `Pagination`

Props type: `PaginationProps`. Renders `<nav>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `page` | Controlled current page number. | `number` | — |
| `pageCount` | Total number of pages. | `number` | — |
| `onPageChange` | Called with the next page number. | `((page: number) => void)` | — |
| `siblingCount` | Number of page links shown on each side of the current page. | `number` | — |
| `label` | Visible label text. | `string` | — |
| `previousLabel` | Accessible label for the previous control. | `string` | — |
| `nextLabel` | Accessible label for the next control. | `string` | — |

Also accepts native `<nav>` props: `aria-label`, `className`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Enter / Space**: Activate the page, previous, or next control.

**Notes**

- The current page uses aria-current="page"; every page control needs an accessible name.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-pagination`
- `.x-pagination-ellipsis`
- `.x-pagination-item`
- `.x-pagination-link`
- `.x-pagination-list`

**Data attributes**

- `data-disabled`
- `data-state`

**CSS variables**

- `--pagination-active-bg`
- `--pagination-bg`

## Examples

### Basic usage

Controlled pagination with pageCount=20, current page 7, and siblingCount=1.

Published source: [`docs/examples/pagination/basic.tsx`](../examples/pagination/basic.tsx).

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

### Page boundaries

One, two, seven, and ten-thousand pages with siblingCount 0/1/2 at first, middle, and last pages.

Published source: [`docs/examples/pagination/boundaries.tsx`](../examples/pagination/boundaries.tsx).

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

### Table pagination

Fifty-three records at ten per page keep the table and pagination bar stable while paging.

Published source: [`docs/examples/pagination/table.tsx`](../examples/pagination/table.tsx).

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

## Related

Related components are listed on the component page.

- [Accordion](../accordion.md) — Disclosure list with single or multiple expanded items.
- [Breadcrumb](../breadcrumb.md) — Semantic trail of links ending in the current page.
- [Collapsible](../collapsible.md) — Single disclosure region with an explicit trigger and content.
- [Tabs](../tabs.md) — Tab list and panels with string identity and manual or automatic activation.
