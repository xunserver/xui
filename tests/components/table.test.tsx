// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
} from '../../packages/react/src/table/index.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const unmounters: Array<() => void> = []

afterEach(() => {
  for (const unmount of unmounters.splice(0)) unmount()
  document.body.replaceChildren()
})

function render(element: ReactElement): HTMLDivElement {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  unmounters.push(() => act(() => root.unmount()))
  return container
}

describe('Table public parts', () => {
  it('exposes every part through the namespace and individually', () => {
    expect(Table.Root).toBe(TableRoot)
    expect(Table.Header).toBe(TableHeader)
    expect(Table.Body).toBe(TableBody)
    expect(Table.Footer).toBe(TableFooter)
    expect(Table.Row).toBe(TableRow)
    expect(Table.Head).toBe(TableHead)
    expect(Table.Cell).toBe(TableCell)
    expect(Table.Caption).toBe(TableCaption)
  })

  it('renders native table semantics without wrappers', () => {
    const container = render(
      createElement(
        TableRoot,
        null,
        createElement(TableCaption, null, 'Positions'),
        createElement(
          TableHeader,
          null,
          createElement(
            TableRow,
            null,
            createElement(TableHead, { scope: 'col' }, 'Symbol'),
            createElement(TableHead, { scope: 'col' }, 'Qty'),
          ),
        ),
        createElement(
          TableBody,
          null,
          createElement(
            TableRow,
            null,
            createElement(TableCell, null, 'AAPL'),
            createElement(TableCell, null, '10'),
          ),
        ),
        createElement(
          TableFooter,
          null,
          createElement(TableRow, null, createElement(TableCell, null, 'Total')),
        ),
      ),
    )
    const table = container.firstElementChild!
    expect(table.tagName).toBe('TABLE')
    expect(table.classList.contains('xui-table')).toBe(true)
    expect(container.querySelector('table > thead > tr > th')?.textContent).toBe('Symbol')
    expect(container.querySelector('table > tbody > tr > td')?.textContent).toBe('AAPL')
    expect(container.querySelector('table > tfoot > tr > td')?.textContent).toBe('Total')
    expect(container.querySelector('table > caption')?.textContent).toBe('Positions')
    expect(table.querySelector('div')).toBeNull()
  })
})
