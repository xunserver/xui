import { describe, expect, it } from 'vitest'
import {
  DEFAULT_DATA_GRID_STATE,
  dataGridStatesEqual,
  normalizeState,
  resolveStateUpdate,
  reuseStateSlices,
} from '../../packages/xui/src/data-grid/model/state.ts'

describe('DataGrid state', () => {
  it('normalizes a partial state without mutating the input', () => {
    const input = {
      sorting: [
        { id: 'price', desc: false },
        { id: 'price', desc: true },
      ],
      rowSelection: ['b', 'a', 'b'],
      columnOrder: ['price', 'symbol', 'price'],
      columnVisibility: { venue: false },
      columnSizing: { price: 180 },
      columnPinning: { left: ['symbol', 'symbol'], right: ['pnl', 'symbol'] },
    }

    const state = normalizeState(input)

    expect(state.sorting).toEqual([{ id: 'price', desc: false }])
    expect(state.rowSelection).toEqual(['b', 'a'])
    expect(state.columnOrder).toEqual(['price', 'symbol'])
    expect(state.columnVisibility).toEqual({ venue: false })
    expect(state.columnSizing).toEqual({ price: 180 })
    expect(state.columnPinning).toEqual({ left: ['symbol'], right: ['pnl'] })
    expect(input.rowSelection).toEqual(['b', 'a', 'b'])
    expect(input.columnPinning.left).toEqual(['symbol', 'symbol'])
  })

  it('returns the default state for an empty partial', () => {
    expect(normalizeState()).toEqual(DEFAULT_DATA_GRID_STATE)
    expect(normalizeState({})).toEqual(DEFAULT_DATA_GRID_STATE)
  })

  it('resolves functional updaters against the previous state', () => {
    const previous = normalizeState({ rowSelection: ['a'] })

    const next = resolveStateUpdate(
      (state) => ({ ...state, rowSelection: [...state.rowSelection, 'b', 'b'] }),
      previous,
    )

    expect(next.rowSelection).toEqual(['a', 'b'])
    expect(next).not.toBe(previous)
  })

  it('resolves object updaters through normalization', () => {
    const next = resolveStateUpdate(
      {
        ...DEFAULT_DATA_GRID_STATE,
        sorting: [{ id: 'price', desc: true }],
        columnPinning: { left: ['symbol'], right: [] },
      },
      DEFAULT_DATA_GRID_STATE,
    )

    expect(next.sorting).toEqual([{ id: 'price', desc: true }])
    expect(next.columnPinning.left).toEqual(['symbol'])
  })


  it('reuses unchanged state slices and replaces only the changed slice', () => {
    const previous = normalizeState({
      sorting: [{ id: 'price', desc: false }],
      rowSelection: ['a'],
      columnOrder: ['price'],
      columnVisibility: { venue: false },
      columnSizing: { price: 180 },
      columnPinning: { left: ['symbol'], right: [] },
    })
    const next = normalizeState({
      ...previous,
      rowSelection: ['a', 'b'],
    })

    const stabilized = reuseStateSlices(next, previous)

    expect(stabilized.sorting).toBe(previous.sorting)
    expect(stabilized.rowSelection).toBe(next.rowSelection)
    expect(stabilized.columnOrder).toBe(previous.columnOrder)
    expect(stabilized.columnVisibility).toBe(previous.columnVisibility)
    expect(stabilized.columnSizing).toBe(previous.columnSizing)
    expect(stabilized.columnPinning).toBe(previous.columnPinning)
  })
  it('detects equal states and different states', () => {
    expect(dataGridStatesEqual(normalizeState(), normalizeState())).toBe(true)
    expect(
      dataGridStatesEqual(
        normalizeState(),
        normalizeState({ sorting: [{ id: 'price', desc: false }] }),
      ),
    ).toBe(false)
    expect(
      dataGridStatesEqual(
        normalizeState({ columnSizing: { price: 180 } }),
        normalizeState({ columnSizing: { price: 181 } }),
      ),
    ).toBe(false)
    expect(
      dataGridStatesEqual(
        normalizeState({ columnPinning: { left: ['symbol'], right: [] } }),
        normalizeState({ columnPinning: { left: [], right: ['symbol'] } }),
      ),
    ).toBe(false)
  })
})
