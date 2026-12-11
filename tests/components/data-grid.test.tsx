// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DataGrid } from '../../packages/xui/src/data-grid/data-grid.tsx'
import type {
  DataGridCellKey,
  DataGridColumn,
  DataGridHandle,
  DataGridProps,
  DataGridRealtimeStore,
  DataGridState,
} from '../../packages/xui/src/data-grid/types.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

type Row = { id: string; symbol: string; price: number; venue: string }

const rows: Row[] = Array.from({ length: 10 }, (_, index) => ({
  id: `row-${index}`,
  symbol: `SYM${index}`,
  price: 100 - index,
  venue: index % 2 === 0 ? 'X' : 'Y',
}))

const columns: DataGridColumn<Row>[] = [
  { id: 'symbol', header: 'Symbol', width: 100 },
  { id: 'price', header: 'Price', width: 100, align: 'end' },
  { id: 'venue', header: 'Venue', width: 80 },
]

function renderGrid(
  overrides: Partial<DataGridProps<Row>> = {},
  ref?: { current: DataGridHandle | null },
) {
  const container = document.createElement('div')
  document.body.append(container)
  const root: Root = createRoot(container)

  const render = (next: Partial<DataGridProps<Row>>) => {
    const element: ReactElement = createElement(DataGrid, {
      rows,
      columns,
      getRowId: (row: Row) => row.id,
      height: 200,
      rowHeight: 20,
      ...next,
      ref,
    } as DataGridProps<Row>)
    act(() => root.render(element))
  }

  render(overrides)

  return {
    container,
    rerender: (next: Partial<DataGridProps<Row>>) => render({ ...overrides, ...next }),
    unmount: () => {
      act(() => root.unmount())
      container.remove()
    },
  }
}

afterEach(() => {
  document.body.replaceChildren()
})

function cell(container: HTMLElement, rowId: string, columnId: string) {
  return container.querySelector<HTMLElement>(
    `[role="gridcell"][data-row-id="${rowId}"][data-column-id="${columnId}"]`,
  )
}

function keyId(key: DataGridCellKey): string {
  return `${key.rowId}:${key.columnId}`
}

function createRealtimeStore() {
  const values = new Map<string, unknown>()
  const listeners = new Map<string, Set<() => void>>()

  const store: DataGridRealtimeStore = {
    subscribe(key, listener) {
      const id = keyId(key)
      let set = listeners.get(id)
      if (set === undefined) {
        set = new Set()
        listeners.set(id, set)
      }
      set.add(listener)
      return () => {
        set?.delete(listener)
      }
    },
    getSnapshot(key) {
      return values.get(keyId(key))
    },
  }

  return {
    store,
    set(rowId: string, columnId: string, value: unknown) {
      const id = `${rowId}:${columnId}`
      values.set(id, value)
      const set = listeners.get(id)
      if (set === undefined) return
      for (const listener of [...set]) listener()
    },
    subscriptions(): string[] {
      return [...listeners.entries()]
        .filter(([, set]) => set.size > 0)
        .map(([id]) => id)
        .sort()
    },
  }
}

describe('DataGrid rendering', () => {
  it('renders an ARIA grid with a sticky header and virtualized rows', () => {
    const view = renderGrid()
    const grid = view.container.querySelector('[role="grid"]')!

    expect(grid.getAttribute('aria-rowcount')).toBe('11')
    expect(grid.getAttribute('aria-colcount')).toBe('3')
    expect(grid.getAttribute('aria-label')).toBe('Data grid')
    expect(view.container.querySelectorAll('[role="columnheader"]')).toHaveLength(3)
    expect(view.container.querySelectorAll('[role="row"]')).toHaveLength(11)
    expect(view.container.querySelectorAll('[role="gridcell"]')).toHaveLength(30)
    expect(cell(view.container, 'row-0', 'symbol')?.textContent).toBe('SYM0')
    expect(cell(view.container, 'row-0', 'symbol')?.getAttribute('aria-colindex')).toBe('1')
    expect(cell(view.container, 'row-0', 'price')?.getAttribute('data-align')).toBe('end')

    view.unmount()
  })

  it('uses getRowId rather than the row index for identity', () => {
    const customRows = [
      { id: 'alpha', symbol: 'A', price: 1, venue: 'X' },
      { id: 'beta', symbol: 'B', price: 2, venue: 'Y' },
    ]
    const view = renderGrid({ rows: customRows })

    expect(view.container.querySelector('[data-row-id="alpha"]')).not.toBeNull()
    expect(view.container.querySelector('[data-row-id="beta"]')).not.toBeNull()
    expect(view.container.querySelector('[data-row-id="row-0"]')).toBeNull()

    view.unmount()
  })

  it('renders an empty state when there are no rows', () => {
    const view = renderGrid({ rows: [], emptyMessage: 'Nothing here' })

    expect(view.container.querySelector('[role="grid"]')?.getAttribute('aria-rowcount')).toBe(
      '2',
    )
    const emptyRow = view.container.querySelector('.xui-data-grid-empty')
    expect(emptyRow?.getAttribute('aria-rowindex')).toBe('2')
    expect(emptyRow?.querySelector('[role="gridcell"]')?.getAttribute('aria-colindex')).toBe(
      '1',
    )
    expect(view.container.textContent).toContain('Nothing here')

    view.unmount()
  })

  it('throws when getRowId returns duplicate ids', () => {
    expect(() => renderGrid({ getRowId: () => 'same' })).toThrow(/unique/)
  })
})

describe('DataGrid sorting and selection', () => {
  it('sorts by header click and exposes aria-sort', () => {
    const view = renderGrid()
    const priceHeader = view.container.querySelector<HTMLElement>(
      '[role="columnheader"][data-column-id="price"]',
    )!
    expect(priceHeader.getAttribute('aria-sort')).toBe('none')

    act(() => priceHeader.querySelector('button')!.click())
    expect(priceHeader.getAttribute('aria-sort')).toBe('ascending')
    expect(
      view.container.querySelector(
        '[role="row"][aria-rowindex="2"] [data-column-id="price"]',
      )?.textContent,
    ).toBe('91')

    act(() => priceHeader.querySelector('button')!.click())
    expect(priceHeader.getAttribute('aria-sort')).toBe('descending')
    expect(
      view.container.querySelector(
        '[role="row"][aria-rowindex="2"] [data-column-id="price"]',
      )?.textContent,
    ).toBe('100')

    act(() => priceHeader.querySelector('button')!.click())
    expect(priceHeader.getAttribute('aria-sort')).toBe('none')
    expect(
      view.container.querySelector(
        '[role="row"][aria-rowindex="2"] [data-column-id="price"]',
      )?.textContent,
    ).toBe('100')

    view.unmount()
  })

  it('selects a row by click and Space', () => {
    const view = renderGrid({ selectionMode: 'multiple' })
    const first = cell(view.container, 'row-0', 'symbol') as HTMLElement

    act(() => first.click())
    expect(
      view.container.querySelector('[role="row"][data-row-id="row-0"]')?.getAttribute(
        'aria-selected',
      ),
    ).toBe('true')

    act(() => first.focus())
    act(() =>
      first.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true })),
    )
    expect(
      view.container.querySelector('[role="row"][data-row-id="row-0"]')?.getAttribute(
        'aria-selected',
      ),
    ).toBe('false')

    view.unmount()
  })

  it('leaves rows unselectable in none mode', () => {
    const view = renderGrid()
    const first = cell(view.container, 'row-0', 'symbol') as HTMLElement

    act(() => first.click())

    expect(
      view.container.querySelector('[role="row"][data-row-id="row-0"]')?.getAttribute(
        'aria-selected',
      ),
    ).toBeNull()

    view.unmount()
  })

  it('keeps manual sorting in input order while reporting sorting state', () => {
    const onChange = vi.fn()
    const view = renderGrid({ manualSorting: true, onStateChange: onChange })
    const priceHeader = view.container.querySelector<HTMLElement>(
      '[role="columnheader"][data-column-id="price"]',
    )!

    act(() => priceHeader.querySelector('button')!.click())

    expect(priceHeader.getAttribute('aria-sort')).toBe('ascending')
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ sorting: [{ id: 'price', desc: false }] }),
    )
    expect(
      view.container.querySelector(
        '[role="row"][aria-rowindex="2"] [data-column-id="price"]',
      )?.textContent,
    ).toBe('100')

    view.unmount()
  })

  it('supports controlled state', () => {
    const onChange = vi.fn()
    const state: DataGridState = {
      sorting: [],
      rowSelection: [],
      columnOrder: [],
      columnVisibility: {},
      columnSizing: {},
      columnPinning: { left: [], right: [] },
    }
    const view = renderGrid({ state, onStateChange: onChange })
    const priceHeader = view.container.querySelector<HTMLElement>(
      '[role="columnheader"][data-column-id="price"]',
    )!

    act(() => priceHeader.querySelector('button')!.click())

    expect(onChange).toHaveBeenCalled()
    expect(priceHeader.getAttribute('aria-sort')).toBe('none')
    expect(
      view.container.querySelector(
        '[role="row"][aria-rowindex="2"] [data-column-id="price"]',
      )?.textContent,
    ).toBe('100')

    view.rerender({
      state: { ...state, sorting: [{ id: 'price', desc: false }] },
    })
    expect(priceHeader.getAttribute('aria-sort')).toBe('ascending')
    expect(
      view.container.querySelector(
        '[role="row"][aria-rowindex="2"] [data-column-id="price"]',
      )?.textContent,
    ).toBe('91')

    view.unmount()
  })

  it('adds a secondary sort with Shift-click', () => {
    const onChange = vi.fn()
    const view = renderGrid({ onStateChange: onChange })
    const symbolHeader = view.container.querySelector<HTMLElement>(
      '[role="columnheader"][data-column-id="symbol"]',
    )!
    const priceHeader = view.container.querySelector<HTMLElement>(
      '[role="columnheader"][data-column-id="price"]',
    )!

    act(() => symbolHeader.querySelector('button')!.click())
    act(() =>
      priceHeader
        .querySelector('button')!
        .dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true })),
    )

    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        sorting: [
          { id: 'symbol', desc: false },
          { id: 'price', desc: false },
        ],
      }),
    )

    view.unmount()
  })

  it('replaces selection in single mode', () => {
    const view = renderGrid({ selectionMode: 'single' })

    act(() => (cell(view.container, 'row-0', 'symbol') as HTMLElement).click())
    act(() => (cell(view.container, 'row-1', 'symbol') as HTMLElement).click())

    expect(
      view.container.querySelector('[role="row"][data-row-id="row-0"]')?.getAttribute(
        'aria-selected',
      ),
    ).toBe('false')
    expect(
      view.container.querySelector('[role="row"][data-row-id="row-1"]')?.getAttribute(
        'aria-selected',
      ),
    ).toBe('true')

    view.unmount()
  })
})

describe('DataGrid keyboard navigation and handle', () => {
  it('navigates cells with the keyboard', () => {
    const view = renderGrid()
    const first = cell(view.container, 'row-0', 'symbol') as HTMLElement

    act(() => first.focus())
    expect(document.activeElement).toBe(first)

    act(() =>
      first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })),
    )
    expect(document.activeElement?.getAttribute('data-column-id')).toBe('price')

    act(() =>
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      ),
    )
    expect(document.activeElement?.getAttribute('data-row-id')).toBe('row-1')

    act(() =>
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
      ),
    )
    expect(document.activeElement?.getAttribute('data-column-id')).toBe('venue')

    act(() =>
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Home', ctrlKey: true, bubbles: true }),
      ),
    )
    expect(document.activeElement?.getAttribute('data-row-id')).toBe('row-0')
    expect(document.activeElement?.getAttribute('data-column-id')).toBe('symbol')

    act(() =>
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true }),
      ),
    )
    expect(document.activeElement?.getAttribute('data-row-id')).toBe('row-9')

    view.unmount()
  })

  it('activates a row with Enter', () => {
    const onRowActivate = vi.fn()
    const view = renderGrid({ onRowActivate })
    const first = cell(view.container, 'row-0', 'symbol') as HTMLElement

    act(() => first.focus())
    act(() =>
      first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })),
    )

    expect(onRowActivate).toHaveBeenCalledWith(rows[0])

    view.unmount()
  })

  it('exposes pinning, visibility, ordering, sizing, and state through the handle', () => {
    const ref: { current: DataGridHandle | null } = { current: null }
    const view = renderGrid({}, ref)

    expect(ref.current).not.toBeNull()

    act(() => ref.current?.setColumnPinned('symbol', 'left'))
    const symbolHeader = () =>
      view.container.querySelector<HTMLElement>(
        '[role="columnheader"][data-column-id="symbol"]',
      )
    expect(symbolHeader()?.getAttribute('data-pinned')).toBe('left')
    expect(ref.current?.getState().columnPinning.left).toEqual(['symbol'])

    act(() => ref.current?.setColumnSize('symbol', 180))
    expect(symbolHeader()?.style.width).toBe('180px')

    act(() => ref.current?.moveColumn('venue', 0))
    expect(ref.current?.getState().columnOrder).toEqual(['venue', 'symbol', 'price'])
    expect(
      [...view.container.querySelectorAll('[role="columnheader"]')].map((header) =>
        header.getAttribute('data-column-id'),
      ),
    ).toEqual(['symbol', 'venue', 'price'])

    act(() => ref.current?.setColumnVisibility('venue', false))
    expect(
      view.container.querySelector('[role="columnheader"][data-column-id="venue"]'),
    ).toBeNull()
    expect(ref.current?.getState().columnVisibility.venue).toBe(false)

    act(() => ref.current?.setSorting([{ id: 'price', desc: true }]))
    expect(symbolHeader()?.getAttribute('aria-sort')).toBe('none')
    expect(
      view.container
        .querySelector('[role="columnheader"][data-column-id="price"]')
        ?.getAttribute('aria-sort'),
    ).toBe('descending')

    view.unmount()
  })

  it('focuses and scrolls through the handle', () => {
    const ref: { current: DataGridHandle | null } = { current: null }
    const view = renderGrid({}, ref)

    act(() => ref.current?.focusCell('row-3', 'price'))
    expect(document.activeElement?.getAttribute('data-row-id')).toBe('row-3')
    expect(document.activeElement?.getAttribute('data-column-id')).toBe('price')

    act(() => ref.current?.scrollToRow('row-9'))
    expect(ref.current?.getVisibleRange()).not.toBeNull()

    act(() => ref.current?.scrollToIndex(999))
    expect(ref.current?.getState().sorting).toEqual([])

    view.unmount()
  })
})

describe('DataGrid realtime cells', () => {
  it('subscribes each mounted cell to its own row and column key', () => {
    const source = createRealtimeStore()
    const view = renderGrid({
      rows: rows.slice(0, 3),
      realtime: { store: source.store, columnIds: ['price'] },
    })

    expect(source.subscriptions()).toEqual([
      'row-0:price',
      'row-1:price',
      'row-2:price',
    ])

    view.unmount()
    expect(source.subscriptions()).toEqual([])
  })

  it('publishes the latest value once per frame', async () => {
    const source = createRealtimeStore()
    const view = renderGrid({
      rows: rows.slice(0, 3),
      realtime: { store: source.store, columnIds: ['price'] },
    })

    expect(cell(view.container, 'row-0', 'price')?.textContent).toBe('100')

    await act(async () => {
      source.set('row-0', 'price', 111)
      source.set('row-0', 'price', 222)
      await new Promise((resolve) => setTimeout(resolve, 20))
    })

    expect(cell(view.container, 'row-0', 'price')?.textContent).toBe('222')

    view.unmount()
  })

  it('pauses visual updates while inactive and catches up on reactivation', async () => {
    const source = createRealtimeStore()
    const view = renderGrid({
      rows: rows.slice(0, 3),
      realtime: { store: source.store, columnIds: ['price'] },
      active: false,
    })

    expect(source.subscriptions()).toEqual([
      'row-0:price',
      'row-1:price',
      'row-2:price',
    ])
    expect(cell(view.container, 'row-0', 'price')?.textContent).toBe('100')

    await act(async () => {
      source.set('row-0', 'price', 333)
      await new Promise((resolve) => setTimeout(resolve, 20))
    })

    expect(cell(view.container, 'row-0', 'price')?.textContent).toBe('100')
    expect(source.subscriptions()).toHaveLength(3)

    view.rerender({ active: false })
    expect(cell(view.container, 'row-0', 'price')?.textContent).toBe('100')
    expect(source.subscriptions()).toHaveLength(3)

    view.rerender({ active: true })
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20))
    })

    expect(cell(view.container, 'row-0', 'price')?.textContent).toBe('333')
    expect(source.subscriptions()).toHaveLength(3)

    view.unmount()
  })

  it('respects realtime.active independently of the prop', async () => {
    const source = createRealtimeStore()
    const view = renderGrid({
      rows: rows.slice(0, 2),
      realtime: { store: source.store, columnIds: ['price'], active: false },
    })

    await act(async () => {
      source.set('row-0', 'price', 444)
      await new Promise((resolve) => setTimeout(resolve, 20))
    })

    expect(cell(view.container, 'row-0', 'price')?.textContent).toBe('100')

    view.rerender({
      realtime: { store: source.store, columnIds: ['price'], active: true },
    })
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20))
    })

    expect(cell(view.container, 'row-0', 'price')?.textContent).toBe('444')

    view.unmount()
  })
})

describe('DataGrid review regressions', () => {
  it('does not paint a focus ring before a cell receives focus', () => {
    const view = renderGrid()
    expect(view.container.querySelectorAll('[data-focused]')).toHaveLength(0)

    const first = cell(view.container, 'row-0', 'symbol') as HTMLElement
    act(() => first.focus())
    expect(first.getAttribute('data-focused')).toBe('')

    const headerButton = view.container.querySelector<HTMLElement>(
      '[role="columnheader"][data-column-id="price"] button',
    )!
    act(() => headerButton.focus())
    expect(view.container.querySelectorAll('[data-focused]')).toHaveLength(0)

    view.unmount()
  })

  it('does not re-sort or rebuild row ids on selection or resize at 100k rows', () => {
    let comparisons = 0
    let rowIdCalls = 0
    const largeRows: Row[] = Array.from({ length: 100_000 }, (_, index) => ({
      id: `large-${index}`,
      symbol: `S${index}`,
      price: 100_000 - index,
      venue: 'X',
    }))
    const comparator = (left: Row, right: Row) => {
      comparisons += 1
      return left.price - right.price
    }
    const getRowId = (row: Row) => {
      rowIdCalls += 1
      return row.id
    }
    const ref: { current: DataGridHandle | null } = { current: null }
    const sortableColumns: DataGridColumn<Row>[] = [
      { id: 'symbol', header: 'Symbol', width: 100 },
      { id: 'price', header: 'Price', width: 100, sortComparator: comparator },
      { id: 'venue', header: 'Venue', width: 80 },
    ]
    const view = renderGrid(
      { rows: largeRows, columns: sortableColumns, getRowId, selectionMode: 'multiple' },
      ref,
    )
    const priceHeader = view.container.querySelector<HTMLElement>(
      '[role="columnheader"][data-column-id="price"]',
    )!

    act(() => priceHeader.querySelector('button')!.click())
    const comparatorCalls = comparisons
    const getRowIdCalls = rowIdCalls
    expect(comparatorCalls).toBeGreaterThan(0)

    const firstRowId =
      view.container
        .querySelector('.xui-data-grid-body [role="row"]')
        ?.getAttribute('data-row-id') ?? ''
    expect(firstRowId).not.toBe('')
    act(() => (cell(view.container, firstRowId, 'symbol') as HTMLElement).click())
    act(() => ref.current?.setColumnSize('price', 180))
    view.rerender({ getRowId: (row: Row) => row.id })

    expect(comparisons).toBe(comparatorCalls)
    expect(rowIdCalls).toBe(getRowIdCalls)

    view.unmount()
  })

  it('uses the realtime store server snapshot during SSR', () => {
    const getSnapshot = vi.fn(() => -98765)
    const getServerSnapshot = vi.fn((key: DataGridCellKey) =>
      key.columnId === 'price' ? 42 : undefined,
    )
    const store: DataGridRealtimeStore<number> = {
      subscribe: vi.fn(() => () => {}),
      getSnapshot,
      getServerSnapshot,
    }

    const html = renderToStaticMarkup(
      createElement(DataGrid, {
        rows: rows.slice(0, 2),
        columns,
        getRowId: (row: Row) => row.id,
        height: 200,
        rowHeight: 20,
        realtime: { store, columnIds: ['price'] },
      } as DataGridProps<Row>),
    )

    expect(html).toContain('42')
    expect(html).not.toContain('-98765')
    expect(getServerSnapshot).toHaveBeenCalled()
    expect(getSnapshot).not.toHaveBeenCalled()
  })
  it('keeps row identity when the getRowId function identity changes', () => {
    const view = renderGrid({ selectionMode: 'multiple', defaultState: { rowSelection: ['row-1'] } })
    const row = view.container.querySelector('[data-row-id="row-1"]')
    expect(row?.getAttribute('aria-selected')).toBe('true')
    view.rerender({ selectionMode: 'multiple', defaultState: { rowSelection: ['row-1'] }, getRowId: (row: Row) => row.id })
    expect(
      view.container.querySelector('[data-row-id="row-1"]')?.getAttribute('aria-selected'),
    ).toBe('true')
  })

})
