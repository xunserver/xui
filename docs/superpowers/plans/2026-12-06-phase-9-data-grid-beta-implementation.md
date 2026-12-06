# Phase 9 DataGrid Beta Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `@xui/data-grid` as an independent `0.x` beta that implements the §28 included list — fixed-height row virtualization, sorting, row selection, column resizing/visibility/reorder/pinning, sticky header, keyboard grid navigation, controlled state, manual/server sorting, and per-cell realtime subscriptions — without turning `Table` into a grid, without owning the application's realtime store, and without letting any engine type into the public contract.

**Architecture:** The public API is a single `DataGrid` component plus `DataGridColumn<T>`, `DataGridState`, `DataGridHandle`, and realtime store types. Internally the flow is:

```text
Public API (src/types.ts, src/data-grid.tsx)
        │
        ▼
XUI Grid Model (src/model/*)
        │
        ├─ Virtualizer (src/engine/adapter.ts → TanStack Virtual)
        └─ Interaction (src/interaction/*)
        │
        ▼
XUI Renderer (src/renderer/*)
        │
        ▼
DOM / ARIA (div + role="grid")
```

The XUI Grid Model owns column order/visibility/sizing/pinning, stable-row sorting, selection, and controlled-state normalization. TanStack Virtual is the only third-party engine in 0.x and is imported only by `src/engine/adapter.ts`. TanStack Table is deliberately deferred; the rationale and revisit trigger are recorded in `docs/adr/GRID-001-data-grid-engine.md`.

**Tech Stack:** React 19.1, TypeScript 5.9 (`NodeNext`, strict, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`), pnpm 11.25, Node >= 22.13, Vitest 3.2.4 + jsdom 31.0.1, Playwright 1.55.0, Vite 7.1.12, `@tanstack/react-virtual` 3.14.32 behind the XUI engine adapter.

**Spec:** `docs/architecture.md` §§2 (ARCH-017/018/019), 4.4, 8.2–8.3, 10–12, 24–28, 34, 36–44, 45–50, 53–58, 62; scope `docs/superpowers/plans/2026-09-16-phase-9-data-grid-beta.md`; phase index `docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md`; ADRs `GRID-001`, `PRIM-001`, `DS-001`.

## Global Constraints

Every task implicitly includes this section.

- ARCH-001: Core Components must not depend on trading business semantics.
- ARCH-002: Trading is the default Theme, not the Component API.
- ARCH-003: Tailwind is an Integration Layer, not a Core runtime/build dependency.
- ARCH-004: Component correctness must not depend on the host Tailwind compiler scanning XUI source or `node_modules`.
- ARCH-005: Semantic Tokens are the stable public Theme Contract.
- ARCH-006: Visual values use CSS Variables + CSS Cascade.
- ARCH-007: React Context must not carry visual token values.
- ARCH-008: Native elements should preserve native semantics and native React APIs whenever practical.
- ARCH-009: Complex interaction algorithms should use a mature Behavior Engine rather than custom reimplementation.
- ARCH-010: Third-party engine APIs/types must not leak into XUI Public API.
- ARCH-011: State vocabulary is semantic and consistent: `open`, `value`, `checked`, `pressed`, `invalid`, etc.
- ARCH-012: Generic CSS layout belongs to Tailwind; XUI should not create a parallel Box/Stack/Flex DSL.
- ARCH-013: Correct state boundaries are more important than blanket memoization.
- ARCH-014: Data fetching, persistence, routing, form state and domain state are application responsibilities.
- ARCH-015: Documented CSS classes, data attributes, CSS variables and behavioral defaults are SemVer-governed public contracts.
- ARCH-016: XUI v1 does not implement a Docking / IDE Workspace engine.
- ARCH-017: DataGrid is a separate high-performance subsystem, not an advanced `Table`.
- ARCH-018: XUI does not own the application's realtime / market-data store.
- ARCH-019: Accessibility is default behavior, not an optional feature flag.
- ARCH-020: After Architecture Freeze, implementation evidence takes priority over further speculative architecture expansion.
- `@xui/data-grid` may depend on `@xui/react`; `@xui/react` must keep zero dependency on `@xui/data-grid`, TanStack, or any virtualization package.
- Core `Table` (Phase 6) is not touched. Do not add grid props to `Table`.
- Public `.d.ts` must contain no `@tanstack/*` import, no `ColumnDef`, `Table`, `TableState`, `Virtualizer`, `VirtualItem`, `RowSelectionState`, `SortingState`, or `VisibilityState` engine type.
- Only `src/engine/adapter.ts` may import `@tanstack/*`. All other source files import the adapter or XUI model modules.
- No engine CSS variables, data attributes, or class names in `styles.css` or README.
- No `window` / `document` / `localStorage` / `ResizeObserver` at module top level. `DataGrid` and interactive internals carry `'use client'`.
- Row identity is `getRowId(row)`, never the row index. Duplicate column IDs are a boundary error and throw.
- Fixed row height only. No dynamic row height, column virtualization, editing, range selection, clipboard, grouping, aggregation, or TreeGrid.
- The public API uses `sorting` (`{ id, desc }[]`), `rowSelection` (`string[]`), `columnVisibility`, `columnOrder`, `columnSizing`, and `columnPinning`. Do not expose engine state names.
- Realtime: a cell subscribes to `(rowId, columnId)`; no cell subscribes to the whole `rows[]`. Frame publication uses `requestAnimationFrame`, never a fixed 16 ms timer. Inactive views pause visual notification but do not unsubscribe the app store.
- CSS is a separate `@xui/data-grid/styles.css` import, only `.xui-data-grid*` classes and documented `data-*` state attributes. No `!important`, no global element styling, no engine assumptions.
- Do not touch mutable git config. Commit with `git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit ...`. End commit messages with a blank line then `Co-Authored-By: Claude Code <noreply@anthropic.com>`.
- Do not disable, skip, or `--no-verify` a check.

## Engine Decision

`docs/adr/GRID-001-data-grid-engine.md` records:

- **Use** `@tanstack/react-virtual` 3.14.32 for virtualization. It owns scrolling, viewport measurement, overscan, item measurement, and `scrollToIndex`, which are the parts of grid interaction that benefit most from a mature engine (ARCH-009).
- **Defer** TanStack Table in 0.x. The beta excludes filtering, grouping, aggregation, editing, and column virtualization. A table engine would allocate a `Row` object for every logical row and rebuild that model on data changes, which works against §43 and the fixed-height performance target. The beta column model is small, deterministic, and directly testable; it remains XUI-owned.
- **Revisit** TanStack Table (or another table engine) in a later ADR when grouping/aggregation, editing, or column virtualization enter scope.
- The engine is a direct implementation dependency of `@xui/data-grid`, not a peer dependency. Consumers never install, version-match, or configure it (§53).
- Replacing the engine means rewriting `src/engine/adapter.ts` and `src/grid/use-grid-virtualizer.ts`, not the public API.

## Public Contract Decisions

`packages/data-grid/src/index.ts` exports exactly:

```ts
export { DataGrid } from './data-grid.js'
export type {
  DataGridCellContext,
  DataGridCellKey,
  DataGridColumn,
  DataGridColumnPinning,
  DataGridHandle,
  DataGridHeaderContext,
  DataGridProps,
  DataGridRealtimeOptions,
  DataGridRealtimeStore,
  DataGridRowId,
  DataGridSelectionMode,
  DataGridSort,
  DataGridState,
  DataGridStateUpdater,
} from './types.js'
```

`packages/data-grid/package.json` exports exactly:

```json
{
  ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js" },
  "./styles.css": "./dist/styles.css",
  "./package.json": "./package.json"
}
```

No internal subpaths. No default export. No `DataGridRoot`, `DataGridBody`, or other compound aliases in 0.x.

### Types

```ts
export type DataGridRowId = string
export type DataGridSelectionMode = 'none' | 'single' | 'multiple'

export interface DataGridSort {
  readonly id: string
  readonly desc: boolean
}

export interface DataGridColumnPinning {
  readonly left: readonly string[]
  readonly right: readonly string[]
}

export interface DataGridState {
  readonly sorting: readonly DataGridSort[]
  readonly rowSelection: readonly DataGridRowId[]
  readonly columnOrder: readonly string[]
  readonly columnVisibility: Readonly<Record<string, boolean>>
  readonly columnSizing: Readonly<Record<string, number>>
  readonly columnPinning: DataGridColumnPinning
}

export type DataGridStateUpdater =
  | DataGridState
  | ((previous: DataGridState) => DataGridState)

export interface DataGridHeaderContext<T> {
  readonly column: DataGridColumn<T>
  readonly sortDirection: 'asc' | 'desc' | false
}

export interface DataGridCellContext<T> {
  readonly row: T
  readonly rowId: DataGridRowId
  readonly column: DataGridColumn<T>
  readonly rowIndex: number
  readonly columnIndex: number
  readonly value: unknown
  readonly realtimeValue: unknown
}

export interface DataGridColumn<T> {
  readonly id: string
  readonly header: React.ReactNode | ((context: DataGridHeaderContext<T>) => React.ReactNode)
  readonly accessor?: ((row: T) => unknown) | undefined
  readonly cell?: ((context: DataGridCellContext<T>) => React.ReactNode) | undefined
  readonly sortable?: boolean | undefined
  readonly sortComparator?: ((a: T, b: T) => number) | undefined
  readonly resizable?: boolean | undefined
  readonly width?: number | undefined
  readonly minWidth?: number | undefined
  readonly maxWidth?: number | undefined
  readonly align?: 'start' | 'center' | 'end' | undefined
}

export interface DataGridCellKey {
  readonly rowId: DataGridRowId
  readonly columnId: string
}

export interface DataGridRealtimeStore<TValue = unknown> {
  subscribe(key: DataGridCellKey, listener: () => void): () => void
  getSnapshot(key: DataGridCellKey): TValue
  getServerSnapshot?(key: DataGridCellKey): TValue
}

export interface DataGridRealtimeOptions<TValue = unknown> {
  readonly store: DataGridRealtimeStore<TValue>
  readonly columnIds?: readonly string[] | undefined
  readonly active?: boolean | undefined
}

export interface DataGridProps<T> {
  readonly rows: readonly T[]
  readonly columns: readonly DataGridColumn<T>[]
  readonly getRowId: (row: T) => DataGridRowId
  readonly rowHeight?: number | undefined
  readonly overscan?: number | undefined
  readonly height?: number | string | undefined
  readonly selectionMode?: DataGridSelectionMode | undefined
  readonly manualSorting?: boolean | undefined
  readonly state?: Partial<DataGridState> | undefined
  readonly defaultState?: Partial<DataGridState> | undefined
  readonly onStateChange?: ((state: DataGridState) => void) | undefined
  readonly onRowActivate?: ((row: T) => void) | undefined
  readonly realtime?: DataGridRealtimeOptions | undefined
  readonly active?: boolean | undefined
  readonly emptyMessage?: React.ReactNode
  readonly getRowLabel?: ((row: T) => string) | undefined
  readonly className?: string | undefined
  readonly style?: React.CSSProperties | undefined
  readonly id?: string | undefined
  readonly 'aria-label'?: string | undefined
  readonly 'aria-labelledby'?: string | undefined
  readonly 'aria-describedby'?: string | undefined
  readonly 'data-testid'?: string | undefined
}

export interface DataGridHandle {
  readonly element: HTMLDivElement | null
  focusCell(rowId: DataGridRowId, columnId: string): void
  scrollToRow(rowId: DataGridRowId, options?: DataGridScrollOptions): void
  scrollToIndex(index: number, options?: DataGridScrollOptions): void
  getVisibleRange(): { startIndex: number; endIndex: number } | null
  getState(): DataGridState
  setState(updater: DataGridStateUpdater): void
  setSorting(sorting: readonly DataGridSort[]): void
  toggleSort(columnId: string, additive?: boolean): void
  setRowSelection(rowIds: readonly DataGridRowId[]): void
  setColumnVisibility(columnId: string, visible: boolean): void
  setColumnPinned(columnId: string, position: 'left' | 'right' | false): void
  setColumnOrder(columnIds: readonly string[]): void
  setColumnSize(columnId: string, width: number): void
  moveColumn(columnId: string, targetIndex: number): void
}
```

`DataGridScrollOptions = { align?: 'start' | 'center' | 'end' | 'auto' }`.

### Structural classes, states, and variables

| Surface | Contract |
| --- | --- |
| Root | `.xui-data-grid`, `data-selection-mode` |
| Scroll viewport | `.xui-data-grid-viewport`, `role="grid"`, `aria-rowcount`, `aria-colcount`, `aria-multiselectable` |
| Header | `.xui-data-grid-header`, `role="row"`, `aria-rowindex="1"` |
| Header cell | `.xui-data-grid-header-cell`, `role="columnheader"`, `aria-colindex`, `aria-sort`, `data-column-id`, `data-pinned` |
| Sort control | `.xui-data-grid-sort`, `.xui-data-grid-sort-indicator` |
| Resize handle | `.xui-data-grid-resize-handle`, `role="separator"`, `aria-orientation="vertical"` |
| Body | `.xui-data-grid-body` |
| Row | `.xui-data-grid-row`, `role="row"`, `aria-rowindex`, `aria-selected`, `data-selected` |
| Cell | `.xui-data-grid-cell`, `role="gridcell"`, `aria-colindex`, `data-column-id`, `data-row-id`, `data-pinned`, `data-focused` |
| Empty | `.xui-data-grid-empty` |
| Component variables | `--data-grid-bg`, `--data-grid-header-bg`, `--data-grid-row-bg`, `--data-grid-row-alt-bg`, `--data-grid-border`, `--data-grid-fg`, `--data-grid-muted-fg`, `--data-grid-selected-bg`, `--data-grid-focus-ring` |

All variables map semantic tokens (`--xui-*`) only. No `color` / `variant` / `density` props on `DataGrid`; density and theme stay CSS-only.

### Behavior defaults

- `rowHeight = 32`, `overscan = 8`, `selectionMode = 'none'`, `manualSorting = false`, `active = true`.
- Sorting cycles `none → ascending → descending → none`. Shift-click adds/toggles a secondary sort.
- `null` / `undefined` sort values always sort last, in both directions.
- `selectionMode="single"` replaces selection; `"multiple"` toggles; `"none"` ignores row activation.
- Clicking a row selects it when selection is enabled. Space toggles the focused row. Enter calls `onRowActivate`.
- Keyboard: Arrow keys, Home/End, Ctrl/Meta+Home/End, PageUp/PageDown. Interaction runs in the Immediate lane.
- Column resize is pointer-driven and coalesced to one state update per animation frame.
- Realtime cells subscribe to `(rowId, columnId)`. Publication is frame-batched. `active={false}` pauses visual publication but keeps subscriptions; reactivation flushes the latest snapshot once.
- The grid viewport is the only scroll owner. No `ScrollArea` wrapper.

## File Structure

```text
xui/
├─ packages/data-grid/
│  ├─ package.json                                  # MODIFY: @tanstack/react-virtual, bench scripts
│  ├─ README.md                                     # MODIFY: beta contract and realtime fixture
│  ├─ bench/
│  │  ├─ README.md                                  # CREATE: frozen scenario + tolerance
│  │  ├─ bench.mjs                                  # CREATE: run / --check
│  │  ├─ scenario.json                              # CREATE: frozen knobs
│  │  └─ baseline.json                              # CREATE: committed baseline
│  └─ src/
│     ├─ index.ts                                   # CREATE: public exports only
│     ├─ types.ts                                   # CREATE: public types only
│     ├─ data-grid.tsx                              # CREATE: public component + handle
│     ├─ styles.css                                 # CREATE: .xui-data-grid* rules
│     ├─ engine/
│     │  └─ adapter.ts                              # CREATE: only @tanstack import
│     ├─ model/
│     │  ├─ state.ts                                # CREATE
│     │  ├─ columns.ts                              # CREATE
│     │  ├─ sorting.ts                              # CREATE
│     │  ├─ selection.ts                            # CREATE
│     │  └─ values.ts                               # CREATE
│     ├─ interaction/
│     │  ├─ keyboard.ts                             # CREATE
│     │  └─ resize.ts                               # CREATE
│     ├─ realtime/
│     │  ├─ frame-scheduler.ts                      # CREATE
│     │  ├─ use-cell-snapshot.ts                    # CREATE
│     │  └─ use-document-active.ts                  # CREATE
│     ├─ grid/
│     │  ├─ use-grid-state.ts                       # CREATE
│     │  ├─ use-grid-virtualizer.ts                 # CREATE
│     │  └─ use-raf-throttle.ts                     # CREATE
│     └─ renderer/
│        ├─ grid-header.tsx                         # CREATE
│        ├─ grid-row.tsx                            # CREATE
│        ├─ grid-cell.tsx                           # CREATE
│        └─ cell-style.ts                           # CREATE
├─ tests/
│  ├─ data-grid/
│  │  ├─ state.test.ts                              # CREATE
│  │  ├─ columns.test.ts                            # CREATE
│  │  ├─ sorting.test.ts                            # CREATE
│  │  ├─ interaction.test.ts                        # CREATE
│  │  └─ frame-scheduler.test.ts                    # CREATE
│  ├─ components/data-grid.test.tsx                 # CREATE (jsdom)
│  ├─ browser/data-grid.spec.ts                     # CREATE
│  ├─ architecture/phase-9-contract.test.ts         # CREATE
│  ├─ architecture/ci-workflow.test.ts              # MODIFY: benchmark step
│  ├─ consumer/public-api.tsx                       # MODIFY: DataGrid positive/negative API
│  └─ package-artifact/packed-install.test.ts       # MODIFY: data-grid tarball
├─ fixtures/vite-react/
│  ├─ package.json                                  # MODIFY: @xui/data-grid workspace dep
│  └─ src/
│     ├─ index.css                                  # MODIFY: data-grid styles import
│     ├─ DataGridProbe.tsx                          # CREATE: grid + realtime store
│     └─ App.tsx                                    # MODIFY: mount probe
├─ docs/adr/GRID-001-data-grid-engine.md            # CREATE
├─ docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md  # MODIFY: link this plan
├─ .changeset/phase-9-data-grid-beta.md             # CREATE
├─ .github/workflows/ci.yml                         # MODIFY: benchmark check step
└─ package.json                                     # MODIFY: bench:data-grid scripts
```

Implementation is sequential. The slices share `types.ts`, `data-grid.tsx`, `styles.css`, the public export map, the fixture, and the lockfile, so parallel subagents would conflict. The plan records the slices; execution uses one worker.

---

## Slice 1 — XUI Grid Model

### Task 1: Public state normalization and controlled updater

**Files:**
- Create: `packages/data-grid/src/types.ts`
- Create: `packages/data-grid/src/model/state.ts`
- Test: `tests/data-grid/state.test.ts`

**Interfaces:**
- Produces `DataGridState`, `DataGridSort`, `DataGridColumnPinning`, `DataGridStateUpdater`, and defaults.
- `DEFAULT_DATA_GRID_STATE` is frozen: empty sorting/selection/order, empty visibility/sizing, `{ left: [], right: [] }` pinning.
- `normalizeState(partial?: Partial<DataGridState>): DataGridState` copies arrays and records, removes duplicate ids from `sorting`, `rowSelection`, `columnOrder`, `columnPinning.left/right`, and keeps first-seen order.
- `resolveStateUpdate(updater: DataGridStateUpdater, previous: DataGridState): DataGridState` resolves function updaters and normalizes.
- `dataGridStatesEqual(a, b): boolean` compares the six state fields shallowly (arrays element-wise, records by key) so no-op updates do not call `onStateChange`.

- [ ] **Step 1: Write failing state tests**

Create `tests/data-grid/state.test.ts` with at least:

```ts
import { describe, expect, it } from 'vitest'
import {
  DEFAULT_DATA_GRID_STATE,
  dataGridStatesEqual,
  normalizeState,
  resolveStateUpdate,
} from '../../packages/data-grid/src/model/state.ts'

describe('DataGrid state', () => {
  it('normalizes a partial state without mutating the input', () => {
    const input = {
      sorting: [{ id: 'price', desc: false }, { id: 'price', desc: true }],
      rowSelection: ['b', 'a', 'b'],
      columnOrder: ['price', 'symbol', 'price'],
      columnVisibility: { venue: false },
      columnSizing: { price: 180 },
      columnPinning: { left: ['symbol'], right: ['pnl'] },
    }
    const state = normalizeState(input)
    expect(state.sorting).toEqual([{ id: 'price', desc: false }])
    expect(state.rowSelection).toEqual(['b', 'a'])
    expect(state.columnOrder).toEqual(['price', 'symbol'])
    expect(state.columnPinning).toEqual({ left: ['symbol'], right: ['pnl'] })
    expect(input.rowSelection).toEqual(['b', 'a', 'b'])
  })

  it('returns the default state for an empty partial', () => {
    expect(normalizeState()).toEqual(DEFAULT_DATA_GRID_STATE)
  })

  it('resolves functional updaters against the previous state', () => {
    const previous = normalizeState({ rowSelection: ['a'] })
    const next = resolveStateUpdate(
      (state) => ({ ...state, rowSelection: [...state.rowSelection, 'b'] }),
      previous,
    )
    expect(next.rowSelection).toEqual(['a', 'b'])
  })

  it('detects equal states and different states', () => {
    expect(dataGridStatesEqual(normalizeState(), normalizeState())).toBe(true)
    expect(
      dataGridStatesEqual(normalizeState(), normalizeState({ sorting: [{ id: 'price', desc: false }] })),
    ).toBe(false)
  })
})
```

- [ ] **Step 2: Run and confirm failure**

Run: `pnpm test -- tests/data-grid/state.test.ts`

Expected: FAIL because `packages/data-grid/src/model/state.ts` does not exist.

- [ ] **Step 3: Implement state normalization**

Create `packages/data-grid/src/model/state.ts` with `normalizeState`, `resolveStateUpdate`, `dataGridStatesEqual`, and `DEFAULT_DATA_GRID_STATE`. Use `Object.freeze` for the default object and nested empty arrays, but return fresh mutable copies from `normalizeState`. Do not import React or any engine.

- [ ] **Step 4: Run and confirm pass**

Run: `pnpm test -- tests/data-grid/state.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/data-grid/src/types.ts packages/data-grid/src/model/state.ts tests/data-grid/state.test.ts
git -c user.name='xunserver' -c user.email='16137311+xunserver@users.noreply.github.com' commit -m "feat(data-grid): add controlled grid state model" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

### Task 2: Column model

**Files:**
- Create: `packages/data-grid/src/model/columns.ts`
- Test: `tests/data-grid/columns.test.ts`

**Interfaces:**
- `DEFAULT_COLUMN_WIDTH = 160`, `DEFAULT_MIN_COLUMN_WIDTH = 60`, `DEFAULT_MAX_COLUMN_WIDTH = 800`.
- `resolveColumns<T>(columns, state): ResolvedColumns<T>`.
- `ResolvedColumn<T>`: `{ id, column, index, group: 'left' | 'center' | 'right', size, start, visible }` where `start` is the sticky left offset for `left`, the sticky right offset for `right`, and `0` for `center`; `index` is the final render index across `left + center + right`.
- `ResolvedColumns<T>`: `{ all, visible, left, center, right, totalWidth, byId }`.
- Ordering: source order, then apply `state.columnOrder` (listed ids first in that order, unlisted source ids appended, unknown ids ignored).
- Visibility: `state.columnVisibility[id] === false` hides.
- Pinning: `state.columnPinning.left` / `.right`; left wins if an id appears in both; duplicate pin ids are deduped.
- Sizing: `state.columnSizing[id] ?? column.width ?? 160`, clamped by `column.minWidth ?? 60` and `column.maxWidth ?? 800`.
- Duplicate column IDs throw `Error` with the id in the message.

- [ ] **Step 1: Write failing column tests**

Cover: source order, order override with appended columns, visibility, left/right offsets, clamping, duplicate id throw, and unknown ids in order/pinning ignored. Use literal expected arrays; do not recompute with the implementation.

Example:

```ts
const columns = [
  { id: 'symbol', header: 'Symbol', width: 100 },
  { id: 'price', header: 'Price', width: 120, minWidth: 80 },
  { id: 'venue', header: 'Venue', width: 140 },
]
const resolved = resolveColumns(columns, normalizeState({
  columnOrder: ['venue', 'symbol'],
  columnVisibility: { price: false },
  columnPinning: { left: ['symbol'], right: ['venue'] },
}))
expect(resolved.visible.map((c) => c.id)).toEqual(['symbol', 'venue'])
expect(resolved.left[0]).toMatchObject({ id: 'symbol', start: 0, size: 100 })
expect(resolved.right[0]).toMatchObject({ id: 'venue', start: 0, size: 140 })
expect(resolved.totalWidth).toBe(240)
```

- [ ] **Step 2: Run and confirm failure**

Run: `pnpm test -- tests/data-grid/columns.test.ts`

Expected: FAIL because the module does not exist.

- [ ] **Step 3: Implement `resolveColumns`**

Pure function only. No React, no engine imports. Return `byId` as a `Map`.

- [ ] **Step 4: Run and confirm pass**

Run: `pnpm test -- tests/data-grid/columns.test.ts`

- [ ] **Step 5: Commit**

Use message `feat(data-grid): add column order, visibility, sizing, and pinning model`.

### Task 3: Stable sorting

**Files:**
- Create: `packages/data-grid/src/model/values.ts`
- Create: `packages/data-grid/src/model/sorting.ts`
- Test: `tests/data-grid/sorting.test.ts`

**Interfaces:**
- `getColumnValue<T>(row, column): unknown` uses `column.accessor` or `(row as Record<string, unknown>)[column.id]` when `row` is an object; otherwise `undefined`.
- `compareValues(a, b): number` handles number, bigint, boolean, Date, string (code-unit order), and falls back to `String`.
- `sortRows<T>(rows, columnsById, sorting): readonly T[]` returns the same array reference when `sorting` is empty; otherwise returns a new stable array. `null` / `undefined` values sort last in both directions. Custom `sortComparator` receives rows; its result is negated for descending. Ties fall back to original index.
- Multi-sort applies entries in order.

- [ ] **Step 1: Write failing sorting tests**

```ts
const rows = [
  { id: 'a', price: 3, symbol: 'CCC' },
  { id: 'b', price: 1, symbol: 'AAA' },
  { id: 'c', price: 2, symbol: 'BBB' },
  { id: 'd', price: null, symbol: 'DDD' },
]
expect(sortRows(rows, columns, [{ id: 'price', desc: false }]).map((r) => r.id))
  .toEqual(['b', 'c', 'a', 'd'])
expect(sortRows(rows, columns, [{ id: 'price', desc: true }]).map((r) => r.id))
  .toEqual(['a', 'c', 'b', 'd'])
expect(sortRows(rows, columns, [{ id: 'symbol', desc: false }]).map((r) => r.id))
  .toEqual(['b', 'c', 'a', 'd'])
```

Also cover stable ties (same price keeps input order), multi-sort, custom comparator, and the empty-sort same-reference case.

- [ ] **Step 2: Run and confirm failure**

Run: `pnpm test -- tests/data-grid/sorting.test.ts`

- [ ] **Step 3: Implement values and sorting**

Decorate with `{ row, index }`, sort with the comparator chain, then map. Handle nullish before applying direction so nulls stay last.

- [ ] **Step 4: Run and confirm pass**

Run: `pnpm test -- tests/data-grid/sorting.test.ts`

- [ ] **Step 5: Commit**

Use message `feat(data-grid): add stable multi-column sorting model`.

### Task 4: Selection, keyboard targets, and resize clamping

**Files:**
- Create: `packages/data-grid/src/model/selection.ts`
- Create: `packages/data-grid/src/interaction/keyboard.ts`
- Create: `packages/data-grid/src/interaction/resize.ts`
- Test: `tests/data-grid/interaction.test.ts`

**Interfaces:**
- `toggleRowSelection(mode, current, rowId): readonly string[]`.
- `nextGridCell(input, context): GridKeyResult` with `{ rowIndex, columnIndex, handled, select, activate }`. Context: `{ rowCount, columnCount, rowIndex, columnIndex, pageSize }`.
- `clampColumnWidth(width, min, max): number` (finite, integer rounding not required; clamp handles NaN/Infinity by returning `min`).
- `nextSorting(current, columnId, additive): readonly DataGridSort[]` (place in `model/sorting.ts`).

- [ ] **Step 1: Write failing tests**

Cover single/multiple/none selection, Arrow keys at edges, Home/End, Ctrl+Home/End, PageUp/PageDown clamping, Space (`select`), Enter (`activate`), unhandled keys, and sort cycling with/without additive.

- [ ] **Step 2: Run and confirm failure**

Run: `pnpm test -- tests/data-grid/interaction.test.ts`

- [ ] **Step 3: Implement the pure functions**

No DOM, no React.

- [ ] **Step 4: Run and confirm pass**

Run: `pnpm test -- tests/data-grid/interaction.test.ts`

- [ ] **Step 5: Commit**

Use message `feat(data-grid): add selection, keyboard, resize, and sort interaction model`.

---

## Slice 2 — Engine Adapter and Renderer

### Task 5: Engine adapter and virtualizer hook

**Files:**
- Create: `packages/data-grid/src/engine/adapter.ts`
- Create: `packages/data-grid/src/grid/use-grid-virtualizer.ts`
- Modify: `packages/data-grid/package.json` (add `"@tanstack/react-virtual": "3.14.32"`)
- Modify: `pnpm-lock.yaml` (via `pnpm install`)

**Interfaces:**
- `adapter.ts` is the only `@tanstack/*` importer. It re-exports `useVirtualizer` and the `VirtualItem` / `Rect` types with XUI-internal names:
  - `useXuiVirtualizer(options: XuiVirtualizerOptions): XuiVirtualizer`
  - `XuiVirtualItem = { index: number; start: number; size: number; key: string | number }`
  - `XuiVirtualizer = { getVirtualItems(): XuiVirtualItem[]; getTotalSize(): number; scrollToIndex(index, options?): void; scrollRect: { width: number; height: number } | null; range: { startIndex: number; endIndex: number } | null }`
- `use-grid-virtualizer.ts` calls the adapter. It passes `count`, `getScrollElement`, `estimateSize: () => rowHeight`, `overscan`, `getItemKey`, and:
  - always `initialRect: { width: 0, height: rowHeight * 20 }` so SSR and hydration render a deterministic window;
  - when `typeof ResizeObserver === 'undefined'` (jsdom/SSR), also `observeElementRect: () => {}` so the initial rect is not overwritten by a zero measurement.
- The hook has no module-top-level browser globals.

- [ ] **Step 1: Add the dependency and install**

Run: `pnpm add --filter @xui/data-grid @tanstack/react-virtual@3.14.32`

Expected: `packages/data-grid/package.json` gains the exact dependency and `pnpm-lock.yaml` updates.

- [ ] **Step 2: Write a failing adapter-boundary test**

Create `tests/architecture/phase-9-contract.test.ts` now with the engine-boundary assertion:

```ts
it('imports engine packages only from the data-grid adapter', () => {
  const files = walk(path.join(repoRoot(), 'packages/data-grid/src'))
  const offenders = files
    .filter((file) => !file.endsWith('engine/adapter.ts'))
    .filter((file) => readFileSync(file, 'utf8').includes('@tanstack/'))
  expect(offenders).toEqual([])
})
```

Run: `pnpm test -- tests/architecture/phase-9-contract.test.ts`

Expected: FAIL because the adapter does not exist yet.

- [ ] **Step 3: Implement the adapter and virtualizer hook**

`adapter.ts` starts with `'use client'` and contains the only TanStack import. `use-grid-virtualizer.ts` is internal and uses the adapter.

- [ ] **Step 4: Run the boundary test and typecheck**

Run: `pnpm test -- tests/architecture/phase-9-contract.test.ts && pnpm typecheck`

Expected: PASS. Typecheck proves the adapter types are usable.

- [ ] **Step 5: Commit**

Use message `feat(data-grid): add TanStack Virtual adapter and fixed-row virtualizer`.

### Task 6: Controlled-state hook

**Files:**
- Create: `packages/data-grid/src/grid/use-grid-state.ts`

**Interfaces:**
- `useGridState(options): readonly [DataGridState, (updater: DataGridStateUpdater) => void]`.
- Controlled keys come from `options.state`; uncontrolled keys come from internal state seeded by `options.defaultState`.
- `setState` normalizes the updater, skips `onStateChange` when `dataGridStatesEqual` is true, always updates internal state (so switching from uncontrolled to controlled does not lose state), and calls `onStateChange` with the normalized full state.
- The returned `setState` is stable across renders.

- [ ] **Step 1: Add a jsdom test through `DataGrid` later**

This hook is exercised by `tests/components/data-grid.test.tsx` in Task 7. Do not write a separate hook-only test; the public seam is the component.

- [ ] **Step 2: Implement the hook**

Use `useState`, `useRef`, `useCallback`, and `useMemo`. No context, no token values.

- [ ] **Step 3: Commit with Task 7**

### Task 7: Public component, ARIA renderer, and sticky header

**Files:**
- Create: `packages/data-grid/src/data-grid.tsx`
- Create: `packages/data-grid/src/renderer/grid-header.tsx`
- Create: `packages/data-grid/src/renderer/grid-row.tsx`
- Create: `packages/data-grid/src/renderer/grid-cell.tsx`
- Create: `packages/data-grid/src/renderer/cell-style.ts`
- Create: `packages/data-grid/src/index.ts`
- Create: `packages/data-grid/src/styles.css`
- Test: `tests/components/data-grid.test.tsx`

**Interfaces:**
- `DataGrid` is a generic `forwardRef` that exposes `DataGridHandle`.
- Root: `<div class="xui-data-grid" data-selection-mode=... style={{ height }}>`.
- Viewport: `<div class="xui-data-grid-viewport" role="grid" tabIndex={-1} aria-rowcount={rows.length + 1} aria-colcount={visibleColumns.length} aria-label={aria-label ?? 'Data grid'}>`.
- Header row is sticky, rendered once, with `aria-rowindex="1"`.
- Body has `height: virtualizer.getTotalSize()` and absolutely positioned rows at `translateY(item.start)`.
- Rows use `getRowId` keys and `aria-rowindex={index + 2}`.
- Cells render `column.cell(context)` or the accessor value; `null`/`undefined` render an empty cell.
- Empty state renders one row with one gridcell using `emptyMessage ?? 'No rows'`.
- No `Rows`/`Cell` subcomponents are exported.

- [ ] **Step 1: Write failing renderer tests**

`tests/components/data-grid.test.tsx` (jsdom) with a render helper like the Phase 3 tests. Use `rowHeight={20}`, `height={200}`, 10 rows, and 2 columns so the jsdom initial rect renders all rows.

```tsx
// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it } from 'vitest'
import { DataGrid } from '../../packages/data-grid/src/data-grid.tsx'

const rows = Array.from({ length: 10 }, (_, index) => ({
  id: `row-${index}`,
  symbol: `SYM${index}`,
  price: 100 - index,
}))
const columns = [
  { id: 'symbol', header: 'Symbol', width: 100 },
  { id: 'price', header: 'Price', width: 100, align: 'end' as const },
]

it('renders an ARIA grid with a sticky header and virtualized rows', () => {
  const view = renderGrid()
  const grid = view.container.querySelector('[role="grid"]')!
  expect(grid.getAttribute('aria-rowcount')).toBe('11')
  expect(grid.getAttribute('aria-colcount')).toBe('2')
  expect(view.container.querySelectorAll('[role="columnheader"]')).toHaveLength(2)
  expect(view.container.querySelectorAll('[role="row"]')).toHaveLength(11)
  expect(view.container.querySelector('[role="gridcell"][data-row-id="row-0"]')?.textContent).toBe('SYM0')
})
```

Also assert: stable row identity (keys are not indices is observable through `data-row-id`), `aria-colindex`, empty state, and that `height` applies to the viewport/root.

- [ ] **Step 2: Run and confirm failure**

Run: `pnpm test -- tests/components/data-grid.test.tsx`

Expected: FAIL because the component does not exist.

- [ ] **Step 3: Implement the renderer and component**

Start `data-grid.tsx` with `'use client'`. The component:
- calls `useGridState` and `resolveColumns`;
- computes sorted rows with `sortRows` unless `manualSorting`;
- calls `useGridVirtualizer`;
- renders the header, body, and empty state;
- exposes a minimal handle whose methods are completed in Task 9.

Use inline styles only for geometry (`width`, `height`, `transform`, `left`, `right`); visual values live in CSS variables and classes.

- [ ] **Step 4: Add CSS**

Create `packages/data-grid/src/styles.css` inside `@layer xui.components`, with semantic-token variables and the documented classes. Do not use `!important`, engine variables, `contain`, or global element selectors. Sticky header and pinned cells get `position: sticky` and a background so scrolled content is covered.

- [ ] **Step 5: Add the public export**

Create `packages/data-grid/src/index.ts` with the exact exports listed in Public Contract Decisions. No internal modules.

- [ ] **Step 6: Run and confirm pass**

Run: `pnpm test -- tests/components/data-grid.test.tsx && pnpm build`

Expected: PASS and a clean build.

- [ ] **Step 7: Commit**

Use message `feat(data-grid): render a virtualized ARIA grid with sticky header`.

### Task 8: Sorting, selection, resize, visibility, reorder, and pinning UI

**Files:**
- Modify: `packages/data-grid/src/data-grid.tsx`
- Modify: `packages/data-grid/src/renderer/grid-header.tsx`
- Modify: `packages/data-grid/src/renderer/grid-row.tsx`
- Modify: `packages/data-grid/src/renderer/grid-cell.tsx`
- Modify: `tests/components/data-grid.test.tsx`

**Interfaces:**
- Header sort button toggles sorting; Shift adds a secondary sort. `aria-sort` is `ascending`, `descending`, or `none`.
- Resize handle pointerdown/move/up updates `columnSizing` with `clampColumnWidth`, throttled with `use-raf-throttle.ts` to one update per frame. Pointer capture keeps the drag alive outside the handle.
- Row click and Space toggle selection according to `selectionMode`; clicks on `a`, `button`, `input`, `select`, `textarea`, or `[data-no-row-select]` do not select.
- Header drag/drop reorders columns via the `moveColumn` logic.
- Visibility and pinning have no built-in toolbar in 0.x; they are driven by `state`/`defaultState` or `DataGridHandle`. The fixture demonstrates buttons.

- [ ] **Step 1: Write failing interaction tests**

Extend `tests/components/data-grid.test.tsx`:

```tsx
it('sorts by header click and exposes aria-sort', () => {
  const view = renderGrid({ defaultState: { sorting: [] } })
  const header = view.container.querySelector('[role="columnheader"][data-column-id="price"]')!
  act(() => header.querySelector('button')!.click())
  expect(header.getAttribute('aria-sort')).toBe('ascending')
  expect(view.container.querySelector('[role="row"][aria-rowindex="2"] [data-column-id="price"]')?.textContent)
    .toBe('91')
})

it('selects rows with Space and click', () => {
  const view = renderGrid({ selectionMode: 'multiple' })
  const cell = view.container.querySelector('[role="gridcell"][data-row-id="row-0"]') as HTMLElement
  act(() => cell.focus())
  act(() => cell.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true })))
  expect(view.container.querySelector('[data-row-id="row-0"]')?.getAttribute('aria-selected')).toBe('true')
})
```

Also assert visibility/pinning/reorder through the handle, controlled `onStateChange`, and `manualSorting` preserving input order.

- [ ] **Step 2: Run and confirm failure**

Run: `pnpm test -- tests/components/data-grid.test.tsx`

Expected: the new assertions fail.

- [ ] **Step 3: Implement interactions**

Use pure helpers from Slice 1. Keep pointer/keyboard updates in the Immediate lane except resize, which is Frame-coalesced.

- [ ] **Step 4: Run and confirm pass**

Run: `pnpm test -- tests/components/data-grid.test.tsx`

- [ ] **Step 5: Commit**

Use message `feat(data-grid): add sorting, selection, resize, visibility, reorder, and pinning interactions`.

### Task 9: Keyboard navigation and imperative handle

**Files:**
- Modify: `packages/data-grid/src/data-grid.tsx`
- Modify: `packages/data-grid/src/renderer/grid-cell.tsx`
- Modify: `tests/components/data-grid.test.tsx`

**Interfaces:**
- Roving tabindex: exactly one cell has `tabIndex=0`, the rest `-1`; with no focused cell the first cell is tabbable.
- Keydown on the viewport uses `nextGridCell`. Moving focus calls `virtualizer.scrollToIndex(index, { align: 'auto' })` and focuses the target cell after render (retry one animation frame if virtualization has not mounted it yet).
- `DataGridHandle` methods are fully implemented and stable across renders via `useImperativeHandle`.
- `getVisibleRange()` returns the virtualizer's visible range (excluding overscan) or `null`.
- `scrollToIndex` / `scrollToRow` accept `align` and clamp the index.

- [ ] **Step 1: Write failing keyboard/handle tests**

```tsx
it('navigates cells with the keyboard', () => {
  const view = renderGrid()
  const first = view.container.querySelector('[role="gridcell"][data-row-id="row-0"][data-column-id="symbol"]') as HTMLElement
  act(() => first.focus())
  act(() => first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })))
  expect(document.activeElement?.getAttribute('data-column-id')).toBe('price')
  act(() => document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })))
  expect(document.activeElement?.getAttribute('data-row-id')).toBe('row-1')
})

it('exposes scroll and state through the handle', () => {
  const ref = { current: null as DataGridHandle | null }
  const view = renderGrid({ ref })
  act(() => ref.current?.setColumnPinned('symbol', 'left'))
  expect(view.container.querySelector('[data-column-id="symbol"]')?.getAttribute('data-pinned')).toBe('left')
  expect(ref.current?.getState().columnPinning.left).toEqual(['symbol'])
})
```

Also cover Home/End, Ctrl+Home/End, PageDown, Enter activation, and focus after sorting changes row order.

- [ ] **Step 2: Run and confirm failure**

Run: `pnpm test -- tests/components/data-grid.test.tsx`

- [ ] **Step 3: Implement keyboard and handle**

No engine types in the public `DataGridHandle`. Use internal refs only.

- [ ] **Step 4: Run and confirm pass**

Run: `pnpm test -- tests/components/data-grid.test.tsx && pnpm typecheck`

- [ ] **Step 5: Commit**

Use message `feat(data-grid): add keyboard navigation and imperative grid handle`.

---

## Slice 3 — Realtime

### Task 10: Frame scheduler

**Files:**
- Create: `packages/data-grid/src/realtime/frame-scheduler.ts`
- Test: `tests/data-grid/frame-scheduler.test.ts`

**Interfaces:**
- `GridFrameScheduler` class with `subscribe(key, listener)`, `getSnapshot(key)`, `setActive(active)`, `flushNow()`, `pendingCount`, and `subscriberCount`.
- Per-key underlying store subscription is created on the first listener and removed on the last. Inactive does not remove it.
- Store notifications mark keys dirty and schedule at most one frame. `publish()` notifies each dirty key's listeners once with the latest snapshot.
- `setActive(false)` cancels a scheduled frame and keeps dirty keys. `setActive(true)` schedules one catch-up frame.
- `requestFrame` / `cancelFrame` are injectable for tests; defaults use `requestAnimationFrame` when available.
- Internally keys are strings (`rowId + '\u0000' + columnId`) so `(rowId, columnId)` pairs cannot collide.

- [ ] **Step 1: Write failing scheduler tests**

Use a fake frame queue:

```ts
const frames: Array<() => void> = []
const scheduler = new GridFrameScheduler(store, {
  requestFrame: (cb) => { frames.push(() => cb(0)); return frames.length },
  cancelFrame: () => {},
  active: true,
})
const listener = vi.fn()
const unsubscribe = scheduler.subscribe({ rowId: 'r1', columnId: 'price' }, listener)
store.set({ rowId: 'r1', columnId: 'price' }, 1)
store.set({ rowId: 'r1', columnId: 'price' }, 2)
expect(listener).not.toHaveBeenCalled()
frames.shift()!()
expect(listener).toHaveBeenCalledTimes(1)
expect(scheduler.getSnapshot({ rowId: 'r1', columnId: 'price' })).toBe(2)
```

Cover: one notification per key per frame; latest wins; inactive pauses and keeps the underlying subscription; resume notifies once with the latest value; unsubscribe decrements the underlying subscription count.

- [ ] **Step 2: Run and confirm failure**

Run: `pnpm test -- tests/data-grid/frame-scheduler.test.ts`

- [ ] **Step 3: Implement the scheduler**

No React. No `document` at module top level.

- [ ] **Step 4: Run and confirm pass**

Run: `pnpm test -- tests/data-grid/frame-scheduler.test.ts`

- [ ] **Step 5: Commit**

Use message `feat(data-grid): add frame-batched realtime scheduler`.

### Task 11: Per-cell subscription, inactive pause, and realtime fixture

**Files:**
- Create: `packages/data-grid/src/realtime/use-cell-snapshot.ts`
- Create: `packages/data-grid/src/realtime/use-document-active.ts`
- Modify: `packages/data-grid/src/data-grid.tsx`
- Modify: `packages/data-grid/src/renderer/grid-cell.tsx`
- Modify: `tests/components/data-grid.test.tsx`
- Create: `fixtures/vite-react/src/DataGridProbe.tsx`
- Modify: `fixtures/vite-react/src/App.tsx`
- Modify: `fixtures/vite-react/src/index.css`
- Modify: `fixtures/vite-react/package.json`

**Interfaces:**
- `useCellSnapshot(scheduler, rowId, columnId, enabled): unknown` uses `useSyncExternalStore` with a stable subscribe/getSnapshot per key and `getServerSnapshot` fallback.
- `useDocumentActive(): boolean` uses `document.visibilityState` and `visibilitychange`, returns `true` on the server and in jsdom without `document`.
- `DataGrid` creates one `GridFrameScheduler` per realtime store. `realtime.active`, the `active` prop, and document visibility are combined. It sets scheduler activity in an effect.
- Realtime is enabled per column when `realtime.columnIds` is omitted or includes the column id.
- `DataGridCellContext.realtimeValue` is the subscribed value; cells without realtime get `undefined`.
- The fixture uses an app-owned store implementing `DataGridRealtimeStore`, renders `subscription-count`, a `Tick` button, and a pause toggle.

- [ ] **Step 1: Write failing component tests**

```tsx
it('subscribes per cell and pauses visuals while inactive', async () => {
  const store = createFakeStore()
  const view = renderGrid({
    rows: rows.slice(0, 3),
    realtime: { store, columnIds: ['price'] },
    active: false,
  })
  expect(store.subscriptions()).toEqual([
    'row-0:price', 'row-1:price', 'row-2:price',
  ])
  act(() => store.set('row-0', 'price', 111))
  expect(cellText(view, 'row-0', 'price')).toBe('100')
  view.rerender({ active: true })
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 20)) })
  expect(cellText(view, 'row-0', 'price')).toBe('111')
  expect(store.subscriptions()).toHaveLength(3)
})
```

Also assert that the store's listener count is the number of mounted realtime cells, not `rows.length * columns.length`, and that a frame batches multiple updates into one render.

- [ ] **Step 2: Run and confirm failure**

Run: `pnpm test -- tests/components/data-grid.test.tsx`

- [ ] **Step 3: Implement the hooks and wiring**

Use `useSyncExternalStore`; do not broadcast values through context. Ensure `useCellSnapshot` is called unconditionally in every cell (with `enabled=false` when realtime is absent).

- [ ] **Step 4: Build the documented fixture**

Create `fixtures/vite-react/src/DataGridProbe.tsx` with:
- a controlled `DataGrid` (12 columns × 1,000 rows) with sortable, resizable, selectable, pinnable columns and a `data-testid="grid-state"` state probe;
- handle buttons for pin, hide, and move;
- a second `data-testid="realtime-grid"` driven by an app-owned store with per-cell `subscribe`/`getSnapshot`, `data-testid="subscription-count"`, a `Tick` button, and a pause toggle;
- no XUI store abstraction. The store is fixture code.

Mount it in `App.tsx` and import `@xui/data-grid/styles.css` in `index.css`. Add `"@xui/data-grid": "workspace:*"` to the fixture package.

- [ ] **Step 5: Run and confirm pass**

Run: `pnpm test -- tests/components/data-grid.test.tsx && pnpm --filter @xui/fixture-vite-react build`

- [ ] **Step 6: Commit**

Use message `feat(data-grid): add per-cell realtime subscriptions and inactive pause`.

---

## Slice 4 — Benchmarks, Packaging, and Evidence

### Task 12: Frozen benchmark and CI regression check

**Files:**
- Create: `packages/data-grid/bench/scenario.json`
- Create: `packages/data-grid/bench/baseline.json`
- Create: `packages/data-grid/bench/bench.mjs`
- Create: `packages/data-grid/bench/README.md`
- Modify: `packages/data-grid/package.json`
- Modify: `package.json`
- Modify: `.github/workflows/ci.yml`
- Modify: `tests/architecture/ci-workflow.test.ts`
- Test: `tests/architecture/phase-9-contract.test.ts`

**Scenario (frozen):**

```json
{
  "logicalRows": 100000,
  "columns": 12,
  "rowHeight": 28,
  "cellComplexity": "text + number, no nested widgets",
  "visibleViewport": { "width": 1440, "height": 900 },
  "overscan": 8,
  "updateRatePerSecond": 30,
  "updatedCellRatio": 0.2,
  "sortingMode": "local single-column numeric",
  "filteringMode": "none",
  "hardwareBaseline": "GitHub Actions ubuntu-24.04, Node 22, 2 vCPU; local reference recorded in baseline.json",
  "timingTolerance": 0.5,
  "runs": 5,
  "warmupRuns": 2,
  "realtimeKeys": 1000,
  "realtimeColumns": 2
}
```

**Measurements:**
- `sortMs`: median `sortRows` time for 100,000 rows sorted by one numeric column.
- `sortedInteractionMs`: 100 selection + resize model updates on an already-sorted dataset; the sort and row-ID map are outside the measured region.
- `columnModelMs`: median `resolveColumns` time for 12 columns × 10,000 iterations.
- `virtualizerMs`: median time to construct the virtualizer and read virtual items for the 900 px viewport.
- `framePublishMs`: median time for 6,000 store updates (30 publications/second × 1,000 keys × 20%) followed by one scheduler publish.
- Structural: `mountedRows` (virtual items), `visibleCells` and `realtimeSubscriptions` (scheduler subscriber counts), `frameSubscriptions` (frame scheduler subscriber count), `updatesCoalescedPerKey` (must be 1).
- The component test `tests/components/data-grid.test.tsx` also asserts that selection/resize do not re-run the sort or rebuild row IDs, and that the rendered grid subscribes once per mounted realtime cell.

**Check behavior:**
- `node bench/bench.mjs` prints a JSON report.
- `node bench/bench.mjs --check` pairs each timed run with a fixed 5,000,000-iteration integer calibration loop, then compares the best normalized value of the 5 runs to `baseline.json`; a metric fails when `actual > baseline * (1 + timingTolerance)`.
- Structural metrics must equal the baseline exactly.
- The script exits non-zero on failure and prints the metric, baseline, actual, and tolerance.
- The benchmark imports only built `dist` modules and the engine adapter. It does not import React.

- [ ] **Step 1: Write the benchmark and a failing guard test**

`tests/architecture/phase-9-contract.test.ts` asserts:
- `bench/scenario.json` has every §58 knob;
- `bench/baseline.json` has the timing and structural metrics;
- root `package.json` has `bench:data-grid` and `bench:data-grid:check`;
- `.github/workflows/ci.yml` contains `pnpm bench:data-grid:check`.

Run: `pnpm test -- tests/architecture/phase-9-contract.test.ts`

Expected: FAIL before the files exist.

- [ ] **Step 2: Implement the benchmark script**

Use `performance.now()`, warmups, medians, and a JSON report. Import from `../dist/model/sorting.js`, `../dist/model/columns.js`, `../dist/realtime/frame-scheduler.js`, and `../dist/engine/adapter.js`. Do not import from `src`.

- [ ] **Step 3: Generate the baseline**

Run: `pnpm bench:data-grid`

Write the reported values to `bench/baseline.json`, committing both timings and structural metrics. Record the machine and Node version in `bench/README.md`; the baseline is a regression floor, not a marketing claim.

- [ ] **Step 4: Prove the check passes and the guard is real**

Run: `pnpm bench:data-grid:check`

Then temporarily add 60% to one baseline timing, run the check, confirm it fails, and restore the baseline. Record the observed failure in the task notes; do not commit the mutated baseline.

- [ ] **Step 5: Commit**

Use message `test(data-grid): add frozen benchmark scenario and CI regression check`.

### Task 13: CSS, README, changeset, and phase index link

**Files:**
- Modify: `packages/data-grid/README.md`
- Create: `.changeset/phase-9-data-grid-beta.md`
- Modify: `docs/superpowers/plans/2026-09-16-xui-v1-phase-index.md`
- Test: `tests/architecture/phase-9-contract.test.ts`

**Content:**
- README: beta status, install/import, minimal grid, controlled state, manual sorting server pattern, handle methods, realtime store contract with the per-cell example, inactive behavior, keyboard table, benchmark scenario/tolerance, deferred §28 items.
- Changeset: only `"@xui/data-grid": minor`. Core packages are not listed.
- Phase index: link this plan in the Phase 9 row.
- CSS markers: `.xui-data-grid`, `.xui-data-grid-viewport`, `.xui-data-grid-header`, `.xui-data-grid-header-cell`, `.xui-data-grid-row`, `.xui-data-grid-cell`, `.xui-data-grid-sort`, `.xui-data-grid-resize-handle`, `[data-pinned=`, `[data-selected]`, `[data-focused]`, `--data-grid-*`. No `!important`, no `--radix-`, no `--tanstack-`, no engine class names.

- [ ] **Step 1: Add contract assertions for docs/CSS/changeset**

Extend `tests/architecture/phase-9-contract.test.ts` and run:

`pnpm test -- tests/architecture/phase-9-contract.test.ts`

- [ ] **Step 2: Write the documentation and changeset**

- [ ] **Step 3: Run and confirm pass**

- [ ] **Step 4: Commit**

Use message `docs(data-grid): document the 0.x beta contract and benchmark baseline`.

### Task 14: Package, public-surface, consumer, and artifact tests

**Files:**
- Modify: `tests/architecture/phase-9-contract.test.ts`
- Modify: `tests/consumer/public-api.tsx`
- Modify: `tests/package-artifact/packed-install.test.ts`

**Assertions:**
- `packages/data-grid/package.json` version is `0.0.0` (changeset handles the release), exports only `.`, `./styles.css`, `./package.json`, and depends on `@xui/react` plus `@tanstack/react-virtual`.
- `packages/react/package.json` has no `@xui/data-grid`, `@tanstack/*`, or virtualization dependency.
- `packages/react/src` never imports `@xui/data-grid` or `@tanstack/*`.
- The public declaration closure from `packages/data-grid/dist/index.d.ts` contains no `@tanstack`, `ColumnDef`, `TableState`, `Virtualizer`, `VirtualItem`, `RowSelectionState`, `SortingState`, or `VisibilityState`.
- `packages/data-grid/src/index.ts` exports only the public names; no `./internal`, no default export.
- The consumer typecheck imports `DataGrid`, `DataGridColumn`, `DataGridState`, `DataGridHandle`, and `DataGridRealtimeStore`; it adds `// @ts-expect-error` cases for `ColumnDef`, `DataGrid.Root`, and an engine subpath.
- The packed-install test packs the data-grid tarball with `pnpm pack` (so `workspace:*` is rewritten), installs it with the react tarball, asserts `dist/styles.css` contains `.xui-data-grid`, and imports `DataGrid` at runtime.

- [ ] **Step 1: Add assertions and run them**

Run: `pnpm test -- tests/architecture/phase-9-contract.test.ts tests/consumer/public-api.tsx`

Expected: FAIL until the exports and dist are complete.

- [ ] **Step 2: Update the consumer and artifact tests**

Use `pnpm --filter @xui/data-grid pack` for the data-grid tarball. Keep the existing three `npm pack` paths or switch them all to `pnpm pack`; either way, the data-grid install must prove workspace dependency rewriting.

- [ ] **Step 3: Run and confirm pass**

Run: `pnpm build && pnpm typecheck:consumer && pnpm test -- tests/package-artifact/packed-install.test.ts`

- [ ] **Step 4: Commit**

Use message `test(data-grid): prove the public contract and packed artifact`.

### Task 15: Browser tests and CI

**Files:**
- Create: `tests/browser/data-grid.spec.ts`
- Modify: `tests/architecture/ci-workflow.test.ts`

**Coverage:**
- Virtualization: `aria-rowcount` equals logical rows + 1; mounted body rows are fewer than logical rows; scrolling to the bottom exposes the last row.
- Sorting: click Price header → `aria-sort="ascending"`, first price is the minimum; click again → descending; third click → none.
- Selection: click a row and press Space; `aria-selected` and the state probe agree.
- Keyboard: Arrow keys, Home/End, Ctrl+Home/End, PageDown, Enter activation.
- Resize: drag the Price resize handle +80 px; header and body cell widths grow together.
- Pinning: pin Symbol left; `data-pinned="left"`, computed `position: sticky`; horizontal scroll keeps its viewport-relative left edge stable.
- Visibility/reorder: hide Venue and move a column; the DOM order and state probe agree.
- Realtime: mounted realtime cells subscribe once per key; `subscription-count` equals mounted rows × realtime columns; Tick updates values; pause freezes visuals without reducing subscriptions; resume catches up to the latest snapshot.
- Scope the suite to the `vite-react` project with `test.skip(testInfo.project.name !== 'vite-react', ...)`.

- [ ] **Step 1: Write the browser tests and run them against the fixture**

Run: `pnpm verify && pnpm test:browser -- --project=vite-react`

Expected: PASS for the DataGrid suite.

- [ ] **Step 2: Add the benchmark step to CI and assert it**

Modify `.github/workflows/ci.yml` after `pnpm verify`:

```yaml
      - name: DataGrid benchmark
        run: pnpm bench:data-grid:check
```

Extend `tests/architecture/ci-workflow.test.ts` to require the step.

- [ ] **Step 3: Run the full local gate**

```bash
pnpm install
pnpm verify
pnpm test:browser
pnpm bench:data-grid:check
git status --short
```

Expected: all green; `git status` has no generated artifacts.

- [ ] **Step 4: Commit**

Use message `test(data-grid): cover grid interactions and realtime in the browser`.

---

## Definition-of-Done Evidence Map

> Test harness adjustment: the Phase 0 RSC boundary test matched forbidden
> global names anywhere in a source file. It now parses the TypeScript AST and
> checks runtime identifiers that execute at module top level. Interactive
> handlers may use browser globals; module top-level code still may not. The
> test includes a positive and a negative probe for the detector.

| DoD item | Evidence |
| --- | --- |
| Beta package stays `0.x`; Core not bumped | `packages/data-grid/package.json` is `0.0.0`; changeset lists only `@xui/data-grid: minor`; `tests/architecture/phase-9-contract.test.ts` |
| Public `.d.ts` has no engine types | `tests/architecture/phase-9-contract.test.ts` declaration-closure scan; `pnpm verify` |
| Row virtualization, fixed height | `tests/components/data-grid.test.tsx`; `tests/browser/data-grid.spec.ts` virtualization case; `bench/bench.mjs` structural metrics |
| Column model, sorting, selection, resize, visibility, reorder, pinning, sticky header | `tests/data-grid/columns.test.ts`, `sorting.test.ts`, `interaction.test.ts`; component tests; browser sorting/selection/resize/pin/visibility/reorder cases |
| Keyboard grid navigation | `tests/data-grid/interaction.test.ts`; component keyboard test; browser keyboard case |
| Controlled state | `tests/components/data-grid.test.tsx` controlled `state`/`onStateChange` case; fixture controlled probe |
| Manual/server operation | component `manualSorting` test; README server pattern |
| Realtime per-cell subscription | `tests/data-grid/frame-scheduler.test.ts`; component realtime test; fixture subscription count; browser realtime case |
| Frame batching, lanes, inactive pause | `frame-scheduler.test.ts`; component inactive test; browser pause/resume case |
| Benchmarks and CI regression | `bench/scenario.json`, `bench/baseline.json`, `pnpm bench:data-grid:check`, CI step |
| Core `Table` untouched / no virtualization dependency | `tests/architecture/phase-9-contract.test.ts` react dependency scan |
| CSS separate and token-only | `packages/data-grid/src/styles.css`; phase-9 contract CSS assertions |
| No engine types/CSS | phase-9 contract closure and CSS scans |
| Packed artifact | `tests/package-artifact/packed-install.test.ts` |

## Deferred Items (explicit)

From §28:

- cell editing
- range selection
- clipboard
- grouping / aggregation
- TreeGrid
- dynamic row height
- column virtualization

Additional deferrals:

- TanStack Table / advanced row models (ADR `GRID-001`)
- built-in column visibility/pinning toolbar (state + handle only in 0.x)
- keyboard column resizing and keyboard column reordering (pointer/drag plus imperative handle in 0.x)
- CSS containment (only after paint benchmarks; §44)
- server-side pagination / row counts (manual sorting only in 0.x)

## Commit Plan

1. `docs: add Phase 9 DataGrid beta TDD implementation plan`
2. `feat(data-grid): add controlled grid state model`
3. `feat(data-grid): add column order, visibility, sizing, and pinning model`
4. `feat(data-grid): add stable multi-column sorting model`
5. `feat(data-grid): add selection, keyboard, resize, and sort interaction model`
6. `feat(data-grid): add TanStack Virtual adapter and fixed-row virtualizer`
7. `feat(data-grid): render a virtualized ARIA grid with sticky header`
8. `feat(data-grid): add sorting, selection, resize, visibility, reorder, and pinning interactions`
9. `feat(data-grid): add keyboard navigation and imperative grid handle`
10. `feat(data-grid): add frame-batched realtime scheduler`
11. `feat(data-grid): add per-cell realtime subscriptions and inactive pause`
12. `test(data-grid): add frozen benchmark scenario and CI regression check`
13. `docs(data-grid): document the 0.x beta contract and benchmark baseline`
14. `test(data-grid): prove the public contract and packed artifact`
15. `test(data-grid): cover grid interactions and realtime in the browser`

Before committing code, commit this plan on its own. The ADR `GRID-001` may be committed with the engine adapter task (commit 6) or with the plan; keep the ADR and the adapter in the same review slice.
