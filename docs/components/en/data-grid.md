---
name: DataGrid
slug: data-grid
category: data-grid
package: "@xunserver/xui/data-grid"
importPath: "@xunserver/xui/data-grid"
stability: beta
since: 1.0.0
summary: Virtualized data grid with stable row identity, controlled state, and app-owned realtime stores.
parts:
  - name: DataGrid
    props: DataGridProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: Eight columns and ten deterministic rows covering zero, positive/negative values, empty values, long names, and alignment with selection and an inline row action.
  - id: columns
    title: Column definitions
    description: Describe headers, custom header rendering, accessors, cell renderers, widths, constraints, and alignment with DataGridColumn.
  - id: controlled
    title: Controlled state
    description: Control sorting, selection, column visibility, sizing, order, and pinning with state and onStateChange.
  - id: realtime
    title: Realtime cells
    description: 1000 deterministic simulated quote rows where only Price and Mark update every 250ms from an application-owned store, with pause, step, and static snapshot controls.
  - id: manual-sorting
    title: Manual sorting
    description: The application sorts rows; the grid displays data and emits callbacks, with a switch to observe rows before the application applies the sort.
typeShapes:
  - DataGridColumn
  - DataGridState
  - DataGridHandle
  - DataGridRealtimeStore
  - DataGridRealtimeOptions
  - DataGridCellContext
  - DataGridSort
  - DataGridSelectionMode
  - DataGridStateUpdater
  - DataGridScrollOptions
propDefaults:
  rowHeight: "32"
  selectionMode: none
a11y:
  keyboard:
    - keys: Arrow keys
      description: Move one cell.
    - keys: Home / End
      description: Move to the first or last cell in the row.
    - keys: Space
      description: Toggle row selection when selection is enabled; no action when selectionMode is none.
    - keys: Enter
      description: Activate the row and fire onRowActivate.
  notes:
    - Row identity always comes from getRowId; a fixed row height keeps focus stable during virtual scrolling.
    - Space only toggles selection and Enter activates the row; with selectionMode none, Space neither selects nor activates.
    - Density may adjust mutable visual details such as header height but never changes explicit or default rowHeight.
theming:
  classes:
    - .x-data-grid
    - .x-data-grid-body
    - .x-data-grid-cell
    - .x-data-grid-cell-content
    - .x-data-grid-empty
    - .x-data-grid-header
    - .x-data-grid-header-cell
    - .x-data-grid-header-label
    - .x-data-grid-resize-handle
    - .x-data-grid-row
    - .x-data-grid-sort
    - .x-data-grid-sort-indicator
    - .x-data-grid-sort-label
    - .x-data-grid-viewport
  dataAttributes:
    - data-align
    - data-column-id
    - data-focused
    - data-grid
    - data-no-row-select
    - data-pinned
    - data-pinned-edge
    - data-row-id
    - data-row-index
    - data-row-parity
    - data-selected
    - data-selection-mode
  cssVariables:
    - --data-grid-bg
    - --data-grid-border
    - --data-grid-current-row-bg
    - --data-grid-fg
    - --data-grid-focus-ring
    - --data-grid-header-bg
    - --data-grid-header-height
    - --data-grid-muted-fg
    - --data-grid-row-alt-bg
    - --data-grid-row-bg
    - --data-grid-selected-bg
related:
  - table
whenToUse:
  - Use for datasets with thousands of rows that require virtual scrolling.
  - Use when rows have a stable business identity returned by getRowId.
  - Use when sorting, column sizing, column order, pinning, or row selection must be controlled.
  - Use realtime when cells read from an application-owned realtime store.
notes:
  - DataGrid is not an advanced Table; keep small and semantic document tables on Table.
  - rowHeight is fixed in 0.x and does not change with density.
  - getRowId is required; duplicate ids throw, so never use array indexes as business identity.
  - The realtime store belongs to the application; XUI subscribes but does not own market data or caching.
  - DataGrid owns its scroll viewport; do not wrap it in another scroll container.
keywords:
  - data grid
  - virtualized
  - realtime
  - sorting
---

## Overview

DataGrid is a separate beta package for large, virtualized datasets. It is not an advanced Table and does not live in `@xunserver/xui`. It owns its scroll viewport, requires stable row identity through `getRowId`, and uses a fixed row height in 0.x.

The public contract is:

- `DataGridColumn<T>` describes one column: `id`, `header`, optional `accessor`, optional `cell`, `sortable`, `width`, `minWidth`, `maxWidth`, and `align` (`'start' | 'center' | 'end'`). Use `cell` with the `DataGridCellContext<T>` fields `row`, `rowId`, `column`, `rowIndex`, `columnIndex`, `value`, and `realtimeValue`.
- `DataGridState` is the full normalized state: `sorting`, `rowSelection`, `columnOrder`, `columnVisibility`, `columnSizing`, and `columnPinning`. Controlled usage passes a `Partial<DataGridState>` to `state`; omitted keys stay uncontrolled. `onStateChange` always reports the full state.
- `selectionMode` is `'none'` (default), `'single'`, or `'multiple'`. Selection is a list of row ids. Mark an interactive cell control with `data-no-row-select` to keep it out of row selection.
- Keyboard: arrow keys move one cell, Home and End move within a row, Space toggles row selection when a selection mode is enabled, and Enter activates the row and fires `onRowActivate`. With `selectionMode="none"`, Space neither selects nor activates.
- `realtime` accepts `{ store, columnIds?, active? }`. `store` implements `subscribe(key, listener)`, `getSnapshot(key)`, and optional `getServerSnapshot(key)` for `useSyncExternalStore`. XUI does not own the data source; the application publishes prices and notifies listeners.
- `ref` exposes `DataGridHandle` for imperative work: `focusCell`, `scrollToRow`, `scrollToIndex`, `getVisibleRange`, `getState`, `setState`, `setSorting`, `toggleSort`, `setRowSelection`, column visibility/pinning/order/size, and `moveColumn`.

## Usage

```tsx
import { DataGrid, type DataGridColumn } from '@xunserver/xui/data-grid'

interface Trade {
  id: string
  symbol: string
  price: number
}

const columns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol', width: 120, sortable: true },
  { id: 'price', header: 'Price', width: 120, align: 'end' },
]

<DataGrid
  aria-label="Trade blotter"
  rows={rows}
  columns={columns}
  getRowId={(row) => row.id}
  selectionMode="multiple"
  height={320}
/>
```

Import the DataGrid stylesheet after Core styles: `@import "@xunserver/xui/data-grid/styles.css"`. The grid needs a bounded height (`height` or a sized parent) and a fixed `rowHeight` (default 32).

Server-safe: import the namespace from `@xunserver/xui/data-grid` or the part from `@xunserver/xui/data-grid`. Only components that own browser state need a client boundary.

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
