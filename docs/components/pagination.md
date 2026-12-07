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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
