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
- **Space**: Toggle row selection when selection is enabled; no action when selectionMode is none.
- **Enter**: Activate the row and fire onRowActivate.

**Notes**

- Row identity always comes from getRowId; a fixed row height keeps focus stable during virtual scrolling.
- Space only toggles selection and Enter activates the row; with selectionMode none, Space neither selects nor activates.
- Density may adjust mutable visual details such as header height but never changes explicit or default rowHeight.

## Theming

Classes, data attributes, and CSS variables are generated from the frontmatter and verified against the built stylesheet.

**Classes**

- `.x-data-grid`
- `.x-data-grid-body`
- `.x-data-grid-cell`
- `.x-data-grid-cell-content`
- `.x-data-grid-empty`
- `.x-data-grid-header`
- `.x-data-grid-header-cell`
- `.x-data-grid-header-label`
- `.x-data-grid-resize-handle`
- `.x-data-grid-row`
- `.x-data-grid-sort`
- `.x-data-grid-sort-indicator`
- `.x-data-grid-sort-label`
- `.x-data-grid-viewport`

**Data attributes**

- `data-align`
- `data-column-id`
- `data-focused`
- `data-grid`
- `data-no-row-select`
- `data-pinned`
- `data-pinned-edge`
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

Eight columns and ten deterministic rows covering zero, positive/negative values, empty values, long names, and alignment with selection and an inline row action.

Published source: [`docs/examples/data-grid/basic.tsx`](../examples/data-grid/basic.tsx).

```tsx
import { Button, useLocale } from '@xunserver/xui'
import { DataGrid, type DataGridColumn } from '@xunserver/xui/data-grid'

type StatusKey = 'filled' | 'working' | 'pending' | 'empty'

interface Trade {
  id: string
  name: string
  status: StatusKey
  quantity: number
  price: number
  amount: number | null
  updated: string
  action: 'open' | 'view'
}

const baseRows: Trade[] = [
  { id: 'ORD-1001', name: 'Apple Inc.', status: 'filled', quantity: 120, price: 101.25, amount: 1250.5, updated: '09:31:02', action: 'open' },
  { id: 'ORD-1002', name: 'Microsoft Corporation', status: 'working', quantity: 2_450, price: 402.1, amount: 987_654.32, updated: '09:31:07', action: 'view' },
  { id: 'ORD-1003', name: 'Advanced Execution and Risk Control Strategy', status: 'pending', quantity: 0, price: 0, amount: 0, updated: '09:31:12', action: 'open' },
  { id: 'ORD-1004', name: '\u9ad8\u7ea7\u6267\u884c\u53c2\u6570\u4e0e\u98ce\u9669\u63a7\u5236\u957f\u540d\u79f0\u7b56\u7565', status: 'filled', quantity: -35, price: 98.5, amount: -890.25, updated: '09:31:18', action: 'view' },
  { id: 'ORD-1005', name: 'NVIDIA Corporation', status: 'working', quantity: 9, price: 121.4, amount: null, updated: '09:31:23', action: 'open' },
  { id: 'ORD-1006', name: 'Amazon.com, Inc.', status: 'empty', quantity: 100_000, price: 1_234.56, amount: 123_456_000.5, updated: '09:31:29', action: 'view' },
  { id: 'ORD-1007', name: 'Tesla, Inc.', status: 'pending', quantity: 42, price: 0.01, amount: -12, updated: '09:31:34', action: 'open' },
  { id: 'ORD-1008', name: 'Meta Platforms, Inc.', status: 'filled', quantity: 7, price: 999.99, amount: 6_999.93, updated: '09:31:40', action: 'view' },
  { id: 'ORD-1009', name: 'Alphabet Inc.', status: 'empty', quantity: 0, price: 0, amount: null, updated: '09:31:45', action: 'open' },
  { id: 'ORD-1010', name: 'Broadcom Inc.', status: 'working', quantity: 3, price: 1_250.5, amount: 3_751.5, updated: '09:31:52', action: 'view' },
]

const longNameEn = 'Volume-weighted Execution and Risk Control Strategy'

function rowsFor(isZh: boolean): Trade[] {
  return baseRows.map((row) =>
    row.id === 'ORD-1004' ? { ...row, name: isZh ? row.name : longNameEn } : row,
  )
}

const copy = {
  zh: {
    label: '\u57fa\u7840\u4ea4\u6613\u7f51\u683c',
    columns: {
      id: '\u7f16\u53f7',
      name: '\u540d\u79f0',
      status: '\u72b6\u6001',
      quantity: '\u6570\u91cf',
      price: '\u4ef7\u683c',
      amount: '\u91d1\u989d',
      updated: '\u66f4\u65b0\u65f6\u95f4',
      action: '\u64cd\u4f5c',
    },
    status: { filled: '\u5df2\u6210\u4ea4', working: '\u5904\u7406\u4e2d', pending: '\u5f85\u5904\u7406', empty: '' },
    action: { open: '\u6253\u5f00', view: '\u67e5\u770b' },
  },
  en: {
    label: 'Basic trade grid',
    columns: {
      id: 'ID',
      name: 'Name',
      status: 'Status',
      quantity: 'Quantity',
      price: 'Price',
      amount: 'Amount',
      updated: 'Updated',
      action: 'Action',
    },
    status: { filled: 'Filled', working: 'Working', pending: 'Pending', empty: '' },
    action: { open: 'Open', view: 'View' },
  },
} as const

const numberFormat = new Intl.NumberFormat('en-US')

export default function DataGridBasic() {
  const isZh = useLocale().startsWith('zh')
  const t = copy[isZh ? 'zh' : 'en']
  const rows = rowsFor(isZh)
  const columns: DataGridColumn<Trade>[] = [
    { id: 'id', header: t.columns.id, width: 100, align: 'start', sortable: true },
    { id: 'name', header: t.columns.name, width: 160, align: 'start', sortable: true },
    {
      id: 'status',
      header: t.columns.status,
      width: 100,
      align: 'center',
      sortable: true,
      cell: ({ row }) => t.status[row.status],
    },
    {
      id: 'quantity',
      header: t.columns.quantity,
      width: 90,
      align: 'end',
      sortable: true,
      cell: ({ value }) => numberFormat.format(Number(value)),
    },
    {
      id: 'price',
      header: t.columns.price,
      width: 100,
      align: 'end',
      sortable: true,
      cell: ({ value }) => Number(value).toFixed(2),
    },
    {
      id: 'amount',
      header: t.columns.amount,
      width: 130,
      align: 'end',
      sortable: true,
      cell: ({ value }) => {
        if (value === null || value === undefined) return ''
        const amount = Number(value)
        if (amount === 0) return '0.00'
        const formatted = Math.abs(amount).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
        return amount > 0 ? `+${formatted}` : `-${formatted}`
      },
    },
    { id: 'updated', header: t.columns.updated, width: 120, align: 'start', sortable: true },
    {
      id: 'action',
      header: t.columns.action,
      width: 80,
      align: 'center',
      sortable: false,
      resizable: false,
      cell: ({ row }) => (
        <Button
          size="xs"
          variant="outline"
          data-no-row-select
          data-testid={`example-basic-action-${row.id}`}
        >
          {t.action[row.action]}
        </Button>
      ),
    },
  ]

  return (
    <div data-testid="example-data-grid-basic" style={{ height: 400 }}>
      <DataGrid
        aria-label={t.label}
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        height={380}
        selectionMode="multiple"
      />
    </div>
  )
}
```

### Column definitions

Describe headers, custom header rendering, accessors, cell renderers, widths, constraints, and alignment with DataGridColumn.

Published source: [`docs/examples/data-grid/columns.tsx`](../examples/data-grid/columns.tsx).

```tsx
import { useLocale } from '@xunserver/xui'
import { DataGrid, type DataGridColumn } from '@xunserver/xui/data-grid'

interface Trade {
  id: string
  symbol: string
  venue: string
  price: number
  change: number
  note: string
}

const rows: Trade[] = [
  { id: 't-1', symbol: 'AAPL', venue: 'NASDAQ', price: 101.25, change: 1.4, note: 'Regular session' },
  { id: 't-2', symbol: 'MSFT', venue: 'NASDAQ', price: 402.1, change: -0.6, note: 'Regular session' },
  { id: 't-3', symbol: 'NVDA', venue: 'NYSE', price: 121.4, change: 2.1, note: 'Extended hours' },
  { id: 't-4', symbol: 'AMZN', venue: 'NASDAQ', price: 178.05, change: 0, note: '' },
  { id: 't-5', symbol: 'GOOGL', venue: 'NASDAQ', price: 164.8, change: -1.25, note: 'Long venue description for truncation' },
  { id: 't-6', symbol: 'TSLA', venue: 'NYSE', price: 245.6, change: 3.75, note: 'Regular session' },
  { id: 't-7', symbol: 'META', venue: 'NASDAQ', price: 512.3, change: -0.04, note: 'Auction' },
  { id: 't-8', symbol: 'AMD', venue: 'ARCA', price: 142.75, change: 0.35, note: 'Regular session' },
]

const copy = {
  zh: {
    label: '\u5217\u5b9a\u4e49',
    symbol: '\u6807\u7684',
    venue: '\u4ea4\u6613\u573a\u6240',
    price: '\u4ef7\u683c',
    change: '\u6da8\u8dcc',
    amount: '\u6210\u4ea4\u989d',
    note: '\u5907\u6ce8',
    customHeader: '\u81ea\u5b9a\u4e49\u8868\u5934',
  },
  en: {
    label: 'Column definitions',
    symbol: 'Symbol',
    venue: 'Venue',
    price: 'Price',
    change: 'Change',
    amount: 'Notional',
    note: 'Note',
    customHeader: 'Custom header',
  },
} as const

export default function DataGridColumns() {
  const t = copy[useLocale().startsWith('zh') ? 'zh' : 'en']
  const columns: DataGridColumn<Trade>[] = [
    { id: 'symbol', header: t.symbol, width: 100, minWidth: 80, sortable: true },
    {
      id: 'venue',
      header: t.venue,
      width: 120,
      sortable: false,
      resizable: false,
    },
    {
      id: 'price',
      header: ({ sortDirection }) => (
        <span data-sort-direction={sortDirection || 'none'}>
          <span aria-hidden="true">◆ </span>
          {t.price}
        </span>
      ),
      width: 120,
      minWidth: 90,
      maxWidth: 180,
      align: 'end',
      resizable: true,
      accessor: (row) => row.price,
      sortable: true,
      cell: ({ value }) => Number(value).toFixed(2),
    },
    {
      id: 'change',
      header: t.change,
      width: 110,
      align: 'end',
      sortable: true,
      cell: ({ value }) => {
        const change = Number(value)
        const label = `${change > 0 ? '+' : ''}${change.toFixed(2)}%`
        return change > 0 ? `${label} ▲` : change < 0 ? `${label} ▼` : `${label} •`
      },
    },
    {
      id: 'amount',
      header: t.amount,
      width: 140,
      align: 'end',
      cell: ({ row }) => (row.price * 100).toLocaleString('en-US', { maximumFractionDigits: 2 }),
    },
    {
      id: 'note',
      header: t.note,
      width: 150,
      minWidth: 70,
      cell: ({ value }) => String(value ?? ''),
    },
  ]

  return (
    <div data-testid="example-data-grid-columns" style={{ height: 320 }}>
      <DataGrid
        aria-label={t.label}
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        height={300}
        selectionMode="single"
      />
    </div>
  )
}
```

### Controlled state

Control sorting, selection, column visibility, sizing, order, and pinning with state and onStateChange.

Published source: [`docs/examples/data-grid/controlled.tsx`](../examples/data-grid/controlled.tsx).

```tsx
import { useRef, useState } from 'react'
import { Button, useLocale } from '@xunserver/xui'
import {
  DataGrid,
  type DataGridColumn,
  type DataGridHandle,
  type DataGridState,
} from '@xunserver/xui/data-grid'

interface Trade {
  id: string
  symbol: string
  price: number
  venue: string
  updated: string
}

const rows: Trade[] = [
  { id: 't-1', symbol: 'AAPL', price: 101.25, venue: 'NASDAQ', updated: '09:31' },
  { id: 't-2', symbol: 'MSFT', price: 402.1, venue: 'NASDAQ', updated: '09:32' },
  { id: 't-3', symbol: 'NVDA', price: 121.4, venue: 'NYSE', updated: '09:33' },
  { id: 't-4', symbol: 'AMZN', price: 178.05, venue: 'NASDAQ', updated: '09:34' },
  { id: 't-5', symbol: 'GOOGL', price: 164.8, venue: 'NASDAQ', updated: '09:35' },
  { id: 't-6', symbol: 'TSLA', price: 245.6, venue: 'NYSE', updated: '09:36' },
  { id: 't-7', symbol: 'META', price: 512.3, venue: 'NASDAQ', updated: '09:37' },
  { id: 't-8', symbol: 'AMD', price: 142.75, venue: 'ARCA', updated: '09:38' },
]

const initialState: DataGridState = {
  sorting: [],
  rowSelection: [],
  columnOrder: [],
  columnVisibility: {},
  columnSizing: {},
  columnPinning: { left: [], right: [] },
}

const copy = {
  zh: {
    label: '\u53d7\u63a7\u72b6\u6001\u7f51\u683c',
    symbol: '\u6807\u7684',
    price: '\u4ef7\u683c',
    venue: '\u4ea4\u6613\u573a\u6240',
    updated: '\u66f4\u65b0\u65f6\u95f4',
    sort: '\u6309\u4ef7\u683c\u6392\u5e8f',
    select: '\u9009\u62e9\u524d\u4e24\u884c',
    hide: '\u5207\u6362\u4ea4\u6613\u573a\u6240\u5217',
    pin: '\u56fa\u5b9a/\u53d6\u6d88\u56fa\u5b9a\u7f16\u53f7',
    resize: '\u5207\u6362\u4ef7\u683c\u5217\u5bbd',
    move: '\u79fb\u52a8\u4ea4\u6613\u573a\u6240\u5217',
    reset: '\u91cd\u7f6e\u72b6\u6001',
    state: '\u5f53\u524d\u72b6\u6001',
  },
  en: {
    label: 'Controlled state grid',
    symbol: 'Symbol',
    price: 'Price',
    venue: 'Venue',
    updated: 'Updated',
    sort: 'Sort by price',
    select: 'Select first two',
    hide: 'Toggle venue column',
    pin: 'Pin / unpin symbol',
    resize: 'Toggle price width',
    move: 'Move venue column',
    reset: 'Reset state',
    state: 'Current state',
  },
} as const

export default function DataGridControlled() {
  const t = copy[useLocale().startsWith('zh') ? 'zh' : 'en']
  const [state, setState] = useState<DataGridState>(initialState)
  const ref = useRef<DataGridHandle>(null)
  const columns: DataGridColumn<Trade>[] = [
    { id: 'symbol', header: t.symbol, width: 110, sortable: true },
    { id: 'price', header: t.price, width: 120, align: 'end', sortable: true },
    { id: 'venue', header: t.venue, width: 120, sortable: true },
    { id: 'updated', header: t.updated, width: 120 },
  ]
  const priceSorted = state.sorting.some((entry) => entry.id === 'price')
  const priceDesc = state.sorting.some((entry) => entry.id === 'price' && entry.desc)
  const venueVisible = state.columnVisibility.venue !== false
  const symbolPinned = state.columnPinning.left.includes('symbol')
  const priceWidth = state.columnSizing.price ?? 120

  return (
    <div data-testid="example-data-grid-controlled" style={{ display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        <Button
          size="xs"
          variant="outline"
          onClick={() =>
            ref.current?.setSorting(priceSorted ? (priceDesc ? [] : [{ id: 'price', desc: true }]) : [{ id: 'price', desc: false }])
          }
        >
          {t.sort}
        </Button>
        <Button size="xs" variant="outline" onClick={() => ref.current?.setRowSelection(['t-1', 't-2'])}>
          {t.select}
        </Button>
        <Button
          size="xs"
          variant="outline"
          onClick={() => ref.current?.setColumnVisibility('venue', !venueVisible)}
        >
          {t.hide}
        </Button>
        <Button
          size="xs"
          variant="outline"
          onClick={() => ref.current?.setColumnPinned('symbol', symbolPinned ? false : 'left')}
        >
          {t.pin}
        </Button>
        <Button
          size="xs"
          variant="outline"
          onClick={() => ref.current?.setColumnSize('price', priceWidth === 120 ? 180 : 120)}
        >
          {t.resize}
        </Button>
        <Button size="xs" variant="outline" onClick={() => ref.current?.moveColumn('venue', 0)}>
          {t.move}
        </Button>
        <Button size="xs" variant="ghost" onClick={() => setState(initialState)}>
          {t.reset}
        </Button>
      </div>
      <div style={{ height: 260 }}>
        <DataGrid
          ref={ref}
          aria-label={t.label}
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          height={240}
          selectionMode="multiple"
          state={state}
          onStateChange={setState}
        />
      </div>
      <output data-testid="example-grid-controlled-state" style={{ fontSize: 12 }}>
        {t.state}: {JSON.stringify(state)}
      </output>
    </div>
  )
}
```

### Realtime cells

1000 deterministic simulated quote rows where only Price and Mark update every 250ms from an application-owned store, with pause, step, and static snapshot controls.

Published source: [`docs/examples/data-grid/realtime.tsx`](../examples/data-grid/realtime.tsx).

```tsx
import { useEffect, useMemo, useState } from 'react'
import { Button, useLocale } from '@xunserver/xui'
import { DataGrid, type DataGridColumn, type DataGridCellKey, type DataGridRealtimeStore } from '@xunserver/xui/data-grid'

interface Quote {
  id: string
  symbol: string
  price: number
  mark: number
  venue: string
  status: string
}

const ROW_COUNT = 1_000
const PHASE = [0, 0.01, -0.01, -100, 900, 0.5, -0.02, 0]

function keyId(key: DataGridCellKey): string {
  return `${key.rowId}:${key.columnId}`
}

function baseValue(rowIndex: number, columnId: string): number {
  const base = 100 + (rowIndex % 37) * 0.25
  return columnId === 'mark' ? base + 0.5 : base
}

function createQuoteStore() {
  const values = new Map<string, number>()
  const listeners = new Map<string, Set<() => void>>()
  let ticks = 0

  const compute = (key: DataGridCellKey): number => {
    const rowIndex = Number(key.rowId.replace(/^rt-/, '')) || 0
    const delta = PHASE[ticks % PHASE.length] ?? 0
    const value = baseValue(rowIndex, key.columnId) + delta
    return Number(Math.max(0, value).toFixed(2))
  }

  const store: DataGridRealtimeStore<number | undefined> = {
    subscribe(key, listener) {
      const id = keyId(key)
      let set = listeners.get(id)
      if (set === undefined) {
        set = new Set()
        listeners.set(id, set)
        if (!values.has(id)) values.set(id, compute(key))
      }
      set.add(listener)
      return () => {
        set?.delete(listener)
      }
    },
    getSnapshot(key) {
      const id = keyId(key)
      if (!values.has(id)) values.set(id, compute(key))
      return values.get(id)
    },
    getServerSnapshot(key) {
      return Number(baseValue(Number(key.rowId.replace(/^rt-/, '')) || 0, key.columnId).toFixed(2))
    },
  }

  return {
    store,
    tick() {
      ticks += 1
      for (const [id, set] of listeners) {
        const [rowId, columnId] = id.split(':') as [string, string]
        values.set(id, compute({ rowId, columnId }))
        for (const listener of [...set]) listener()
      }
    },
    reset() {
      ticks = 0
      for (const [id, set] of listeners) {
        const [rowId, columnId] = id.split(':') as [string, string]
        values.set(id, compute({ rowId, columnId }))
        for (const listener of [...set]) listener()
      }
    },
    subscriptions() {
      return [...listeners.values()].reduce((sum, set) => sum + set.size, 0)
    },
    ticks() {
      return ticks
    },
  }
}

const copy = {
  zh: {
    label: '\u5b9e\u65f6\u884c\u60c5\u7f51\u683c',
    id: '\u7f16\u53f7',
    symbol: '\u6807\u7684',
    price: '\u4ef7\u683c',
    mark: '\u6807\u8bb0\u4ef7',
    venue: '\u4ea4\u6613\u573a\u6240',
    status: '\u72b6\u6001',
    live: '\u5b9e\u65f6 250ms',
    pause: '\u6682\u505c',
    step: '\u5355\u6b65',
    snapshot: '\u9759\u6001\u5feb\u7167',
    running: '\u8fd0\u884c\u4e2d',
    paused: '\u5df2\u6682\u505c',
    staticMode: '\u9759\u6001\u5feb\u7167',
    subscriptions: '\u8ba2\u9605',
  },
  en: {
    label: 'Realtime quote grid',
    id: 'ID',
    symbol: 'Symbol',
    price: 'Price',
    mark: 'Mark',
    venue: 'Venue',
    status: 'Status',
    live: 'Live 250ms',
    pause: 'Pause',
    step: 'Step',
    snapshot: 'Static snapshot',
    running: 'Running',
    paused: 'Paused',
    staticMode: 'Static snapshot',
    subscriptions: 'Subscriptions',
  },
} as const

type Mode = 'live' | 'paused' | 'static'

export default function DataGridRealtime() {
  const t = copy[useLocale().startsWith('zh') ? 'zh' : 'en']
  const data = useMemo(
    () =>
      Array.from({ length: ROW_COUNT }, (_, index): Quote => ({
        id: `rt-${String(index).padStart(4, '0')}`,
        symbol: `SYM${String(index % 100).padStart(3, '0')}`,
        price: Number(baseValue(index, 'price').toFixed(2)),
        mark: Number(baseValue(index, 'mark').toFixed(2)),
        venue: index % 3 === 0 ? 'XNAS' : index % 3 === 1 ? 'XNYS' : 'ARCX',
        status: index % 4 === 0 ? 'Auction' : 'Regular',
      })),
    [],
  )
  const quotes = useMemo(() => createQuoteStore(), [])
  const [mode, setMode] = useState<Mode>('live')
  const [version, setVersion] = useState(0)
  const columns: DataGridColumn<Quote>[] = [
    { id: 'id', header: t.id, width: 100 },
    { id: 'symbol', header: t.symbol, width: 110, sortable: true },
    {
      id: 'price',
      header: t.price,
      width: 110,
      align: 'end',
      sortable: true,
      cell: ({ value, realtimeValue }) => Number(realtimeValue ?? value).toFixed(2),
    },
    {
      id: 'mark',
      header: t.mark,
      width: 110,
      align: 'end',
      sortable: true,
      cell: ({ value, realtimeValue }) => Number(realtimeValue ?? value).toFixed(2),
    },
    { id: 'venue', header: t.venue, width: 100 },
    { id: 'status', header: t.status, width: 100 },
  ]

  useEffect(() => {
    if (mode !== 'live') return
    const timer = window.setInterval(() => {
      quotes.tick()
      setVersion((value) => value + 1)
    }, 250)
    return () => window.clearInterval(timer)
  }, [mode, quotes])

  return (
    <div data-testid="example-data-grid-realtime" style={{ display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
        <Button size="xs" variant={mode === 'live' ? 'primary' : 'outline'} onClick={() => setMode('live')}>
          {t.live}
        </Button>
        <Button size="xs" variant={mode === 'paused' ? 'primary' : 'outline'} onClick={() => setMode('paused')}>
          {t.pause}
        </Button>
        <Button
          size="xs"
          variant="outline"
          disabled={mode === 'static'}
          onClick={() => {
            quotes.tick()
            setVersion((value) => value + 1)
          }}
        >
          {t.step}
        </Button>
        <Button
          size="xs"
          variant={mode === 'static' ? 'primary' : 'outline'}
          onClick={() => {
            quotes.reset()
            setMode('static')
            setVersion((value) => value + 1)
          }}
        >
          {t.snapshot}
        </Button>
        <output data-testid="example-grid-rt-status" style={{ fontSize: 12 }}>
          {mode === 'live' ? t.running : mode === 'paused' ? t.paused : t.staticMode} · {t.subscriptions}{' '}
          {quotes.subscriptions()} · {version}
        </output>
      </div>
      <div style={{ height: 260 }}>
        <DataGrid
          aria-label={t.label}
          rows={data}
          columns={columns}
          getRowId={(row) => row.id}
          height={240}
          rowHeight={32}
          realtime={{
            store: quotes.store,
            columnIds: ['price', 'mark'],
            active: mode !== 'paused',
          }}
        />
      </div>
    </div>
  )
}
```

### Manual sorting

The application sorts rows; the grid displays data and emits callbacks, with a switch to observe rows before the application applies the sort.

Published source: [`docs/examples/data-grid/manual-sorting.tsx`](../examples/data-grid/manual-sorting.tsx).

```tsx
import { useMemo, useState } from 'react'
import { useLocale } from '@xunserver/xui'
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
  { id: 't-4', symbol: 'AMZN', price: 178.05, venue: 'NASDAQ' },
  { id: 't-5', symbol: 'GOOGL', price: 164.8, venue: 'NASDAQ' },
  { id: 't-6', symbol: 'TSLA', price: 245.6, venue: 'NYSE' },
]

const copy = {
  zh: {
    label: '\u624b\u52a8\u6392\u5e8f\u7f51\u683c',
    symbol: '\u6807\u7684',
    price: '\u4ef7\u683c',
    venue: '\u4ea4\u6613\u573a\u6240',
    apply: '\u542f\u7528\u5e94\u7528\u5c42\u6392\u5e8f',
    order: '\u663e\u793a\u987a\u5e8f',
  },
  en: {
    label: 'Manual sorting grid',
    symbol: 'Symbol',
    price: 'Price',
    venue: 'Venue',
    apply: 'Apply application sorting',
    order: 'Visible order',
  },
} as const

export default function DataGridManualSorting() {
  const t = copy[useLocale().startsWith('zh') ? 'zh' : 'en']
  const [sorting, setSorting] = useState<readonly DataGridSort[]>([])
  const [applySorting, setApplySorting] = useState(true)
  const columns: DataGridColumn<Trade>[] = [
    { id: 'symbol', header: t.symbol, width: 120, sortable: true },
    { id: 'price', header: t.price, width: 120, align: 'end', sortable: true },
    { id: 'venue', header: t.venue, width: 120, sortable: true },
  ]
  const visibleRows = useMemo(() => {
    if (!applySorting || sorting.length === 0) return rows
    return [...rows].sort((left, right) => {
      for (const sort of sorting) {
        const leftValue = left[sort.id as keyof Trade]
        const rightValue = right[sort.id as keyof Trade]
        if (leftValue === rightValue) continue
        const direction = leftValue < rightValue ? -1 : 1
        return sort.desc ? -direction : direction
      }
      return 0
    })
  }, [applySorting, sorting])

  return (
    <div data-testid="example-data-grid-manual-sorting" style={{ display: 'grid', gap: 8 }}>
      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
        <input
          type="checkbox"
          checked={applySorting}
          onChange={(event) => setApplySorting(event.target.checked)}
        />
        {t.apply}
      </label>
      <div style={{ height: 240 }}>
        <DataGrid
          aria-label={t.label}
          rows={visibleRows}
          columns={columns}
          getRowId={(row) => row.id}
          height={220}
          manualSorting
          state={{ sorting }}
          onStateChange={(next) => setSorting(next.sorting)}
        />
      </div>
      <output data-testid="example-grid-manual-order" style={{ fontSize: 12 }}>
        {t.order}: {visibleRows.map((row) => row.symbol).join(' → ')}
      </output>
    </div>
  )
}
```

## Related

Related components are listed on the component page.

- [Table](../table.md) — Semantic HTML table with caption, sections, and row headers.
