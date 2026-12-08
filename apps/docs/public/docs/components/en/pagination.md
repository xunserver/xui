---
name: Pagination
slug: pagination
category: navigation
package: "@xui/react"
importPath: "@xui/react/pagination"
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
    description: Controlled pagination with the current page, previous, next, and ellipsis.
propDefaults: {}
a11y:
  keyboard:
    - keys: Enter / Space
      description: Activate the page, previous, or next control.
  notes:
    - The current page uses aria-current="page"; every page control needs an accessible name.
theming:
  classes:
    - .xui-pagination
    - .xui-pagination-ellipsis
    - .xui-pagination-item
    - .xui-pagination-link
    - .xui-pagination-list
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
  - 分页
  - 页码
  - 上一页
  - 下一页
  - pagination
  - page
  - ellipsis
---

## Overview

Pagination renders numbered page controls with ellipses. The application owns the current page.

## Usage

```tsx
import { Pagination } from '@xui/react'

<Pagination page={3} pageCount={10} onPageChange={() => {}} />
```

Server-safe: import the namespace from `@xui/react` or the part from `@xui/react/pagination`. Only components that own browser state need a client boundary.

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

- `.xui-pagination`
- `.xui-pagination-ellipsis`
- `.xui-pagination-item`
- `.xui-pagination-link`
- `.xui-pagination-list`

**Data attributes**

- `data-disabled`
- `data-state`

**CSS variables**

- `--pagination-active-bg`
- `--pagination-bg`

## Examples

### Basic usage

Controlled pagination with the current page, previous, next, and ellipsis.

Published source: [`docs/examples/pagination/basic.tsx`](../examples/pagination/basic.tsx).

```tsx
import { useState } from 'react'
import { Pagination } from '@xui/react'

export default function PaginationBasic() {
  const [page, setPage] = useState(3)
  return (
    <div data-testid="example-pagination-basic">
      <Pagination page={page} pageCount={10} onPageChange={setPage} />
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
