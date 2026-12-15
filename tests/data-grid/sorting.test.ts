import { describe, expect, it } from 'vitest'
import { resolveColumns } from '../../packages/xui/src/data-grid/model/columns.ts'
import { normalizeState } from '../../packages/xui/src/data-grid/model/state.ts'
import {
  compareValues,
  getColumnValue,
  nextSorting,
  sortRows,
} from '../../packages/xui/src/data-grid/model/sorting.ts'
import type { DataGridColumn } from '../../packages/xui/src/data-grid/types.ts'

type Row = {
  id: string
  price: number | null
  symbol: string
  venue?: string
}

const columns: DataGridColumn<Row>[] = [
  { id: 'price', header: 'Price', accessor: (row) => row.price },
  { id: 'symbol', header: 'Symbol', accessor: (row) => row.symbol },
  { id: 'venue', header: 'Venue' },
]

const rows: Row[] = [
  { id: 'a', price: 3, symbol: 'CCC', venue: 'X' },
  { id: 'b', price: 1, symbol: 'AAA', venue: 'Y' },
  { id: 'c', price: 2, symbol: 'BBB', venue: 'X' },
  { id: 'd', price: null, symbol: 'DDD', venue: 'Z' },
]

function model(extra: Parameters<typeof normalizeState>[0] = {}) {
  return resolveColumns(columns, normalizeState(extra)).byId
}

describe('getColumnValue', () => {
  it('uses an accessor when present and falls back to the row property', () => {
    expect(getColumnValue(rows[0]!, columns[0]!)).toBe(3)
    expect(getColumnValue(rows[0]!, columns[2]!)).toBe('X')
  })

  it('returns undefined for a primitive row or a missing property', () => {
    expect(getColumnValue('text' as unknown as Row, columns[2]!)).toBeUndefined()
    expect(getColumnValue({} as Row, columns[2]!)).toBeUndefined()
    expect(
      getColumnValue(Object.create({ venue: 'inherited' }) as Row, columns[2]!),
    ).toBeUndefined()
  })
})

describe('compareValues', () => {
  it('orders numbers, strings, dates, booleans, and bigints', () => {
    expect(compareValues(1, 2)).toBeLessThan(0)
    expect(compareValues('a', 'b')).toBeLessThan(0)
    expect(compareValues(new Date(1), new Date(2))).toBeLessThan(0)
    expect(compareValues(false, true)).toBeLessThan(0)
    expect(compareValues(1n, 2n)).toBeLessThan(0)
    expect(compareValues(2, 2)).toBe(0)
  })
})

describe('sortRows', () => {
  it('returns the same array when there is no sorting', () => {
    expect(sortRows(rows, model(), [])).toBe(rows)
  })

  it('sorts ascending and keeps nullish values last', () => {
    expect(
      sortRows(rows, model(), [{ id: 'price', desc: false }]).map((row) => row.id),
    ).toEqual(['b', 'c', 'a', 'd'])
  })

  it('sorts descending and still keeps nullish values last', () => {
    expect(
      sortRows(rows, model(), [{ id: 'price', desc: true }]).map((row) => row.id),
    ).toEqual(['a', 'c', 'b', 'd'])
  })

  it('sorts strings by code unit order', () => {
    expect(
      sortRows(rows, model(), [{ id: 'symbol', desc: false }]).map((row) => row.id),
    ).toEqual(['b', 'c', 'a', 'd'])
  })

  it('is stable for equal values', () => {
    const tied: Row[] = [
      { id: 'first', price: 1, symbol: 'A' },
      { id: 'second', price: 1, symbol: 'B' },
      { id: 'third', price: 1, symbol: 'C' },
    ]

    expect(
      sortRows(tied, model(), [{ id: 'price', desc: false }]).map((row) => row.id),
    ).toEqual(['first', 'second', 'third'])
    expect(
      sortRows(tied, model(), [{ id: 'price', desc: true }]).map((row) => row.id),
    ).toEqual(['first', 'second', 'third'])
  })

  it('applies multiple sort entries in order', () => {
    const multi: Row[] = [
      { id: 'x1', price: 1, symbol: 'B' },
      { id: 'x2', price: 1, symbol: 'A' },
      { id: 'x3', price: 0, symbol: 'C' },
    ]

    expect(
      sortRows(multi, model(), [
        { id: 'price', desc: false },
        { id: 'symbol', desc: false },
      ]).map((row) => row.id),
    ).toEqual(['x3', 'x2', 'x1'])
  })

  it('uses a custom comparator and negates it for descending', () => {
    const custom: DataGridColumn<Row>[] = [
      {
        id: 'symbol',
        header: 'Symbol',
        accessor: (row) => row.symbol,
        sortComparator: (a, b) => a.symbol.length - b.symbol.length,
      },
    ]
    const customModel = resolveColumns(custom, normalizeState()).byId
    const data: Row[] = [
      { id: 'long', price: 0, symbol: 'AAAA' },
      { id: 'short', price: 0, symbol: 'A' },
      { id: 'mid', price: 0, symbol: 'AAA' },
    ]

    expect(
      sortRows(data, customModel, [{ id: 'symbol', desc: false }]).map((row) => row.id),
    ).toEqual(['short', 'mid', 'long'])
    expect(
      sortRows(data, customModel, [{ id: 'symbol', desc: true }]).map((row) => row.id),
    ).toEqual(['long', 'mid', 'short'])
  })

  it('ignores sort entries for unknown columns', () => {
    expect(
      sortRows(rows, model(), [{ id: 'missing', desc: true }]).map((row) => row.id),
    ).toEqual(['a', 'b', 'c', 'd'])
  })
})

describe('nextSorting', () => {
  it('cycles none to ascending to descending to none', () => {
    const ascending = nextSorting([], 'price', false)
    expect(ascending).toEqual([{ id: 'price', desc: false }])

    const descending = nextSorting(ascending, 'price', false)
    expect(descending).toEqual([{ id: 'price', desc: true }])

    expect(nextSorting(descending, 'price', false)).toEqual([])
  })

  it('replaces the sort when not additive', () => {
    expect(nextSorting([{ id: 'symbol', desc: false }], 'price', false)).toEqual([
      { id: 'price', desc: false },
    ])
  })

  it('adds and toggles a secondary sort when additive', () => {
    const first = nextSorting([], 'symbol', true)
    const second = nextSorting(first, 'price', true)
    expect(second).toEqual([
      { id: 'symbol', desc: false },
      { id: 'price', desc: false },
    ])
    expect(nextSorting(second, 'price', true)).toEqual([
      { id: 'symbol', desc: false },
      { id: 'price', desc: true },
    ])
    expect(nextSorting(nextSorting(second, 'price', true), 'price', true)).toEqual([
      { id: 'symbol', desc: false },
    ])
  })
})

describe('nullish and NaN ordering', () => {
  type MaybeRow = { id: string; value: number | null | undefined }
  const maybeColumns: DataGridColumn<MaybeRow>[] = [
    { id: 'value', header: 'Value', accessor: (row) => row.value },
  ]
  const maybeRows: MaybeRow[] = [
    { id: 'nan', value: Number.NaN },
    { id: 'two', value: 2 },
    { id: 'null', value: null },
    { id: 'negative', value: -1 },
    { id: 'undefined', value: undefined },
    { id: 'one', value: 1 },
    { id: 'equal', value: 1 },
  ]
  const maybeModel = resolveColumns(maybeColumns, normalizeState()).byId

  it('places null, undefined, and NaN last in ascending order while staying stable', () => {
    expect(
      sortRows(maybeRows, maybeModel, [{ id: 'value', desc: false }]).map((row) => row.id),
    ).toEqual(['negative', 'one', 'equal', 'two', 'nan', 'null', 'undefined'])
  })

  it('still places nullish values last in descending order', () => {
    expect(
      sortRows(maybeRows, maybeModel, [{ id: 'value', desc: true }]).map((row) => row.id),
    ).toEqual(['two', 'one', 'equal', 'negative', 'nan', 'null', 'undefined'])
  })

  it('applies nullish placement for additive secondary sorts too', () => {
    type MultiRow = { id: string; group: string; value: number | null }
    const multiColumns: DataGridColumn<MultiRow>[] = [
      { id: 'group', header: 'Group' },
      { id: 'value', header: 'Value' },
    ]
    const multiRows: MultiRow[] = [
      { id: 'b-null', group: 'b', value: null },
      { id: 'a-2', group: 'a', value: 2 },
      { id: 'a-null', group: 'a', value: null },
      { id: 'b-1', group: 'b', value: 1 },
      { id: 'a-1', group: 'a', value: 1 },
    ]
    const multiModel = resolveColumns(multiColumns, normalizeState()).byId
    expect(
      sortRows(multiRows, multiModel, [
        { id: 'group', desc: false },
        { id: 'value', desc: true },
      ]).map((row) => row.id),
    ).toEqual(['a-2', 'a-1', 'a-null', 'b-1', 'b-null'])
  })
})
