import type { DataGridColumn } from '../types.js'

export function getColumnValue<T>(row: T, column: DataGridColumn<T>): unknown {
  if (column.accessor !== undefined) return column.accessor(row)
  if (typeof row === 'object' && row !== null && column.id in row) {
    return (row as Record<string, unknown>)[column.id]
  }
  return undefined
}

function isNullish(value: unknown): boolean {
  return value === null || value === undefined || (typeof value === 'number' && Number.isNaN(value))
}

export function compareValues(a: unknown, b: unknown): number {
  if (Object.is(a, b)) return 0
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() < b.getTime() ? -1 : a.getTime() > b.getTime() ? 1 : 0
  }
  if (typeof a === 'number' && typeof b === 'number') {
    return a < b ? -1 : a > b ? 1 : 0
  }
  if (typeof a === 'bigint' && typeof b === 'bigint') {
    return a < b ? -1 : a > b ? 1 : 0
  }
  if (typeof a === 'boolean' && typeof b === 'boolean') {
    return a === b ? 0 : a ? 1 : -1
  }
  if (typeof a === 'string' && typeof b === 'string') {
    return a < b ? -1 : a > b ? 1 : 0
  }
  const left = String(a)
  const right = String(b)
  return left < right ? -1 : left > right ? 1 : 0
}

function compareWithDirection(a: unknown, b: unknown, desc: boolean): number {
  const aNull = isNullish(a)
  const bNull = isNullish(b)
  if (aNull || bNull) {
    if (aNull && bNull) return 0
    return aNull ? 1 : -1
  }
  const result = compareValues(a, b)
  return desc ? -result : result
}

export function sortRows<T>(
  rows: readonly T[],
  columnsById: ReadonlyMap<string, { readonly column: DataGridColumn<T> }>,
  sorting: readonly { readonly id: string; readonly desc: boolean }[],
): readonly T[] {
  if (sorting.length === 0) return rows

  const decorated = rows.map((row, index) => ({ row, index }))
  decorated.sort((left, right) => {
    for (const sort of sorting) {
      const resolved = columnsById.get(sort.id)
      if (resolved === undefined) continue
      const column = resolved.column
      if (column.sortComparator !== undefined) {
        const result = column.sortComparator(left.row, right.row)
        if (result !== 0) return sort.desc ? -result : result
        continue
      }
      const result = compareWithDirection(
        getColumnValue(left.row, column),
        getColumnValue(right.row, column),
        sort.desc,
      )
      if (result !== 0) return result
    }
    return left.index - right.index
  })

  return decorated.map((entry) => entry.row)
}
