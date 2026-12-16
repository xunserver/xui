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
    const emptyRow = view.container.querySelector('.x-data-grid-empty')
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
        .querySelector('.x-data-grid-body [role="row"]')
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

describe('DataGrid P4 contract coverage', () => {
  it('exposes ARIA labelling, row labels, and ReactNode empty states with the header kept', () => {
    const view = renderGrid({
      rows: rows.slice(0, 3),
      'aria-labelledby': 'grid-heading',
      'aria-describedby': 'grid-help',
      getRowLabel: (row) => `Row ${row.id}`,
    })
    const grid = view.container.querySelector('[role="grid"]')!
    expect(grid.getAttribute('aria-labelledby')).toBe('grid-heading')
    expect(grid.getAttribute('aria-describedby')).toBe('grid-help')
    expect(grid.getAttribute('aria-label')).toBeNull()
    expect(
      view.container.querySelector('[role="row"][data-row-id="row-1"]')?.getAttribute('aria-label'),
    ).toBe('Row row-1')
    view.unmount()

    const empty = renderGrid({
      rows: [],
      emptyMessage: <span data-testid="custom-empty-node">Nothing to show</span>,
    })
    expect(empty.container.querySelectorAll('[role="columnheader"]')).toHaveLength(3)
    expect(empty.container.querySelector('[data-testid="custom-empty-node"]')?.textContent).toBe(
      'Nothing to show',
    )
    expect(empty.container.querySelector('[role="grid"]')?.getAttribute('aria-rowcount')).toBe('2')
    empty.unmount()
  })

  it('suppresses pseudo selection in none mode for pointer, keyboard, and initial state', () => {
    const onChange = vi.fn()
    const onRowActivate = vi.fn()
    const view = renderGrid({
      selectionMode: 'none',
      defaultState: { rowSelection: ['row-0'] },
      onStateChange: onChange,
      onRowActivate,
    })
    const row = view.container.querySelector<HTMLElement>('[role="row"][data-row-id="row-0"]')!
    expect(row.getAttribute('aria-selected')).toBeNull()
    expect(row.hasAttribute('data-selected')).toBe(false)
    expect(view.container.querySelectorAll('.x-data-grid-selected-marker-track')).toHaveLength(0)

    const first = cell(view.container, 'row-0', 'symbol') as HTMLElement
    act(() => first.click())
    act(() => first.focus())
    act(() =>
      first.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true })),
    )
    act(() =>
      first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })),
    )
    expect(onChange).not.toHaveBeenCalled()
    expect(onRowActivate).toHaveBeenCalledTimes(1)
    expect(onRowActivate).toHaveBeenCalledWith(rows[0])
    expect(row.hasAttribute('data-selected')).toBe(false)
    view.unmount()
  })

  it('keeps a single selection in single mode even when initial state has several ids', () => {
    const onChange = vi.fn()
    const view = renderGrid({
      selectionMode: 'single',
      defaultState: { rowSelection: ['row-0', 'row-1'] },
      onStateChange: onChange,
    })
    const selectedIds = () =>
      [...view.container.querySelectorAll('[role="row"][aria-selected="true"]')].map((node) =>
        node.getAttribute('data-row-id'),
      )
    expect(selectedIds()).toEqual(['row-0'])

    act(() => (cell(view.container, 'row-1', 'symbol') as HTMLElement).click())
    expect(selectedIds()).toEqual(['row-1'])
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ rowSelection: ['row-1'] }),
    )
    act(() => (cell(view.container, 'row-1', 'symbol') as HTMLElement).click())
    expect(selectedIds()).toEqual([])
    view.unmount()
  })

  it('normalizes single selection snapshots, handles, missing ids, and controlled inputs', () => {
    const ref: { current: DataGridHandle | null } = { current: null }
    const onChange = vi.fn()
    const view = renderGrid(
      { selectionMode: 'single', defaultState: { rowSelection: ['row-0', 'row-1'] }, onStateChange: onChange },
      ref,
    )
    const selectedIds = () =>
      [...view.container.querySelectorAll('[role="row"][aria-selected="true"]')].map((node) =>
        node.getAttribute('data-row-id'),
      )
    expect(selectedIds()).toEqual(['row-0'])
    expect(ref.current?.getState().rowSelection).toEqual(['row-0'])

    act(() => ref.current?.setRowSelection(['row-1', 'row-0']))
    expect(selectedIds()).toEqual(['row-1'])
    expect(ref.current?.getState().rowSelection).toEqual(['row-1'])
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ rowSelection: ['row-1'] }))
    act(() => ref.current?.setRowSelection(['row-0', 'row-1']))
    expect(selectedIds()).toEqual(['row-0'])
    expect(ref.current?.getState().rowSelection).toEqual(['row-0'])
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ rowSelection: ['row-0'] }))
    view.unmount()

    const refMissing: { current: DataGridHandle | null } = { current: null }
    const onChangeMissing = vi.fn()
    const missing = renderGrid(
      {
        selectionMode: 'single',
        defaultState: { rowSelection: ['missing-id', 'row-1'] },
        onStateChange: onChangeMissing,
      },
      refMissing,
    )
    expect(
      [...missing.container.querySelectorAll('[role="row"][aria-selected="true"]')].map((node) =>
        node.getAttribute('data-row-id'),
      ),
    ).toEqual(['row-1'])
    expect(refMissing.current?.getState().rowSelection).toEqual(['row-1'])
    act(() => (cell(missing.container, 'row-1', 'symbol') as HTMLElement).click())
    expect(missing.container.querySelector('[data-selected]')).toBeNull()
    expect(refMissing.current?.getState().rowSelection).toEqual([])
    expect(onChangeMissing).toHaveBeenLastCalledWith(
      expect.objectContaining({ rowSelection: [] }),
    )
    missing.unmount()

    const state: DataGridState = {
      sorting: [],
      rowSelection: ['row-0', 'row-1'],
      columnOrder: [],
      columnVisibility: {},
      columnSizing: {},
      columnPinning: { left: [], right: [] },
    }
    const refControlled: { current: DataGridHandle | null } = { current: null }
    const onChangeControlled = vi.fn()
    const controlled = renderGrid(
      { selectionMode: 'single', state, onStateChange: onChangeControlled },
      refControlled,
    )
    expect(
      [...controlled.container.querySelectorAll('[role="row"][aria-selected="true"]')].map((node) =>
        node.getAttribute('data-row-id'),
      ),
    ).toEqual(['row-0'])
    expect(refControlled.current?.getState().rowSelection).toEqual(['row-0'])
    act(() => (cell(controlled.container, 'row-1', 'symbol') as HTMLElement).click())
    expect(onChangeControlled).toHaveBeenLastCalledWith(
      expect.objectContaining({ rowSelection: ['row-1'] }),
    )
    controlled.rerender({ selectionMode: 'single', state, onStateChange: onChangeControlled })
    expect(
      controlled.container.querySelector('[role="row"][data-row-id="row-0"]')?.getAttribute('aria-selected'),
    ).toBe('true')
    expect(
      controlled.container.querySelector('[role="row"][data-row-id="row-1"]')?.getAttribute('aria-selected'),
    ).toBe('false')
    expect(refControlled.current?.getState().rowSelection).toEqual(['row-0'])
    controlled.unmount()
  })

  it('keeps inline controls and data-no-row-select targets out of row selection and activation', () => {
    const clicks: string[] = []
    const onRowActivate = vi.fn()
    const interactiveColumns: DataGridColumn<Row>[] = [
      { id: 'symbol', header: 'Symbol', width: 120 },
      {
        id: 'venue',
        header: 'Action',
        width: 160,
        cell: ({ row }) => (
          <span>
            <button
              type="button"
              data-testid={`inline-button-${row.id}`}
              onClick={() => clicks.push(row.id)}
            >
              Open
            </button>
            <span data-testid={`no-row-select-${row.id}`} data-no-row-select>
              Passive
            </span>
          </span>
        ),
      },
    ]
    const view = renderGrid({
      columns: interactiveColumns,
      rows: rows.slice(0, 2),
      selectionMode: 'multiple',
      onRowActivate,
    })
    const button = view.container.querySelector<HTMLButtonElement>('[data-testid="inline-button-row-0"]')!
    const passive = view.container.querySelector<HTMLElement>('[data-testid="no-row-select-row-0"]')!
    const row = view.container.querySelector('[role="row"][data-row-id="row-0"]')!

    act(() => button.click())
    expect(clicks).toEqual(['row-0'])
    expect(row.getAttribute('aria-selected')).toBe('false')
    expect(onRowActivate).not.toHaveBeenCalled()

    act(() => passive.click())
    expect(row.getAttribute('aria-selected')).toBe('false')

    act(() => button.focus())
    act(() =>
      button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })),
    )
    act(() =>
      button.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true })),
    )
    expect(onRowActivate).not.toHaveBeenCalled()
    expect(row.getAttribute('aria-selected')).toBe('false')

    act(() => (cell(view.container, 'row-0', 'symbol') as HTMLElement).click())
    expect(row.getAttribute('aria-selected')).toBe('true')
    view.unmount()
  })

  it('tracks focus independently from selection and clears focus for hidden columns or removed rows', () => {
    const ref: { current: DataGridHandle | null } = { current: null }
    const view = renderGrid({ selectionMode: 'multiple' }, ref)
    const first = cell(view.container, 'row-0', 'symbol') as HTMLElement
    const second = cell(view.container, 'row-1', 'symbol') as HTMLElement

    act(() => first.focus())
    expect(view.container.querySelectorAll('[data-focused]')).toHaveLength(1)
    expect(first.hasAttribute('data-focused')).toBe(true)

    act(() => second.click())
    expect(
      view.container.querySelector('[role="row"][data-row-id="row-1"]')?.getAttribute('aria-selected'),
    ).toBe('true')
    expect(first.hasAttribute('data-focused')).toBe(true)

    act(() => second.focus())
    expect(view.container.querySelectorAll('[data-focused]')).toHaveLength(1)
    expect(second.hasAttribute('data-focused')).toBe(true)

    act(() => ref.current?.setColumnVisibility('symbol', false))
    expect(view.container.querySelectorAll('[data-focused]')).toHaveLength(0)

    act(() => ref.current?.setColumnVisibility('symbol', true))
    const third = cell(view.container, 'row-2', 'symbol') as HTMLElement
    act(() => third.focus())
    expect(third.hasAttribute('data-focused')).toBe(true)
    view.rerender({ rows: rows.filter((row) => row.id !== 'row-2'), selectionMode: 'multiple' })
    expect(view.container.querySelectorAll('[data-focused]')).toHaveLength(0)
    view.unmount()
  })

  it('keeps focus identity through sorting and clears stale row selection without index rebinding', () => {
    const view = renderGrid({ selectionMode: 'multiple' })
    const focused = cell(view.container, 'row-0', 'symbol') as HTMLElement
    act(() => focused.focus())
    const priceHeader = view.container.querySelector<HTMLElement>(
      '[role="columnheader"][data-column-id="price"]',
    )!
    act(() => priceHeader.querySelector('button')!.click())
    const focusedAfter = view.container.querySelector<HTMLElement>('[data-focused]')
    expect(focusedAfter?.getAttribute('data-row-id')).toBe('row-0')
    expect(focusedAfter?.getAttribute('data-column-id')).toBe('symbol')

    const firstVisibleId = view.container
      .querySelector('.x-data-grid-body [role="row"]')
      ?.getAttribute('data-row-id')
    expect(firstVisibleId).toBe('row-9')

    act(() => (cell(view.container, 'row-1', 'symbol') as HTMLElement).click())
    view.rerender({
      rows: rows.filter((row) => row.id !== 'row-1'),
      selectionMode: 'multiple',
      defaultState: { rowSelection: ['row-1'] },
    })
    expect(view.container.querySelector('[data-selected]')).toBeNull()
    expect(view.container.querySelectorAll('.x-data-grid-selected-marker-track')).toHaveLength(0)
    view.unmount()
  })

  it('distinguishes sortable and non-sortable headers and supports additive sorting cycles', () => {
    const onChange = vi.fn()
    const view = renderGrid({ onStateChange: onChange })
    const priceHeader = view.container.querySelector<HTMLElement>(
      '[role="columnheader"][data-column-id="price"]',
    )!
    const nonSortable = renderGrid({
      columns: [{ id: 'symbol', header: 'Symbol', width: 100, sortable: false }],
      rows: rows.slice(0, 2),
    })
    expect(
      nonSortable.container.querySelector('[role="columnheader"] button'),
    ).toBeNull()
    expect(
      nonSortable.container.querySelector('.x-data-grid-sort-indicator'),
    ).toBeNull()
    nonSortable.unmount()

    act(() => priceHeader.querySelector('button')!.click())
    expect(priceHeader.getAttribute('aria-sort')).toBe('ascending')
    act(() => priceHeader.querySelector('button')!.click())
    expect(priceHeader.getAttribute('aria-sort')).toBe('descending')
    const symbolHeader = view.container.querySelector<HTMLElement>(
      '[role="columnheader"][data-column-id="symbol"]',
    )!
    act(() =>
      symbolHeader
        .querySelector('button')!
        .dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true })),
    )
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        sorting: [
          { id: 'price', desc: true },
          { id: 'symbol', desc: false },
        ],
      }),
    )
    act(() => priceHeader.querySelector('button')!.click())
    expect(priceHeader.getAttribute('aria-sort')).toBe('none')
    act(() => priceHeader.querySelector('button')!.click())
    expect(priceHeader.getAttribute('aria-sort')).toBe('ascending')
    act(() => priceHeader.querySelector('button')!.click())
    expect(priceHeader.getAttribute('aria-sort')).toBe('descending')
    act(() => priceHeader.querySelector('button')!.click())
    expect(priceHeader.getAttribute('aria-sort')).toBe('none')
    view.unmount()
  })

  it('keeps manual sorting rows in input order until the consumer supplies them', () => {
    const view = renderGrid({ manualSorting: true })
    const priceHeader = view.container.querySelector<HTMLElement>(
      '[role="columnheader"][data-column-id="price"]',
    )!
    act(() => priceHeader.querySelector('button')!.click())
    expect(priceHeader.getAttribute('aria-sort')).toBe('ascending')
    expect(
      view.container
        .querySelector('.x-data-grid-body [role="row"]')
        ?.getAttribute('data-row-id'),
    ).toBe('row-0')

    const sorted = [...rows].sort((left, right) => left.price - right.price)
    view.rerender({ manualSorting: true, rows: sorted })
    expect(
      view.container
        .querySelector('.x-data-grid-body [role="row"]')
        ?.getAttribute('data-row-id'),
    ).toBe('row-9')
    view.unmount()
  })

  it('never exposes unaccepted controlled state keys and reports complete snapshots', () => {
    const initial: DataGridState = {
      sorting: [],
      rowSelection: [],
      columnOrder: [],
      columnVisibility: {},
      columnSizing: {},
      columnPinning: { left: [], right: [] },
    }
    const onChange = vi.fn()
    const ref: { current: DataGridHandle | null } = { current: null }
    const view = renderGrid(
      { state: initial, onStateChange: onChange, selectionMode: 'multiple' },
      ref,
    )
    const priceHeader = () =>
      view.container.querySelector<HTMLElement>('[role="columnheader"][data-column-id="price"]')!

    act(() => ref.current?.setSorting([{ id: 'price', desc: false }]))
    expect(onChange).toHaveBeenLastCalledWith({
      ...initial,
      sorting: [{ id: 'price', desc: false }],
    })
    expect(priceHeader().getAttribute('aria-sort')).toBe('none')

    act(() => ref.current?.setRowSelection(['row-1']))
    expect(
      view.container.querySelector('[role="row"][data-row-id="row-1"]')?.getAttribute('aria-selected'),
    ).toBe('false')
    act(() => ref.current?.setColumnOrder(['price', 'symbol', 'venue']))
    expect(
      view.container.querySelector('[role="columnheader"]')?.getAttribute('data-column-id'),
    ).toBe('symbol')
    act(() => ref.current?.setColumnVisibility('venue', false))
    expect(view.container.querySelector('[role="columnheader"][data-column-id="venue"]')).not.toBeNull()
    act(() => ref.current?.setColumnSize('symbol', 150))
    expect(priceHeader().parentElement?.querySelector('[data-column-id="symbol"]')?.getAttribute('style')).toContain('100px')
    act(() => ref.current?.setColumnPinned('symbol', 'left'))
    expect(
      view.container.querySelector('[role="columnheader"][data-column-id="symbol"]')?.getAttribute('data-pinned'),
    ).toBeNull()
    for (const call of onChange.mock.calls) {
      expect(Object.keys(call[0]).sort()).toEqual([
        'columnOrder',
        'columnPinning',
        'columnSizing',
        'columnVisibility',
        'rowSelection',
        'sorting',
      ])
    }
    expect(onChange).toHaveBeenLastCalledWith({
      sorting: [],
      rowSelection: [],
      columnOrder: [],
      columnVisibility: {},
      columnSizing: {},
      columnPinning: { left: ['symbol'], right: [] },
    })

    const accepted: DataGridState = {
      ...initial,
      sorting: [{ id: 'price', desc: false }],
      rowSelection: ['row-1'],
      columnOrder: ['price', 'symbol', 'venue'],
      columnVisibility: { venue: false },
      columnSizing: { symbol: 150 },
      columnPinning: { left: ['symbol'], right: [] },
    }
    view.rerender({
      state: accepted,
      onStateChange: onChange,
      selectionMode: 'multiple',
    })
    expect(priceHeader().getAttribute('aria-sort')).toBe('ascending')
    expect(
      view.container.querySelector('[role="row"][data-row-id="row-1"]')?.getAttribute('aria-selected'),
    ).toBe('true')
    expect(
      [...view.container.querySelectorAll('[role="columnheader"]')].map((header) =>
        header.getAttribute('data-column-id'),
      ),
    ).toEqual(['symbol', 'price'])
    expect(view.container.querySelector('[role="columnheader"][data-column-id="venue"]')).toBeNull()
    expect(
      view.container.querySelector('[role="columnheader"][data-column-id="symbol"]')?.getAttribute('data-pinned'),
    ).toBe('left')
    view.unmount()
  })

  it('supports partial controlled state while other state keys stay uncontrolled', () => {
    const onChange = vi.fn()
    const view = renderGrid({
      selectionMode: 'multiple',
      state: { sorting: [] },
      onStateChange: onChange,
    })
    act(() => (cell(view.container, 'row-0', 'symbol') as HTMLElement).click())
    expect(
      view.container.querySelector('[role="row"][data-row-id="row-0"]')?.getAttribute('aria-selected'),
    ).toBe('true')
    act(() => (cell(view.container, 'row-1', 'symbol') as HTMLElement).click())
    expect(
      view.container.querySelector('[role="row"][data-row-id="row-1"]')?.getAttribute('aria-selected'),
    ).toBe('true')

    const priceHeader = view.container.querySelector<HTMLElement>(
      '[role="columnheader"][data-column-id="price"]',
    )!
    act(() => priceHeader.querySelector('button')!.click())
    expect(priceHeader.getAttribute('aria-sort')).toBe('none')
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ sorting: [{ id: 'price', desc: false }] }),
    )
    view.rerender({
      selectionMode: 'multiple',
      state: { sorting: [{ id: 'price', desc: false }] },
      onStateChange: onChange,
    })
    expect(priceHeader.getAttribute('aria-sort')).toBe('ascending')
    expect(
      view.container.querySelector('[role="row"][data-row-id="row-0"]')?.getAttribute('aria-selected'),
    ).toBe('true')
    view.unmount()
  })

  it('marks only pinned group edges and removes all columns cleanly when hidden', () => {
    const fourColumns: DataGridColumn<Row>[] = [
      { id: 'symbol', header: 'Symbol', width: 80 },
      { id: 'price', header: 'Price', width: 80 },
      { id: 'venue', header: 'Venue', width: 80 },
      { id: 'extra', header: 'Extra', width: 80 },
    ]
    const view = renderGrid({
      columns: fourColumns,
      defaultState: {
        columnPinning: { left: ['symbol', 'price'], right: ['venue', 'extra'] },
      },
    })
    const headers = [...view.container.querySelectorAll<HTMLElement>('[role="columnheader"]')]
    expect(
      headers.map((header) => [
        header.getAttribute('data-column-id'),
        header.getAttribute('data-pinned-edge'),
      ]),
    ).toEqual([
      ['symbol', null],
      ['price', 'left'],
      ['venue', 'right'],
      ['extra', null],
    ])
    expect(
      cell(view.container, 'row-0', 'price')?.getAttribute('data-pinned-edge'),
    ).toBe('left')
    expect(
      cell(view.container, 'row-0', 'venue')?.getAttribute('data-pinned-edge'),
    ).toBe('right')
    expect(
      cell(view.container, 'row-0', 'symbol')?.hasAttribute('data-pinned-edge'),
    ).toBe(false)
    view.unmount()

    const ref: { current: DataGridHandle | null } = { current: null }
    const hidden = renderGrid({}, ref)
    act(() => {
      ref.current?.setColumnVisibility('symbol', false)
      ref.current?.setColumnVisibility('price', false)
      ref.current?.setColumnVisibility('venue', false)
    })
    expect(hidden.container.querySelectorAll('[role="columnheader"]')).toHaveLength(0)
    expect(hidden.container.querySelectorAll('[role="gridcell"]')).toHaveLength(0)
    expect(ref.current?.getState().columnVisibility).toEqual({
      symbol: false,
      price: false,
      venue: false,
    })
    act(() => ref.current?.setColumnVisibility('price', true))
    expect(
      [...hidden.container.querySelectorAll('[role="columnheader"]')].map((header) =>
        header.getAttribute('data-column-id'),
      ),
    ).toEqual(['price'])
    hidden.unmount()
  })

  it('resizes columns through keyboard handles with min/max clamps and skips non-resizable columns', () => {
    const view = renderGrid({
      columns: [
        { id: 'symbol', header: 'Symbol', width: 100, minWidth: 80, maxWidth: 130 },
        { id: 'price', header: 'Price', width: 100 },
        { id: 'venue', header: 'Venue', width: 80, resizable: false },
      ],
    })
    expect(
      view.container.querySelector('[role="separator"][aria-label="Resize venue"]'),
    ).toBeNull()
    const handle = view.container.querySelector<HTMLElement>(
      '[role="separator"][aria-label="Resize symbol"]',
    )!
    expect(handle.getAttribute('aria-valuenow')).toBe('100')
    expect(handle.getAttribute('aria-valuemin')).toBe('80')
    expect(handle.getAttribute('aria-valuemax')).toBe('130')
    act(() =>
      handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })),
    )
    expect(handle.getAttribute('aria-valuenow')).toBe('116')
    act(() =>
      handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })),
    )
    expect(handle.getAttribute('aria-valuenow')).toBe('130')
    act(() =>
      handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })),
    )
    act(() =>
      handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })),
    )
    act(() =>
      handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })),
    )
    act(() =>
      handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })),
    )
    expect(handle.getAttribute('aria-valuenow')).toBe('80')
    view.unmount()
  })

  it('keeps realtime values keyed to row and column identity through reorder, pin, sort, and hide', async () => {
    const source = createRealtimeStore()
    const ref: { current: DataGridHandle | null } = { current: null }
    const view = renderGrid(
      {
        rows: rows.slice(0, 3),
        realtime: { store: source.store, columnIds: ['price'] },
      },
      ref,
    )
    await act(async () => {
      source.set('row-0', 'price', 111)
      source.set('row-1', 'price', 222)
      await new Promise((resolve) => setTimeout(resolve, 20))
    })
    expect(cell(view.container, 'row-0', 'price')?.textContent).toBe('111')
    expect(cell(view.container, 'row-1', 'price')?.textContent).toBe('222')

    act(() => ref.current?.moveColumn('price', 0))
    expect(cell(view.container, 'row-0', 'price')?.textContent).toBe('111')
    act(() => ref.current?.setColumnPinned('price', 'left'))
    expect(cell(view.container, 'row-0', 'price')?.getAttribute('data-pinned')).toBe('left')
    expect(cell(view.container, 'row-0', 'price')?.textContent).toBe('111')
    act(() => ref.current?.setSorting([{ id: 'price', desc: true }]))
    expect(cell(view.container, 'row-1', 'price')?.textContent).toBe('222')
    expect(cell(view.container, 'row-0', 'price')?.textContent).toBe('111')

    act(() => ref.current?.setColumnVisibility('price', false))
    expect(source.subscriptions()).toEqual([])
    act(() => ref.current?.setColumnVisibility('price', true))
    expect(source.subscriptions()).toEqual(['row-0:price', 'row-1:price', 'row-2:price'])
    view.unmount()
    expect(source.subscriptions()).toEqual([])
  })

  it('exposes the DataGridHandle for scroll, focus, visibility, ordering, and sizing', () => {
    const ref: { current: DataGridHandle | null } = { current: null }
    const view = renderGrid(
      {
        rows: rows.slice(0, 6),
        selectionMode: 'multiple',
      },
      ref,
    )
    expect(ref.current?.element).not.toBeNull()
    expect(ref.current?.getVisibleRange()).not.toBeNull()
    act(() => ref.current?.scrollToIndex(-1))
    act(() => ref.current?.scrollToIndex(999))
    act(() => ref.current?.scrollToRow('missing-row'))
    act(() => ref.current?.setColumnSize('symbol', 9999))
    expect(ref.current?.getState().columnSizing.symbol).toBe(800)
    act(() => ref.current?.setColumnSize('symbol', -20))
    expect(ref.current?.getState().columnSizing.symbol).toBe(60)
    act(() => ref.current?.setRowSelection(['row-0', 'row-2']))
    expect(ref.current?.getState().rowSelection).toEqual(['row-0', 'row-2'])
    act(() => ref.current?.focusCell('row-4', 'price'))
    expect(document.activeElement?.getAttribute('data-row-id')).toBe('row-4')
    expect(document.activeElement?.getAttribute('data-column-id')).toBe('price')
    expect(document.activeElement?.hasAttribute('data-focused')).toBe(true)
    view.unmount()
  })
})
