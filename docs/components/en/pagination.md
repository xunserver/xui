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

<!-- generated:props -->

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

## Examples

<!-- generated:examples -->

## Related

Related components are listed on the component page.
