---
name: "Pagination"
slug: "pagination"
category: "navigation"
package: "@xui/react"
importPath: "@xui/react/pagination"
stability: "stable"
since: "1.0.0-rc.0"
summary: "Page navigation with ellipsis, previous, and next controls."
parts:
  - name: "Pagination"
    props: "PaginationProps"
    element: "nav"
examples:
  - id: "basic"
propDefaults: {}
a11y:
  keyboard:
    - "Native button or link activation for each page control."
  notes:
    - "Pagination is controlled through page and onPageChange."
theming:
  classes:
    - ".xui-pagination"
    - ".xui-pagination-ellipsis"
    - ".xui-pagination-item"
    - ".xui-pagination-link"
    - ".xui-pagination-list"
  dataAttributes:
    - "data-disabled"
    - "data-state"
  cssVariables:
    - "--pagination-active-bg"
    - "--pagination-bg"
related:
  - "tabs"
  - "accordion"
  - "collapsible"
  - "breadcrumb"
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

| Prop | Type | Optional | Default |
| --- | --- | --- | --- |
| `page` | `number` | no | — |
| `pageCount` | `number` | no | — |
| `onPageChange` | `((page: number) => void)` | yes | — |
| `siblingCount` | `number` | yes | — |
| `label` | `string` | yes | — |
| `previousLabel` | `string` | yes | — |
| `nextLabel` | `string` | yes | — |

Also accepts native `<nav>` props: `aria-label`, `className`, `children`.

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- Native button or link activation for each page control.

**Notes**

- Pagination is controlled through page and onPageChange.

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

### `basic`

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

- [Accordion](./accordion.md) — Disclosure list with single or multiple expanded items.
- [Breadcrumb](./breadcrumb.md) — Semantic trail of links ending in the current page.
- [Collapsible](./collapsible.md) — Single disclosure region with an explicit trigger and content.
- [Tabs](./tabs.md) — Tab list and panels with string identity and manual or automatic activation.
