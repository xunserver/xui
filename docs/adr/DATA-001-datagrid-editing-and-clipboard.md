# DATA-001: DataGrid editing, range selection, and clipboard

- **Status:** Accepted (Phase 13 G1/G2)
- **Date:** 2026-12-07
- **Phase:** 13 G1 (editing, range, clipboard) / G2 compatibility
- **Spec:** `docs/architecture.md` §§24–28, 43, 54–55, 63–64; roadmap `docs/roadmap/2026-12-07-phase-13-catalog-expansion.md` G1/G2; ADR `GRID-001` (engine boundary).
- **Supersedes:** none. Amends the deferred boundary in §28 for the G1 scope; DataGrid stays `0.x`.

## Context

The DataGrid `0.x` beta already ships row virtualization, fixed row height,
sorting, row selection, column resizing/visibility/reorder/pinning, a sticky
header, keyboard navigation, controlled state, manual/server sorting, and
per-cell realtime subscriptions (GRID-001). §28 defers cell editing, range
selection, and clipboard to a later decision.

The Phase 13 roadmap promotes G1/G2 and requires a decision record before code:

- **G1:** cell editing, one rectangular range selection, TSV copy and controlled
  paste.
- **G2:** column virtualization, grouping/aggregation, TreeGrid, dynamic row
  height (separate decisions; this ADR only fixes the compatibility rules those
  features must follow).

The beta has real consumers. `DataGridState` is a required-field interface, the
grid is controlled by default, and realtime cells can update while a user edits.
The decision must be additive: no existing consumer should need to change code
to keep the current behavior.

## Decision

Ratified on 2026-12-07. The rules below are the accepted G1 contract.

4. **Paste is atomic by default.** The whole pasted block commits or none of it
   does; G1 has no partial-accept mode.
5. **Range selection clears on sort, filter, column reorder, visibility, and
   pinning changes.** Simple and predictable beats silently moving a selection.
6. **`DataGridState` gains optional fields only.** The release is `0.2.0`
   (minor), new features are off by default, and existing behavior and the
   100,000-row benchmark stay unchanged.

### 1. Cell editing is cell-scoped and app-owned

- One cell edits at a time. The editing identity is
  `DataGridCellKey = { rowId, columnId }`; row ids remain `getRowId(row)`.
- `editable?: boolean` on a column (default `false`) plus
  `editor?: (context: DataGridCellEditContext<T>) => ReactNode`. Read-only
  columns never enter edit mode.
- Entry: Enter or F2 on the focused cell; double-click; a single click only
  focuses. Exit: Enter/Tab commits and moves; Escape cancels and restores the
  rendered value; blur commits.
- The grid never mutates `rows`. It reports a commit and the application owns
  persistence:

```ts
interface DataGridCellEditCommit {
  rowId: DataGridRowId
  columnId: string
  previousValue: unknown
  value: unknown
  row: unknown                     // the row object the grid rendered
}

onCellEditCommit?: (commit: DataGridCellEditCommit) => void | Promise<void>
```

- A resolved promise means accepted. A rejected promise means rejected: the
  value is **not** written to any store, the editor stays open with the rejected
  text, the cell gets `data-invalid`, and the error is exposed through
  `aria-describedby`. The application decides whether to retry.
- Synchronous column validation runs before the commit callback:

```ts
validate?: (value: unknown, row: unknown) => string | null
```

A non-null string is an error. Validation failure follows the same path as a
rejected promise: no value write, editor open, `data-invalid`, focus retained.
- `readOnly` is explicit: a column with `editable: false` is skipped by
  Tab/Enter editing and by paste. Editable is not inferred from the cell
  renderer.
- Realtime conflict: if a realtime value for the cell arrives while editing, the
  editor keeps the user's text; the grid does not overwrite it. On commit, the
  application decides whether the new value wins. The grid exposes the previous
  rendered value in the commit payload so the app can detect staleness.
- Undo/redo is out of G1. There is no implicit history stack.

### 2. Controlled state is extended additively

`DataGridState` keeps every existing required field. New fields are optional so
an existing full-state object remains valid:

```ts
interface DataGridState {
  readonly sorting: readonly DataGridSort[]
  readonly rowSelection: readonly DataGridRowId[]
  readonly columnOrder: readonly string[]
  readonly columnVisibility: Readonly<Record<string, boolean>>
  readonly columnSizing: Readonly<Record<string, number>>
  readonly columnPinning: DataGridColumnPinning

  readonly editingCell?: DataGridCellKey | null
  readonly range?: DataGridRange | null
}
```

- `state` is already `Partial<DataGridState>`; `defaultState` stays partial.
- `onStateChange` returns the normalized full state, including the new optional
  fields. Existing consumers that ignore them are unaffected.
- `editingCell` and `range` default to `null`/absent. Both features are off by
  default: `rangeSelection?: boolean` (default `false`). Editing is enabled per
  column, so no existing grid gains an editor.
- The imperative handle gains additive methods:
  `beginEdit(rowId, columnId)`, `commitEdit()`, `cancelEdit()`,
  `getRange()`, `setRange(range | null)`, `copySelection()`.

### 3. Range selection is one rectangle, visible-order based

```ts
interface DataGridCellPosition {
  rowId: DataGridRowId
  columnId: string
}
interface DataGridRange {
  anchor: DataGridCellPosition
  focus: DataGridCellPosition
}
```

- One rectangular range only. No multi-range, no column/row-only selection
  modes, no disjoint selection.
- Pointer drag from the anchor, Shift+click, and Shift+arrow keys extend the
  range. Auto-scroll follows the focus cell. The range is clamped to the visible
  data; focus moves, the anchor stays.
- The range is defined over the **visible order at selection time** (current
  sort, column order, visibility, pinning). Any sort, filter, column reorder,
  visibility, or pinning change **clears the range**; row selection is
  independent and is not cleared. This avoids silently selecting different rows
  after a reorder.
- Focus and selection are distinct. The focus cell keeps the single roving
  `tabIndex=0`; range cells get `aria-selected="true"` and
  `data-in-range`; the anchor gets `data-range-anchor`. The focus ring and the
  range fill are separate visual roles.
- The existing row `selectionMode` is unchanged. Range selection is opt-in and
  does not change `rowSelection`.
- Hidden or pinned columns participate only if visible. A range cannot include
  a hidden column. Pinned columns are included in the visual rectangle; the
  ARIA indices stay continuous in visible order.

### 4. Clipboard is TSV, atomic, and application-mediated

Copy:

- The browser `copy` event on the focused grid copies the selected range; with
  no range, it copies the focused cell.
- Payload is TSV: rows separated by `\n`, cells by `\t`; embedded tabs/newlines
  in display text are escaped as spaces (the documented G1 behavior, no quoting
  format).
- Display values are copied (what the cell renders as text), not raw model
  values. `onCopy?: (payload: DataGridClipboardPayload) => void` is an
  observation hook; the app may write its own clipboard payload.
- If `navigator.clipboard` is unavailable, the `copy` event path still works.
  G1 does not request clipboard permissions explicitly.

Paste:

```ts
interface DataGridPasteCell {
  rowId: DataGridRowId
  columnId: string
  value: string
}
interface DataGridPasteError {
  rowId: DataGridRowId
  columnId: string
  message: string
  code: 'read-only' | 'validation' | 'shape' | 'out-of-bounds' | 'rejected'
}
interface DataGridPastePayload {
  cells: readonly DataGridPasteCell[]
  source: 'paste'
}
onPaste?: (payload: DataGridPastePayload) => void | Promise<readonly DataGridPasteError[] | void>
```

- **Atomic by default.** The whole pasted block either commits or none of it
  does. There is no partial-accept mode in G1.
- The target is the selected range. If the range is a single cell, the paste
  anchors there and expands to the pasted block. If the range is multi-cell, the
  pasted block must match its dimensions exactly; otherwise the whole paste is
  rejected with `shape` errors at the first mismatching coordinate.
- Any read-only cell, bounds overflow, synchronous `validate` failure, or
  application rejection (`onPaste` returns errors or rejects) rejects the whole
  batch. No cell is written.
- Errors are returned with coordinates and rendered on the cells
  (`data-invalid`, `aria-describedby`). Focus moves to the first error cell; a
  Toast/Alert summary is an application choice. The grid does not invent a
  global error banner.
- The application applies accepted values to its store. The grid does not write
  `rows`.
- Pasting into a cell that is currently editing cancels the edit first (the
  editor text is discarded), then applies the batch; this is documented and
  tested.
- IME composition: paste is ignored while an editor has an active composition.

### 5. Compatibility promise for `0.x`

The G1 release is `@xui/data-grid` **0.2.0** (minor). Under 0.x SemVer a minor may
contain breaking changes, but this release deliberately avoids them:

- No existing prop is renamed or removed.
- No existing `DataGridState` required field changes; new fields are optional.
- No existing keyboard, selection, sorting, resize, pinning, realtime, or
  controlled-state behavior changes when the new features are off.
- Editing is opt-in per column (`editable`), range is opt-in
  (`rangeSelection`), clipboard acts on the range/focus.
- Existing consumers who pass a full `DataGridState` without the new fields keep
  compiling and behaving identically.
- The existing 100,000-row benchmark and interaction budgets remain the
  baseline; the new features must not regress the default path.
- A later breaking change (for example a range-membership model change after G2)
  would be a minor or major DataGrid version with a migration note, never a
  silent change. DataGrid stays independent of Core 1.0.

### 6. Engine direction

- No new engine for editing, range, or clipboard. Editing uses native inputs and
  the application editor; range selection and clipboard use the existing grid
  interaction layer and browser clipboard events.
- TanStack Virtual remains the grid virtualizer only. Column virtualization
  (G2) evaluates the existing virtualizer's horizontal axis before any engine
  change.
- No TanStack Table adoption for G1. The existing row model + column model
  remain; a later table-engine decision follows GRID-001's evidence rule.

## Alternatives considered

### Row-level editing

Rejected. It forces a row draft, a row commit unit, and a second validation
model; the roadmap asks for cell editing first, and cell-level commit maps
cleanly to server rejection and realtime conflicts.

### Writing to `rows` or an internal store on commit

Rejected. `rows` is controlled application data (ARCH-014/ARCH-018). An internal
write would fork the source of truth and break server-driven grids.

### Validate-then-write with partial acceptance

Rejected for G1. Partial writes make retry, undo, and error reporting
ambiguous. The roadmap recommends rejecting the batch and reporting coordinates;
atomic paste is the simpler, testable contract. An application that wants
partial behavior can call `onPaste` itself and write through its own path.

### Multi-range / column-range selection

Deferred. One rectangle covers the G1 copy/paste workflows without the
membership model that disjoint ranges require. Range membership is already
sensitive to sorting and pinning; multi-range would multiply that.

### Keep the range across sort/filter/reorder

Rejected. Row ids and column ids are stable, but the visible rectangle is not;
keeping it would silently move the selection to different cells. Clearing is
predictable and testable.

### `changeset publish` / wildcard release for DataGrid

Rejected. DataGrid releases independently under the `beta` dist-tag with a
`0.x` guard; Core's release step never publishes it (ENG-001, 运维 draft PR #27).

## Impact on Public Contract and Tokens

### Types and props

- New exported types: `DataGridCellEditContext`, `DataGridCellEditCommit`,
  `DataGridRange`, `DataGridCellPosition`, `DataGridClipboardPayload`,
  `DataGridPastePayload`, `DataGridPasteError`.
- `DataGridColumn`: `editable?`, `editor?`, `validate?` (all optional).
- `DataGridProps`: `onCellEditCommit?`, `onRangeChange?`, `rangeSelection?`,
  `onCopy?`, `onPaste?` (all optional).
- `DataGridState`: optional `editingCell`, `range`.
- `DataGridHandle`: additive editing/range/copy methods.
- No engine prop, type, or instance appears publicly.

### Classes and data attributes

- `.xui-data-grid-editor` on the editor input.
- Cell states: `data-editing`, `data-in-range`, `data-range-anchor`,
  `data-invalid` (existing error role).
- Range fill/outline and editor focus reuse existing states; a company theme
  that cannot distinguish range from focus gets a DS ADR, not a local exception.

### Tokens

No new semantic token. Reuse `primary`, `focus-ring`, `border`, `danger`,
`surface/raised`, `muted`, and the existing grid row height/density. Selection
fill may use `primary` at low opacity; focus uses `focus-ring`; errors use
`danger`.

### Versioning

- `@xui/data-grid` `0.2.0`, `minor` changeset, `beta` dist-tag.
- Core unaffected; no `@xui/react` dependency change.
- The GRID-001 snapshot is extended with the new optional surface.

## New Test Categories

1. **Editing:** Enter/F2/double-click entry; Enter/Tab/blur commit; Escape
   cancel; read-only columns; sync validation; async rejection; app error
   coordinates; focus retention; realtime tick during edit; IME; paste while
   editing.
2. **Range:** mouse drag, Shift+click, Shift+arrows, auto-scroll, single-cell and
   multi-cell; sort/filter/reorder/visibility/pinning clears; pinned/hidden
   columns; focus vs selection; ARIA (`aria-selected`, `data-in-range`,
   continuous indices).
3. **Clipboard:** copy TSV with tabs/newlines/escapes; no range → focused cell;
   paste anchored expand; exact-dimension multi-cell; shape mismatch; read-only;
   validation; async rejection; out-of-bounds; error coordinates and focus;
   `navigator.clipboard` unavailable fallback; copy/paste events from native
   editors still work.
4. **Compatibility:** the existing 0.x test suite and benchmark run unchanged;
   a full `DataGridState` without new fields compiles and behaves identically;
   new features off by default; no change to sorting/selection/resize/pinning/
   realtime.
5. **Performance:** default 100,000-row benchmark unchanged; edit commit does not
   rebuild the row model; range drag and paste stay within the existing
   interaction lane; paste allocation bounded by block size; no extra DOM for
   realtime cells.
6. **RSC/SSR:** DataGrid remains a client component; server shell renders; no
   module-top browser globals; editing/range/clipboard do not change the client
   boundary.
7. **Visual:** 3 themes × 3 densities; browse/edit/pending/error; single-cell and
   multi-cell range boundaries; focus/selection overlap; pinned column overlap;
   paste success/error; no new tokens.

## Enforcement

- `tests/architecture/phase-13-g1-contract.test.ts` checks the new public types,
  optional state fields, no engine leakage, and the atomic-paste contract.
- `tests/data-grid/editing.test.ts`, `range.test.ts`, `clipboard.test.ts` cover
  the unit/model cases.
- `tests/browser/data-grid-editing.spec.ts` covers keyboard, pointer, ARIA,
  clipboard, and visual states.
- `tests/browser/data-grid.spec.ts` and `bench:data-grid:check` continue to pass
  unchanged, proving the default path is unaffected.
- `frozen-data-grid.json` (Phase 11) records only the `0.x` surface that is
  actually shipped; G1 additions are optional and versioned independently.
