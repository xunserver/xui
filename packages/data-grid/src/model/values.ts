import type { DataGridColumn } from '../types.js'

export function getColumnValue<T>(row: T, column: DataGridColumn<T>): unknown {
  if (column.accessor !== undefined) return column.accessor(row)
  if (typeof row === 'object' && row !== null && Object.hasOwn(row, column.id)) {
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

  const specs = sorting.map((sort) => ({
    sort,
    column: columnsById.get(sort.id)?.column,
  }))

  const single = specs.length === 1 ? specs[0] : undefined
  if (single !== undefined && single.column !== undefined) {
    const column = single.column
    if (column.sortComparator === undefined) {
      const decorated = rows.map((row, index) => ({
        row,
        index,
        value: getColumnValue(row, column),
      }))
      decorated.sort((left, right) => {
        const result = compareWithDirection(left.value, right.value, single.sort.desc)
        return result !== 0 ? result : left.index - right.index
      })
      return decorated.map((entry) => entry.row)
    }

    const comparator = column.sortComparator
    const decorated = rows.map((row, index) => ({ row, index }))
    decorated.sort((left, right) => {
      const result = comparator(left.row, right.row)
      const directed = single.sort.desc ? -result : result
      return directed !== 0 ? directed : left.index - right.index
    })
    return decorated.map((entry) => entry.row)
  }

  const decorated = rows.map((row, index) => ({
    row,
    index,
    values: specs.map((spec) =>
      spec.column === undefined ? undefined : getColumnValue(row, spec.column),
    ),
  }))

  decorated.sort((left, right) => {
    for (let index = 0; index < specs.length; index += 1) {
      const spec = specs[index]
      if (spec === undefined || spec.column === undefined) continue
      const column = spec.column
      if (column.sortComparator !== undefined) {
        const result = column.sortComparator(left.row, right.row)
        if (result !== 0) return spec.sort.desc ? -result : result
        continue
      }
      const result = compareWithDirection(
        left.values[index],
        right.values[index],
        spec.sort.desc,
      )
      if (result !== 0) return result
    }
    return left.index - right.index
  })

  return decorated.map((entry) => entry.row)
}
