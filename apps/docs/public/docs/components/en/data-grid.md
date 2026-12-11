---
name: DataGrid
slug: data-grid
category: data-grid
package: "@xunserver/xui/data-grid"
importPath: "@xunserver/xui/data-grid"
stability: beta
since: 0.1.0
summary: Virtualized data grid with stable row identity, controlled state, and app-owned realtime stores.
parts:
  - name: DataGrid
    props: DataGridProps
    element: div
examples:
  - id: basic
    title: Basic usage
    description: The smallest virtualized grid with stable row identity from getRowId.
  - id: columns
    title: Column definitions
    description: Describe headers, accessors, cell renderers, widths, and alignment with DataGridColumn.
  - id: controlled
    title: Controlled state
    description: Control sorting, column visibility, and column sizing with state and onStateChange.
  - id: realtime
    title: Realtime cells
    description: Subscribe to an application-owned store and let the grid re-render cells on demand.
  - id: manual-sorting
    title: Manual sorting
    description: The application sorts rows; the grid displays data and emits callbacks.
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
      description: Toggle row selection when selection is enabled.
    - keys: Enter / Space
      description: Activate the row and fire onRowActivate.
  notes:
    - Row identity always comes from getRowId; a fixed row height keeps focus stable during virtual scrolling.
theming:
  classes:
    - .xui-data-grid
    - .xui-data-grid-body
    - .xui-data-grid-cell
    - .xui-data-grid-empty
    - .xui-data-grid-header
    - .xui-data-grid-header-cell
    - .xui-data-grid-header-label
    - .xui-data-grid-resize-handle
    - .xui-data-grid-row
    - .xui-data-grid-sort
    - .xui-data-grid-sort-indicator
    - .xui-data-grid-sort-label
    - .xui-data-grid-viewport
  dataAttributes:
    - data-align
    - data-column-id
    - data-focused
    - data-grid
    - data-no-row-select
    - data-pinned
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
- `selectionMode` is `'none'` (default), `'single'`, or `'multiple'`. Selection is a list of row ids. Set `data-no-row-select` on a column to keep its cells out of row selection.
- Keyboard: arrow keys move one cell, Home and End move within a row, and Space toggles row selection when a selection mode is enabled. `onRowActivate` fires on Enter/Space activation.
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

### `DataGrid`

Props type: `DataGridProps`. Renders `<div>`.

| Prop | Description | Type | Default |
| --- | --- | --- | --- |
| `rows` | Number of visible text rows. | `readonly T[]` | — |
| `columns` | Column definitions for the grid. | `readonly DataGridColumn<T>[]` | — |
| `getRowId` | Returns the stable identity of a row. | `(row: T) => DataGridRowId` | — |
| `rowHeight` | Fixed row height in pixels. | `number` | `32` |
| `overscan` | Number of extra rows rendered beyond the visible range. | `number` | — |
| `height` | Fixed height of the element in pixels. | `number \| string` | — |
| `selectionMode` | Row selection mode: none, single, or multiple. | `'none' \| 'single' \| 'multiple'` | `none` |
| `manualSorting` | Leaves sorting to the application instead of sorting rows internally. | `boolean` | — |
| `state` | Controlled normalized state; omitted keys stay uncontrolled. | `Partial<DataGridState>` | — |
| `defaultState` | Initial normalized state for uncontrolled usage. | `Partial<DataGridState>` | — |
| `onStateChange` | Called with the full normalized state after any change. | `((state: DataGridState) => void)` | — |
| `onRowActivate` | Called when a row is activated by keyboard or pointer. | `((row: T) => void)` | — |
| `realtime` | Realtime store and column subscription options. | `DataGridRealtimeOptions` | — |
| `active` | Whether the realtime subscription is active. | `boolean` | — |
| `emptyMessage` | Content shown when there are no results. | `ReactNode` | — |
| `getRowLabel` | Returns the accessible label for a row. | `((row: T) => string)` | — |
| `className` | Additional class names applied to the element. | `string` | — |
| `style` | Inline styles applied to the element. | `CSSProperties` | — |
| `id` | Element identifier. | `string` | — |
| `aria-label` | Accessible name when no visible label is available. | `string` | — |
| `aria-labelledby` | IDs of elements that label this control. | `string` | — |
| `aria-describedby` | IDs of elements that describe this control. | `string` | — |
| `data-testid` | Test identifier forwarded to the rendered element. | `string` | — |

### Type shapes

#### `DataGridColumn`

```ts
export interface DataGridColumn<T> {
    readonly id: string;
    readonly header: ReactNode | ((context: DataGridHeaderContext<T>) => ReactNode);
    readonly accessor?: ((row: T) => unknown) | undefined;
    readonly cell?: ((context: DataGridCellContext<T>) => ReactNode) | undefined;
    readonly sortable?: boolean | undefined;
    readonly sortComparator?: ((a: T, b: T) => number) | undefined;
    readonly resizable?: boolean | undefined;
    readonly width?: number | undefined;
    readonly minWidth?: number | undefined;
    readonly maxWidth?: number | undefined;
    readonly align?: 'start' | 'center' | 'end' | undefined;
}
```

#### `DataGridState`

```ts
export interface DataGridState {
    readonly sorting: readonly DataGridSort[];
    readonly rowSelection: readonly DataGridRowId[];
    readonly columnOrder: readonly string[];
    readonly columnVisibility: Readonly<Record<string, boolean>>;
    readonly columnSizing: Readonly<Record<string, number>>;
    readonly columnPinning: DataGridColumnPinning;
}
```

#### `DataGridHandle`

```ts
export interface DataGridHandle {
    /** Root grid element. */
    readonly element: HTMLDivElement | null;
    /** Focus the cell at a row id and column id. */
    focusCell(rowId: DataGridRowId, columnId: string): void;
    /** Scroll a row into view, optionally aligned. */
    scrollToRow(rowId: DataGridRowId, options?: DataGridScrollOptions): void;
    /** Scroll to a row index. */
    scrollToIndex(index: number, options?: DataGridScrollOptions): void;
    /** Visible row range, or null before layout. */
    getVisibleRange(): {
        startIndex: number;
        endIndex: number;
    } | null;
    /** Current controlled or uncontrolled state snapshot. */
    getState(): DataGridState;
    /** Apply a state updater. */
    setState(updater: DataGridStateUpdater): void;
    /** Replace the sorting model. */
    setSorting(sorting: readonly DataGridSort[]): void;
    /** Toggle sorting for one column. */
    toggleSort(columnId: string, additive?: boolean): void;
    /** Replace the selected row ids. */
    setRowSelection(rowIds: readonly DataGridRowId[]): void;
    /** Show or hide one column. */
    setColumnVisibility(columnId: string, visible: boolean): void;
    /** Pin a column to an edge, or unpin it. */
    setColumnPinned(columnId: string, position: 'left' | 'right' | false): void;
    /** Replace the visible column order. */
    setColumnOrder(columnIds: readonly string[]): void;
    /** Set a column's pixel width. */
    setColumnSize(columnId: string, width: number): void;
    /** Move a column to a target index. */
    moveColumn(columnId: string, targetIndex: number): void;
}
```

#### `DataGridRealtimeStore`

```ts
export interface DataGridRealtimeStore<TValue = unknown> {
    subscribe(key: DataGridCellKey, listener: () => void): () => void;
    getSnapshot(key: DataGridCellKey): TValue;
    getServerSnapshot?(key: DataGridCellKey): TValue;
}
```

#### `DataGridRealtimeOptions`

```ts
export interface DataGridRealtimeOptions<TValue = unknown> {
    readonly store: DataGridRealtimeStore<TValue>;
    readonly columnIds?: readonly string[] | undefined;
    readonly active?: boolean | undefined;
}
```

#### `DataGridCellContext`

```ts
export interface DataGridCellContext<T> {
    readonly row: T;
    readonly rowId: DataGridRowId;
    readonly column: DataGridColumn<T>;
    readonly rowIndex: number;
    readonly columnIndex: number;
    readonly value: unknown;
    readonly realtimeValue: unknown;
}
```

#### `DataGridSort`

```ts
export interface DataGridSort {
    readonly id: string;
    readonly desc: boolean;
}
```

#### `DataGridSelectionMode`

```ts
export type DataGridSelectionMode = 'none' | 'single' | 'multiple';
```

#### `DataGridStateUpdater`

```ts
export type DataGridStateUpdater = DataGridState | ((previous: DataGridState) => DataGridState);
```

#### `DataGridScrollOptions`

```ts
export interface DataGridScrollOptions {
    readonly align?: 'start' | 'center' | 'end' | 'auto';
}
```

## Accessibility

Keyboard and assistive-technology notes are generated from this fragment's frontmatter and rendered on the component page.

**Keyboard**

- **Arrow keys**: Move one cell.
- **Home / End**: Move to the first or last cell in the row.
- **Space**: Toggle row selection when selection is enabled.
- **Enter / Space**: Activate the row and fire onRowActivate.

**Notes**

- Row identity always comes from getRowId; a fixed row height keeps focus stable during virtual scrolling.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.xui-data-grid`
- `.xui-data-grid-body`
- `.xui-data-grid-cell`
- `.xui-data-grid-empty`
- `.xui-data-grid-header`
- `.xui-data-grid-header-cell`
- `.xui-data-grid-header-label`
- `.xui-data-grid-resize-handle`
- `.xui-data-grid-row`
- `.xui-data-grid-sort`
- `.xui-data-grid-sort-indicator`
- `.xui-data-grid-sort-label`
- `.xui-data-grid-viewport`

**Data attributes**

- `data-align`
- `data-column-id`
- `data-focused`
- `data-grid`
- `data-no-row-select`
- `data-pinned`
- `data-row-id`
- `data-row-index`
- `data-row-parity`
- `data-selected`
- `data-selection-mode`

**CSS variables**

- `--data-grid-bg`
- `--data-grid-border`
- `--data-grid-current-row-bg`
- `--data-grid-fg`
- `--data-grid-focus-ring`
- `--data-grid-header-bg`
- `--data-grid-header-height`
- `--data-grid-muted-fg`
- `--data-grid-row-alt-bg`
- `--data-grid-row-bg`
- `--data-grid-selected-bg`

## Examples

### Basic usage

The smallest virtualized grid with stable row identity from getRowId.

Published source: [`docs/examples/data-grid/basic.tsx`](../examples/data-grid/basic.tsx).

```tsx
import { DataGrid, type DataGridColumn } from '@xunserver/xui/data-grid'

interface Trade {
  id: string
  symbol: string
  price: number
  venue: string
}

const rows: Trade[] = [
  { id: 't-1', symbol: 'AAPL', price: 101.25, venue: 'NASDAQ' },
  { id: 't-2', symbol: 'MSFT', price: 402.1, venue: 'NASDAQ' },
  { id: 't-3', symbol: 'NVDA', price: 121.4, venue: 'NYSE' },
]

const columns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol', width: 120, sortable: true },
  { id: 'price', header: 'Price', width: 120, align: 'end', sortable: true },
  { id: 'venue', header: 'Venue', width: 120 },
]

export default function DataGridBasic() {
  return (
    <div data-testid="example-data-grid-basic" style={{ height: 240 }}>
      <DataGrid
        aria-label="Trade blotter"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        height={220}
        selectionMode="multiple"
      />
    </div>
  )
}
```

### Column definitions

Describe headers, accessors, cell renderers, widths, and alignment with DataGridColumn.

Published source: [`docs/examples/data-grid/columns.tsx`](../examples/data-grid/columns.tsx).

```tsx
import { DataGrid, type DataGridColumn } from '@xunserver/xui/data-grid'

interface Trade {
  id: string
  symbol: string
  price: number
  change: number
}

const rows: Trade[] = [
  { id: 't-1', symbol: 'AAPL', price: 101.25, change: 1.4 },
  { id: 't-2', symbol: 'MSFT', price: 402.1, change: -0.6 },
  { id: 't-3', symbol: 'NVDA', price: 121.4, change: 2.1 },
]

const columns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol', width: 110, sortable: true },
  {
    id: 'price',
    header: 'Price',
    width: 120,
    minWidth: 90,
    maxWidth: 180,
    align: 'end',
    resizable: true,
    accessor: (row) => row.price,
    sortable: true,
  },
  {
    id: 'change',
    header: 'Change',
    width: 110,
    align: 'end',
    cell: ({ value }) => {
      const change = Number(value)
      return `${change > 0 ? '+' : ''}${change}%`
    },
  },
]

export default function DataGridColumns() {
  return (
    <div data-testid="example-data-grid-columns" style={{ height: 220 }}>
      <DataGrid
        aria-label="Column shapes"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        height={200}
      />
    </div>
  )
}
```

### Controlled state

Control sorting, column visibility, and column sizing with state and onStateChange.

Published source: [`docs/examples/data-grid/controlled.tsx`](../examples/data-grid/controlled.tsx).

```tsx
import { useState } from 'react'
import { DataGrid, type DataGridColumn, type DataGridState } from '@xunserver/xui/data-grid'

interface Trade {
  id: string
  symbol: string
  price: number
  venue: string
}

const rows: Trade[] = [
  { id: 't-1', symbol: 'AAPL', price: 101.25, venue: 'NASDAQ' },
  { id: 't-2', symbol: 'MSFT', price: 402.1, venue: 'NASDAQ' },
  { id: 't-3', symbol: 'NVDA', price: 121.4, venue: 'NYSE' },
]

const columns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol', width: 120, sortable: true },
  { id: 'price', header: 'Price', width: 120, align: 'end', sortable: true },
  { id: 'venue', header: 'Venue', width: 120 },
]

const initialState: DataGridState = {
  sorting: [],
  rowSelection: [],
  columnOrder: [],
  columnVisibility: {},
  columnSizing: {},
  columnPinning: { left: [], right: [] },
}

export default function DataGridControlled() {
  const [state, setState] = useState<DataGridState>(initialState)
  return (
    <div data-testid="example-data-grid-controlled" style={{ height: 240 }}>
      <DataGrid
        aria-label="Controlled blotter"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        height={220}
        state={state}
        onStateChange={setState}
      />
    </div>
  )
}
```

### Realtime cells

Subscribe to an application-owned store and let the grid re-render cells on demand.

Published source: [`docs/examples/data-grid/realtime.tsx`](../examples/data-grid/realtime.tsx).

```tsx
import { DataGrid, type DataGridColumn, type DataGridRealtimeStore } from '@xunserver/xui/data-grid'

interface Trade {
  id: string
  symbol: string
  price: number
  venue: string
}

const rows: Trade[] = [
  { id: 't-1', symbol: 'AAPL', price: 101.25, venue: 'NASDAQ' },
  { id: 't-2', symbol: 'MSFT', price: 402.1, venue: 'NASDAQ' },
  { id: 't-3', symbol: 'NVDA', price: 121.4, venue: 'NYSE' },
]

const columns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol', width: 120, sortable: true },
  { id: 'price', header: 'Price', width: 120, align: 'end', sortable: true },
  { id: 'venue', header: 'Venue', width: 120 },
]

const listeners = new Map<string, Set<() => void>>()
const prices: Record<string, number> = {
  't-1:price': 101.5,
  't-2:price': 402.25,
  't-3:price': 121.75,
}

const store: DataGridRealtimeStore<number> = {
  subscribe(key, listener) {
    const id = key.rowId + ':' + key.columnId
    const listenersForCell = listeners.get(id) ?? new Set<() => void>()
    listenersForCell.add(listener)
    listeners.set(id, listenersForCell)
    return () => {
      listenersForCell.delete(listener)
    }
  },
  getSnapshot(key) {
    return prices[key.rowId + ':' + key.columnId] ?? 0
  },
}

const realtimeColumns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol', width: 120 },
  {
    id: 'price',
    header: 'Price',
    width: 140,
    align: 'end',
    cell: ({ realtimeValue, value }) => String(realtimeValue ?? value),
  },
]

export default function DataGridRealtime() {
  return (
    <div data-testid="example-data-grid-realtime" style={{ height: 240 }}>
      <DataGrid
        aria-label="Realtime blotter"
        rows={rows}
        columns={realtimeColumns}
        getRowId={(row) => row.id}
        height={220}
        realtime={{ store, columnIds: ['price'] }}
      />
    </div>
  )
}
```

### Manual sorting

The application sorts rows; the grid displays data and emits callbacks.

Published source: [`docs/examples/data-grid/manual-sorting.tsx`](../examples/data-grid/manual-sorting.tsx).

```tsx
import { useState } from 'react'
import { DataGrid, type DataGridColumn, type DataGridSort } from '@xunserver/xui/data-grid'

interface Trade {
  id: string
  symbol: string
  price: number
  venue: string
}

const rows: Trade[] = [
  { id: 't-1', symbol: 'AAPL', price: 101.25, venue: 'NASDAQ' },
  { id: 't-2', symbol: 'MSFT', price: 402.1, venue: 'NASDAQ' },
  { id: 't-3', symbol: 'NVDA', price: 121.4, venue: 'NYSE' },
]

const columns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol', width: 120, sortable: true },
  { id: 'price', header: 'Price', width: 120, align: 'end', sortable: true },
  { id: 'venue', header: 'Venue', width: 120 },
]

export default function DataGridManualSorting() {
  const [sorting, setSorting] = useState<readonly DataGridSort[]>([])
  return (
    <div data-testid="example-data-grid-manual-sorting" style={{ height: 240 }}>
      <DataGrid
        aria-label="Server-sorted blotter"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        height={220}
        manualSorting
        state={{ sorting }}
        onStateChange={(next) => setSorting(next.sorting)}
      />
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Table](../table.md) — Semantic HTML table with caption, sections, and row headers.
