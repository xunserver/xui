// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DataGrid } from '../../packages/data-grid/src/data-grid.tsx'
import type {
  DataGridColumn,
  DataGridHandle,
  DataGridProps,
  DataGridState,
} from '../../packages/data-grid/src/types.ts'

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
