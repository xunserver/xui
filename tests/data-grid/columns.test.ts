import { describe, expect, it } from 'vitest'
import {
  DEFAULT_COLUMN_WIDTH,
  resolveColumns,
} from '../../packages/xui/src/data-grid/model/columns.ts'
import { normalizeState } from '../../packages/xui/src/data-grid/model/state.ts'
import type { DataGridColumn } from '../../packages/xui/src/data-grid/types.ts'

type Row = { symbol: string; price: number; venue: string }

const columns: DataGridColumn<Row>[] = [
  { id: 'symbol', header: 'Symbol', width: 100 },
  { id: 'price', header: 'Price', width: 120, minWidth: 80 },
  { id: 'venue', header: 'Venue', width: 140 },
]

describe('resolveColumns', () => {
  it('keeps source order and applies default sizes', () => {
    const resolved = resolveColumns(columns, normalizeState())

    expect(resolved.visible.map((column) => column.id)).toEqual([
      'symbol',
      'price',
      'venue',
    ])
    expect(resolved.visible.map((column) => column.size)).toEqual([100, 120, 140])
    expect(resolved.visible.map((column) => column.index)).toEqual([0, 1, 2])
    expect(resolved.totalWidth).toBe(360)
  })

  it('uses a 160px default when no width is given', () => {
    const resolved = resolveColumns(
      [{ id: 'symbol', header: 'Symbol' }],
      normalizeState(),
    )

    expect(resolved.visible[0]?.size).toBe(DEFAULT_COLUMN_WIDTH)
  })

  it('applies columnOrder first and appends unlisted source columns', () => {
    const resolved = resolveColumns(
      columns,
      normalizeState({ columnOrder: ['venue', 'symbol'] }),
    )

    expect(resolved.visible.map((column) => column.id)).toEqual([
      'venue',
      'symbol',
      'price',
    ])
    expect(resolved.all.map((column) => column.id)).toEqual([
      'venue',
      'symbol',
      'price',
    ])
  })

  it('hides columns without removing them from the ordered model', () => {
    const resolved = resolveColumns(
      columns,
      normalizeState({ columnVisibility: { price: false } }),
    )

    expect(resolved.visible.map((column) => column.id)).toEqual(['symbol', 'venue'])
    expect(resolved.totalWidth).toBe(240)
    expect(resolved.all.map((column) => column.id)).toEqual([
      'symbol',
      'price',
      'venue',
    ])
    expect(resolved.all.find((column) => column.id === 'price')?.index).toBe(-1)
    expect(resolved.byId.get('price')?.visible).toBe(false)
  })

  it('groups pinned columns and computes sticky offsets', () => {
    const resolved = resolveColumns(
      columns,
      normalizeState({ columnPinning: { left: ['symbol'], right: ['venue'] } }),
    )

    expect(resolved.left.map((column) => column.id)).toEqual(['symbol'])
    expect(resolved.left[0]).toMatchObject({ start: 0, size: 100, index: 0 })
    expect(resolved.center.map((column) => column.id)).toEqual(['price'])
    expect(resolved.center[0]).toMatchObject({ start: 0, index: 1 })
    expect(resolved.right.map((column) => column.id)).toEqual(['venue'])
    expect(resolved.right[0]).toMatchObject({ start: 0, size: 140, index: 2 })
    expect(resolved.visible.map((column) => column.id)).toEqual([
      'symbol',
      'price',
      'venue',
    ])
  })

  it('stacks multiple left and right offsets from the correct edge', () => {
    const resolved = resolveColumns(
      columns,
      normalizeState({
        columnPinning: { left: ['symbol', 'price'], right: ['venue'] },
        columnSizing: { symbol: 90, price: 110 },
      }),
    )

    expect(resolved.left.map((column) => [column.id, column.start, column.size])).toEqual([
      ['symbol', 0, 90],
      ['price', 90, 110],
    ])
    expect(resolved.right.map((column) => [column.id, column.start, column.size])).toEqual([
      ['venue', 0, 140],
    ])
  })

  it('clamps sizes with column min and max widths', () => {
    const resolved = resolveColumns(
      [
        { id: 'a', header: 'A', width: 10, minWidth: 80 },
        { id: 'b', header: 'B', width: 900, maxWidth: 200 },
      ],
      normalizeState({ columnSizing: { a: 20, b: 500 } }),
    )

    expect(resolved.byId.get('a')?.size).toBe(80)
    expect(resolved.byId.get('b')?.size).toBe(200)
  })

  it('ignores unknown ids in order and pinning', () => {
    const resolved = resolveColumns(
      columns,
      normalizeState({
        columnOrder: ['missing', 'price'],
        columnPinning: { left: ['missing'], right: [] },
      }),
    )

    expect(resolved.visible.map((column) => column.id)).toEqual([
      'price',
      'symbol',
      'venue',
    ])
    expect(resolved.left).toHaveLength(0)
  })

  it('lets left pinning win when an id appears in both groups', () => {
    const resolved = resolveColumns(
      columns,
      normalizeState({ columnPinning: { left: ['symbol'], right: ['symbol'] } }),
    )

    expect(resolved.left.map((column) => column.id)).toEqual(['symbol'])
    expect(resolved.right).toHaveLength(0)
  })

  it('throws on duplicate column ids', () => {
    expect(() =>
      resolveColumns(
        [
          { id: 'symbol', header: 'Symbol' },
          { id: 'symbol', header: 'Again' },
        ],
        normalizeState(),
      ),
    ).toThrow(/symbol/)
  })
})

describe('resolveColumns edge cases', () => {
  it('supports all columns hidden and restores the original order and sizes', () => {
    const hidden = resolveColumns(
      columns,
      normalizeState({
        columnVisibility: { symbol: false, price: false, venue: false },
      }),
    )
    expect(hidden.visible).toHaveLength(0)
    expect(hidden.totalWidth).toBe(0)
    expect(hidden.all.map((column) => column.id)).toEqual(['symbol', 'price', 'venue'])
    expect(hidden.all.every((column) => !column.visible)).toBe(true)

    const restored = resolveColumns(
      columns,
      normalizeState({
        columnVisibility: { symbol: false },
        columnSizing: { price: 222 },
        columnPinning: { left: ['symbol'], right: ['venue'] },
      }),
    )
    expect(restored.visible.map((column) => column.id)).toEqual(['price', 'venue'])
    expect(restored.byId.get('price')?.size).toBe(222)
    expect(restored.left).toHaveLength(0)
    expect(restored.right.map((column) => column.id)).toEqual(['venue'])
  })

  it('uses minWidth when maxWidth is smaller than minWidth and clamps non-finite requests', () => {
    const resolved = resolveColumns(
      [
        { id: 'inverted', header: 'Inverted', width: 100, minWidth: 120, maxWidth: 80 },
        { id: 'nan', header: 'NaN', width: Number.NaN },
      ],
      normalizeState(),
    )
    expect(resolved.byId.get('inverted')?.size).toBe(120)
    expect(Number.isFinite(resolved.byId.get('nan')?.size)).toBe(true)
    expect(resolved.totalWidth).toBeGreaterThan(0)
  })
})
