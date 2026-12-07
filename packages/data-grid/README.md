# @xui/data-grid

`0.x` beta. DataGrid is a separate high-performance subsystem, not an advanced
`Table`. Core `Table` remains a semantic, non-virtualized HTML table and does not
depend on this package.

```css
@import "@xui/theme/trading-dark.css";
@import "@xui/react/styles.css";
@import "@xui/data-grid/styles.css";
```

The stylesheet is separate from Core. The grid owns its scroll viewport; do not
wrap it in a generic ScrollArea.

## Minimal grid

```tsx
import { DataGrid, type DataGridColumn } from '@xui/data-grid'

type Trade = { id: string; symbol: string; price: number; venue: string }

const columns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol', width: 120, sortable: true },
  { id: 'price', header: 'Price', width: 120, align: 'end', sortable: true },
  { id: 'venue', header: 'Venue', width: 100 },
]

export function Blotter({ rows }: { rows: Trade[] }) {
  return (
    <div style={{ height: 400 }}>
      <DataGrid
        aria-label="Trade blotter"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        rowHeight={32}
        selectionMode="multiple"
      />
    </div>
  )
}
```

Row identity is always `getRowId(row)`, never the row index. Duplicate row IDs
throw. Fixed row height is required in 0.x.

## Geometry, density, and client boundary

Grid geometry is fixed in 0.x: `rowHeight` controls body rows (default 32 px) and
the header is 36 px via CSS. `data-xui-density` changes control sizing elsewhere
but deliberately does not resize the grid. `DataGrid` is a Client Component
(`'use client'`); mount it inside a Client Component in Next.js and keep its
props reference-stable.

## Performance contract

Memoize `rows`, `columns`, `getRowId`, the `realtime` object/store, and the state
slices you pass. Stable references let the grid skip sorting, row-ID, and column
model work. `getRowId` is read through a ref so selection or resize does not
rebuild row IDs; its behavior must stay stable. A parent re-render re-runs the
grid renderer, so avoid recreating columns or rows on every parent render.

## Controlled state

```tsx
const [state, setState] = useState<DataGridState>({
  sorting: [],
  rowSelection: [],
  columnOrder: [],
  columnVisibility: {},
  columnSizing: {},
  columnPinning: { left: [], right: [] },
})

<DataGrid state={state} onStateChange={setState} {...props} />
```

`state` may be partial; omitted keys stay uncontrolled. `onStateChange` receives
the normalized full state. Sorting cycles none → ascending → descending → none.
Shift-click adds a secondary sort. Clicking a row or pressing Space toggles
selection according to `selectionMode`. `columnPinning.left` and `.right` are
membership sets; their array order is not semantic. Render order follows
`columnOrder` and the source column order.

## Manual / server sorting

```tsx
<DataGrid
  rows={serverRows}
  manualSorting
  state={{ sorting }}
  onStateChange={(next) => {
    setSorting(next.sorting)
    void fetchRows({ sorting: next.sorting })
  }}
  {...props}
/>
```

`manualSorting` keeps the incoming row order. The grid still reports sorting
state and `aria-sort`; the application owns the request.

## Imperative handle

```tsx
const grid = useRef<DataGridHandle>(null)

grid.current?.focusCell('trade-0042', 'price')
grid.current?.scrollToRow('trade-0042', { align: 'center' })
grid.current?.setColumnPinned('symbol', 'left')
grid.current?.setColumnVisibility('venue', false)
grid.current?.setColumnSize('price', 180)
grid.current?.setColumnOrder(['symbol', 'price', 'venue'])
grid.current?.moveColumn('venue', 0)
grid.current?.getVisibleRange()
```

Column visibility, ordering, pinning, and sizing are state/handle-driven in 0.x.
There is no built-in toolbar. Pointer drag resizes columns and reorders headers.

## Keyboard

The grid has one roving tab stop. The focused cell is the tab stop while it is
mounted; otherwise the first mounted row's first visible cell is the tab stop, so
scrolling never removes the grid from the tab order. The viewport is tabbable
only when the grid has no cells (empty or all columns hidden). Arrow keys move
one cell. Home / End move within the row, Ctrl+Meta+Home / End move to the grid
edges, PageUp / PageDown move by the viewport. Space toggles row selection and
Enter calls `onRowActivate`. Header buttons and controls inside cells keep native
Enter/Space activation; the grid navigator ignores events from interactive
elements. Keyboard and pointer interaction are the Immediate scheduling lane;
realtime paint never blocks them. Realtime publication and resize-derived state
use the frame lane. Row reordering after sorting uses React's deferred lane, so
`aria-sort` and focus commit before the expensive reorder. `handle.element` is the
scroll viewport.

## Realtime cells

XUI does not own the application store. Pass an app-owned store compatible with
`useSyncExternalStore`:

```ts
import type { DataGridRealtimeStore } from '@xui/data-grid'

const store: DataGridRealtimeStore<number> = {
  subscribe({ rowId, columnId }, listener) {
    return appStore.subscribe(`${rowId}:${columnId}`, listener)
  },
  getSnapshot({ rowId, columnId }) {
    return appStore.get(`${rowId}:${columnId}`)
  },
}

const columns: DataGridColumn<Trade>[] = [
  { id: 'symbol', header: 'Symbol' },
  {
    id: 'price',
    header: 'Price',
    cell: ({ realtimeValue, value }) => String(realtimeValue ?? value),
  },
]

<DataGrid
  rows={rows}
  columns={columns}
  getRowId={(row) => row.id}
  realtime={{ store, columnIds: ['price'] }}
  active={panelIsActive}
/>
```

- A cell subscribes to `(rowId, columnId)`, never to the whole `rows[]`.
- `getSnapshot` must return a stable reference while the value is unchanged, as
  `useSyncExternalStore` requires. During SSR the scheduler delegates to
  `getServerSnapshot` when the store provides it.
- Store updates mark dirty keys; `requestAnimationFrame` publishes each dirty key
  once with the latest snapshot. No fixed-timer display scheduler.
- `active={false}` (or a hidden document) pauses visual publication but keeps the
  app store subscriptions. Reactivation publishes the latest snapshot once.
- The grid never unsubscribes application WebSockets or domain sources.
- The documented fixture is
  `fixtures/vite-react/src/DataGridProbe.tsx`; it drives a separate quotes grid
  from a per-key external store and exposes the live subscription count.

## DOM and ARIA

The grid uses `div` + ARIA grid semantics: `role="grid"`, `aria-rowcount`,
`aria-colcount`, `role="row"`, `role="columnheader"`, `role="gridcell"`,
`aria-sort`, `aria-selected`, `aria-colindex`, and a sticky header row. The
scroll viewport is the only scroll owner.

Stable classes:

```text
.xui-data-grid
.xui-data-grid-viewport
.xui-data-grid-header
.xui-data-grid-header-cell
.xui-data-grid-sort
.xui-data-grid-resize-handle
.xui-data-grid-body
.xui-data-grid-row
.xui-data-grid-cell
.xui-data-grid-empty
```

Stable state attributes: `data-selection-mode`, `data-column-id`, `data-row-id`,
`data-row-index`, `data-row-parity`, `data-pinned`, `data-selected`,
`data-focused`, `data-align`. Component variables use the `--data-grid-*` prefix
and map semantic `--xui-*` tokens only. Rows use `data-row-parity` for stable
zebra striping, so scrolling does not shift the stripes. Row hover uses
`--xui-surface-raised`; `data-focused` is present only while a cell actually has
focus, so the grid does not paint an initial focus ring.

## Benchmark

The frozen scenario is in `bench/scenario.json`: 100,000 rows × 12 columns,
28 px rows, 1440 × 900 viewport, fixed-row virtualization, local numeric sort,
two realtime columns, and 6,000 updates (30 publications/second × 1,000 keys ×
20%). `pnpm bench:data-grid:check` compares calibrated timings to
`bench/baseline.json` with a documented 50% tolerance and requires measured
structural metrics (mounted rows, scheduler subscription counts, coalescing) to
match exactly. It also measures selection + resize model work on an already
sorted dataset without re-running the sort. CI runs the check; the component
tests assert the rendered per-cell subscription path directly.

## Engine boundary

TanStack Virtual is the only engine in 0.x. It is imported only by
`src/engine/adapter.ts`. `use-grid-virtualizer` exposes a narrow XUI interface
(items, total size, viewport height, visible range, scroll-to-index), so the
component does not consume engine objects. `overscan` is an XUI prop meaning the
extra rows rendered above and below the viewport, not an engine passthrough.
Public declarations expose only `DataGridColumn<T>`, `DataGridState`,
`DataGridHandle`, and the realtime store types; no engine types appear in
`dist/index.d.ts`. The engine decision and the deferred TanStack Table evaluation
are recorded in
[`docs/adr/GRID-001-data-grid-engine.md`](../../docs/adr/GRID-001-data-grid-engine.md).

## Deferred in 0.x

Cell editing, range selection, clipboard, grouping/aggregation, TreeGrid, dynamic
row height, column virtualization, a built-in column toolbar, keyboard column
resize/reorder, CSS containment, and server pagination are not part of the beta.


## Runtime identity and interactive cells

- `getRowId` is read through a ref: changing the function identity between
  renders does not rebuild the row-ID map. Changing the **row data** or its IDs
  still updates selection and focus by ID; keep IDs stable for a given logical
  row.
- Cell content may contain its own focusable controls. Those controls keep
  native activation and do not select or activate the row; the grid keyboard
  handler only claims keys that originate on grid cells, not on nested
  interactive elements.
- The grid has one tab stop: the viewport in an empty grid, or the roving body
  cell. Header sort buttons and resize separators are `tabIndex={-1}`; focus a
  header cell from the first body row with ArrowUp, move between header cells
  with Left/Right, and enter its controls with ArrowDown/Enter/Space. From the
  sort button ArrowRight moves to the resize handle; ArrowLeft/Right adjust the
  width and ArrowUp returns to the sort button.
- The column resize separator exposes `aria-valuenow`/`valuemin`/`valuemax`,
  `aria-orientation`, and an accessible name; the ARIA bounds are the resolved
  column limits. Left/Right adjust the width by 16px and clamp.
