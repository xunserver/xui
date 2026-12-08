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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
