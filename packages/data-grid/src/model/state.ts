import type {
  DataGridColumnPinning,
  DataGridSort,
  DataGridState,
  DataGridStateUpdater,
} from '../types.js'

const EMPTY_SORTING: readonly DataGridSort[] = Object.freeze([])
const EMPTY_SELECTION: readonly string[] = Object.freeze([])
const EMPTY_ORDER: readonly string[] = Object.freeze([])
const EMPTY_VISIBILITY: Readonly<Record<string, boolean>> = Object.freeze({})
const EMPTY_SIZING: Readonly<Record<string, number>> = Object.freeze({})
const EMPTY_PINNING: DataGridColumnPinning = Object.freeze({
  left: Object.freeze([]) as readonly string[],
  right: Object.freeze([]) as readonly string[],
})

export const DEFAULT_DATA_GRID_STATE: DataGridState = Object.freeze({
  sorting: EMPTY_SORTING,
  rowSelection: EMPTY_SELECTION,
  columnOrder: EMPTY_ORDER,
  columnVisibility: EMPTY_VISIBILITY,
  columnSizing: EMPTY_SIZING,
  columnPinning: EMPTY_PINNING,
})

function uniqueStrings(values: readonly string[]): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const value of values) {
    if (typeof value !== 'string' || seen.has(value)) continue
    seen.add(value)
    result.push(value)
  }
  return result
}

function uniqueSorting(values: readonly DataGridSort[]): DataGridSort[] {
  const seen = new Set<string>()
  const result: DataGridSort[] = []
  for (const value of values) {
    if (value === null || typeof value !== 'object') continue
    if (typeof value.id !== 'string' || seen.has(value.id)) continue
    seen.add(value.id)
    result.push({ id: value.id, desc: Boolean(value.desc) })
  }
  return result
}

function copyVisibility(
  value: Readonly<Record<string, boolean>> | undefined,
): Record<string, boolean> {
  if (value === undefined) return {}
  const result: Record<string, boolean> = {}
  for (const [key, visible] of Object.entries(value)) {
    result[key] = Boolean(visible)
  }
  return result
}

function copySizing(value: Readonly<Record<string, number>> | undefined): Record<string, number> {
  if (value === undefined) return {}
  const result: Record<string, number> = {}
  for (const [key, size] of Object.entries(value)) {
    if (typeof size === 'number' && Number.isFinite(size)) result[key] = size
  }
  return result
}

export function normalizeState(partial?: Partial<DataGridState> | undefined): DataGridState {
  const left = uniqueStrings(partial?.columnPinning?.left ?? [])
  const leftSet = new Set(left)
  const right = uniqueStrings(partial?.columnPinning?.right ?? []).filter(
    (id) => !leftSet.has(id),
  )

  return {
    sorting: uniqueSorting(partial?.sorting ?? []),
    rowSelection: uniqueStrings(partial?.rowSelection ?? []),
    columnOrder: uniqueStrings(partial?.columnOrder ?? []),
    columnVisibility: copyVisibility(partial?.columnVisibility),
    columnSizing: copySizing(partial?.columnSizing),
    columnPinning: { left, right },
  }
}

export function resolveStateUpdate(
  updater: DataGridStateUpdater,
  previous: DataGridState,
): DataGridState {
  return normalizeState(typeof updater === 'function' ? updater(previous) : updater)
}

export function reuseStateSlices(
  next: DataGridState,
  previous: DataGridState,
): DataGridState {
  const pinningEqual =
    arraysEqual(next.columnPinning.left, previous.columnPinning.left) &&
    arraysEqual(next.columnPinning.right, previous.columnPinning.right)

  return {
    sorting: sortingEqual(next.sorting, previous.sorting)
      ? previous.sorting
      : next.sorting,
    rowSelection: arraysEqual(next.rowSelection, previous.rowSelection)
      ? previous.rowSelection
      : next.rowSelection,
    columnOrder: arraysEqual(next.columnOrder, previous.columnOrder)
      ? previous.columnOrder
      : next.columnOrder,
    columnVisibility: recordsEqual(
      next.columnVisibility,
      previous.columnVisibility,
      (left, right) => left === right,
    )
      ? previous.columnVisibility
      : next.columnVisibility,
    columnSizing: recordsEqual(
      next.columnSizing,
      previous.columnSizing,
      (left, right) => left === right,
    )
      ? previous.columnSizing
      : next.columnSizing,
    columnPinning: pinningEqual ? previous.columnPinning : next.columnPinning,
  }
}

function arraysEqual(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false
  for (let index = 0; index < a.length; index += 1) {
    if (a[index] !== b[index]) return false
  }
  return true
}

function sortingEqual(a: readonly DataGridSort[], b: readonly DataGridSort[]): boolean {
  if (a.length !== b.length) return false
  for (let index = 0; index < a.length; index += 1) {
    const left = a[index]
    const right = b[index]
    if (left === undefined || right === undefined) return false
    if (left.id !== right.id || left.desc !== right.desc) return false
  }
  return true
}

function recordsEqual<T>(
  a: Readonly<Record<string, T>>,
  b: Readonly<Record<string, T>>,
  valueEqual: (left: T, right: T) => boolean,
): boolean {
  const aKeys = Object.keys(a)
  const bKeys = Object.keys(b)
  if (aKeys.length !== bKeys.length) return false
  for (const key of aKeys) {
    const aValue = a[key]
    const bValue = b[key]
    if (aValue === undefined || bValue === undefined) return false
    if (!valueEqual(aValue, bValue)) return false
  }
  return true
}

export function dataGridStatesEqual(a: DataGridState, b: DataGridState): boolean {
  return (
    sortingEqual(a.sorting, b.sorting) &&
    arraysEqual(a.rowSelection, b.rowSelection) &&
    arraysEqual(a.columnOrder, b.columnOrder) &&
    recordsEqual(a.columnVisibility, b.columnVisibility, (left, right) => left === right) &&
    recordsEqual(a.columnSizing, b.columnSizing, (left, right) => left === right) &&
    arraysEqual(a.columnPinning.left, b.columnPinning.left) &&
    arraysEqual(a.columnPinning.right, b.columnPinning.right)
  )
}
