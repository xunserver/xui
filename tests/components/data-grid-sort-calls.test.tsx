// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it, vi } from 'vitest'

vi.mock('../../packages/xui/src/data-grid/model/sorting.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../packages/xui/src/data-grid/model/sorting.js')>()
  return { ...actual, sortRows: vi.fn(actual.sortRows) }
})

import { DataGrid } from '../../packages/xui/src/data-grid/data-grid.tsx'
import { sortRows } from '../../packages/xui/src/data-grid/model/sorting.js'
import type { DataGridColumn, DataGridHandle } from '../../packages/xui/src/data-grid/types.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

type Row = { id: string; symbol: string; price: number }
const rows: Row[] = Array.from({ length: 10 }, (_, index) => ({
  id: `row-${index}`,
  symbol: `SYM${index}`,
  price: 100 - index,
}))
const columns: DataGridColumn<Row>[] = [
  { id: 'symbol', header: 'Symbol', width: 100 },
  { id: 'price', header: 'Price', width: 100, align: 'end' },
]

describe('DataGrid sort work', () => {
  it('sorts once for selection and only again when sorting changes', () => {
    ;(sortRows as unknown as ReturnType<typeof vi.fn>).mockClear()
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)
    const ref: { current: DataGridHandle | null } = { current: null }
    act(() => {
      root.render(
        createElement(DataGrid, {
          rows,
          columns,
          getRowId: (row: Row) => row.id,
          height: 200,
          rowHeight: 20,
          defaultState: { sorting: [{ id: 'price', desc: false }] },
          ref,
        } as never),
      )
    })
    const initialCalls = (sortRows as unknown as ReturnType<typeof vi.fn>).mock.calls.length
    expect(initialCalls).toBeGreaterThan(0)
    const cell = container.querySelector<HTMLElement>('[data-row-id="row-0"][data-column-id="symbol"]')
    if (cell === null) throw new Error('missing cell')
    act(() => cell.click())
    expect((sortRows as unknown as ReturnType<typeof vi.fn>).mock.calls.length).toBe(initialCalls)
    act(() => ref.current?.setSorting([{ id: 'price', desc: true }]))
    expect((sortRows as unknown as ReturnType<typeof vi.fn>).mock.calls.length).toBe(initialCalls + 1)
    act(() => root.unmount())
  })
})
