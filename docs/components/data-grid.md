---
name: "DataGrid"
slug: "data-grid"
category: "data-grid"
package: "@xui/data-grid"
importPath: "@xui/data-grid"
stability: "beta"
since: "0.1.0"
summary: "Virtualized data grid with stable row identity, controlled state, and app-owned realtime stores."
parts:
  - name: "DataGrid"
    props: "DataGridProps"
    element: "div"
examples:
  - id: "basic"
  - id: "controlled"
  - id: "realtime"
  - id: "manual-sorting"
propDefaults: 
  rowHeight: "32"
  selectionMode: "none"
a11y:
  keyboard:
    - "Arrow keys move one cell; Home and End move within a row; Space toggles row selection."
  notes:
    - "Row identity always comes from getRowId. Fixed row height is required in 0.x."
theming:
  classes:
    - ".xui-data-grid"
    - ".xui-data-grid-body"
    - ".xui-data-grid-cell"
    - ".xui-data-grid-empty"
    - ".xui-data-grid-header"
    - ".xui-data-grid-header-cell"
    - ".xui-data-grid-header-label"
    - ".xui-data-grid-resize-handle"
    - ".xui-data-grid-row"
    - ".xui-data-grid-sort"
    - ".xui-data-grid-sort-indicator"
    - ".xui-data-grid-sort-label"
    - ".xui-data-grid-viewport"
  dataAttributes:
    - "data-align"
    - "data-column-id"
    - "data-focused"
    - "data-grid"
    - "data-no-row-select"
    - "data-pinned"
    - "data-row-id"
    - "data-row-index"
    - "data-row-parity"
    - "data-selected"
    - "data-selection-mode"
  cssVariables:
    - "--data-grid-bg"
    - "--data-grid-border"
    - "--data-grid-current-row-bg"
    - "--data-grid-fg"
    - "--data-grid-focus-ring"
    - "--data-grid-header-bg"
    - "--data-grid-header-height"
    - "--data-grid-muted-fg"
    - "--data-grid-row-alt-bg"
    - "--data-grid-row-bg"
    - "--data-grid-selected-bg"
related:
  - "table"
---

## Overview

DataGrid is a separate beta package for large, virtualized datasets. It is not an advanced Table and does not live in `@xui/react`.

## Usage

```tsx
import { DataGrid } from '@xui/data-grid'

<DataGrid rows={rows} columns={columns} getRowId={(row) => row.id} aria-label="Blotter" />
```

Server-safe: import the namespace from `@xui/data-grid` or the part from `@xui/data-grid`. Only components that own browser state need a client boundary.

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
