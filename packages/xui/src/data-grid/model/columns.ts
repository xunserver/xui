import type { DataGridColumn, DataGridState } from '../types.js'
import { clampColumnWidth } from '../interaction/resize.js'

export const DEFAULT_COLUMN_WIDTH = 160
export const DEFAULT_MIN_COLUMN_WIDTH = 60
export const DEFAULT_MAX_COLUMN_WIDTH = 800

export type DataGridColumnGroup = 'left' | 'center' | 'right'

export interface ResolvedColumn<T> {
  readonly id: string
  readonly column: DataGridColumn<T>
  readonly index: number
  readonly group: DataGridColumnGroup
  readonly size: number
  readonly start: number
  readonly visible: boolean
}

export interface ResolvedColumns<T> {
  readonly all: readonly ResolvedColumn<T>[]
  readonly visible: readonly ResolvedColumn<T>[]
  readonly left: readonly ResolvedColumn<T>[]
  readonly center: readonly ResolvedColumn<T>[]
  readonly right: readonly ResolvedColumn<T>[]
  readonly totalWidth: number
  readonly byId: ReadonlyMap<string, ResolvedColumn<T>>
}

function clampSize(column: DataGridColumn<unknown>, requested: number): number {
  const min = Number.isFinite(column.minWidth)
    ? (column.minWidth as number)
    : DEFAULT_MIN_COLUMN_WIDTH
  const max = Number.isFinite(column.maxWidth)
    ? (column.maxWidth as number)
    : DEFAULT_MAX_COLUMN_WIDTH
  if (max < min) return min
  return clampColumnWidth(requested, min, max)
}

function orderColumns<T>(
  columns: readonly DataGridColumn<T>[],
  order: readonly string[],
): DataGridColumn<T>[] {
  const byId = new Map<string, DataGridColumn<T>>()
  for (const column of columns) {
    if (byId.has(column.id)) {
      throw new Error(`DataGrid column ids must be unique: ${column.id}`)
    }
    byId.set(column.id, column)
  }

  const result: DataGridColumn<T>[] = []
  const seen = new Set<string>()
  for (const id of order) {
    const column = byId.get(id)
    if (column === undefined || seen.has(id)) continue
    seen.add(id)
    result.push(column)
  }
  for (const column of columns) {
    if (seen.has(column.id)) continue
    seen.add(column.id)
    result.push(column)
  }
  return result
}

export function resolveColumns<T>(
  columns: readonly DataGridColumn<T>[],
  state: DataGridState,
): ResolvedColumns<T> {
  const ordered = orderColumns(columns, state.columnOrder)
  const leftIds = new Set(state.columnPinning.left)
  const rightIds = new Set(state.columnPinning.right)
  const visibleLeft: DataGridColumn<T>[] = []
  const visibleCenter: DataGridColumn<T>[] = []
  const visibleRight: DataGridColumn<T>[] = []

  for (const column of ordered) {
    if (state.columnVisibility[column.id] === false) continue
    if (leftIds.has(column.id)) visibleLeft.push(column)
    else if (rightIds.has(column.id)) visibleRight.push(column)
    else visibleCenter.push(column)
  }

  const sized = new Map<string, number>()
  for (const column of ordered) {
    sized.set(
      column.id,
      clampSize(
        column as DataGridColumn<unknown>,
        state.columnSizing[column.id] ?? column.width ?? DEFAULT_COLUMN_WIDTH,
      ),
    )
  }

  const resolveGroup = (
    groupColumns: readonly DataGridColumn<T>[],
    group: DataGridColumnGroup,
    starts: readonly number[],
    startIndex: number,
  ): ResolvedColumn<T>[] =>
    groupColumns.map((column, groupIndex) => ({
      id: column.id,
      column,
      index: startIndex + groupIndex,
      group,
      size: sized.get(column.id) ?? DEFAULT_COLUMN_WIDTH,
      start: starts[groupIndex] ?? 0,
      visible: true,
    }))

  const leftStarts: number[] = []
  let leftOffset = 0
  for (const column of visibleLeft) {
    leftStarts.push(leftOffset)
    leftOffset += sized.get(column.id) ?? DEFAULT_COLUMN_WIDTH
  }

  const rightStarts: number[] = new Array<number>(visibleRight.length).fill(0)
  let rightOffset = 0
  for (let index = visibleRight.length - 1; index >= 0; index -= 1) {
    const column = visibleRight[index]
    if (column === undefined) continue
    rightStarts[index] = rightOffset
    rightOffset += sized.get(column.id) ?? DEFAULT_COLUMN_WIDTH
  }

  const left = resolveGroup(visibleLeft, 'left', leftStarts, 0)
  const center = resolveGroup(
    visibleCenter,
    'center',
    visibleCenter.map(() => 0),
    left.length,
  )
  const right = resolveGroup(visibleRight, 'right', rightStarts, left.length + center.length)
  const visible = [...left, ...center, ...right]

  const visibleById = new Map(visible.map((column) => [column.id, column]))
  const all = ordered.map(
    (column): ResolvedColumn<T> =>
      visibleById.get(column.id) ?? {
        id: column.id,
        column,
        index: -1,
        group: 'center',
        size: sized.get(column.id) ?? DEFAULT_COLUMN_WIDTH,
        start: 0,
        visible: false,
      },
  )

  const totalWidth = visible.reduce((sum, column) => sum + column.size, 0)

  return {
    all,
    visible,
    left,
    center,
    right,
    totalWidth,
    byId: new Map(all.map((column) => [column.id, column])),
  }
}
