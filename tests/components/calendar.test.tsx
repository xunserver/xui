// @vitest-environment jsdom
import { act, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Calendar, type CalendarRootProps } from '../../packages/react/src/calendar/index.ts'
import { LocaleProvider } from '../../packages/react/src/locale/index.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function render(element: ReactElement) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  return {
    container,
    rerender: (next: ReactElement) => act(() => root.render(next)),
    unmount: () => {
      act(() => root.unmount())
      container.remove()
    },
  }
}

function renderCalendar(overrides: Partial<CalendarRootProps> = {}) {
  return render(
    <LocaleProvider locale="en">
      <Calendar.Root today="2026-03-05" defaultValue="2026-03-05" {...overrides}>
        <Calendar.Header />
        <Calendar.Grid />
      </Calendar.Root>
    </LocaleProvider>,
  )
}

function cell(container: HTMLElement, date: string): HTMLElement {
  const element = container.querySelector<HTMLElement>(`[data-date="${date}"]`)
  if (element === null) throw new Error(`missing ${date}`)
  return element
}

function key(grid: HTMLElement, key: string): void {
  act(() => {
    grid.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
  })
}

afterEach(() => {
  document.body.replaceChildren()
})

describe('Calendar', () => {
  it('renders one grid with today, selected, and outside-month states', () => {
    const view = renderCalendar()
    const grid = view.container.querySelector('[role="grid"]')
    expect(grid).not.toBeNull()
    expect(view.container.querySelectorAll('[role="gridcell"]').length).toBeGreaterThanOrEqual(28)
    expect(cell(view.container, '2026-03-05').getAttribute('aria-current')).toBe('date')
    expect(cell(view.container, '2026-03-05').getAttribute('aria-selected')).toBe('true')
    expect(view.container.querySelectorAll('[data-outside-month]').length).toBeGreaterThan(0)
    expect(view.container.querySelectorAll('[role="gridcell"][tabindex="0"]')).toHaveLength(1)
    view.unmount()
  })

  it('selects with a click and reports the civil string', () => {
    const onValueChange = vi.fn()
    const view = renderCalendar({ onValueChange })
    act(() => cell(view.container, '2026-03-10').click())
    expect(onValueChange).toHaveBeenCalledWith('2026-03-10')
    view.unmount()
  })

  it('moves with arrows and selects with Enter', () => {
    const onValueChange = vi.fn()
    const view = renderCalendar({ onValueChange })
    const grid = view.container.querySelector<HTMLElement>('[role="grid"]')!
    act(() => cell(view.container, '2026-03-05').focus())
    key(grid, 'ArrowRight')
    expect(document.activeElement).toBe(cell(view.container, '2026-03-06'))
    key(grid, 'Enter')
    expect(onValueChange).toHaveBeenCalledWith('2026-03-06')
    view.unmount()
  })

  it('honours min/max and disabled predicates', () => {
    const view = renderCalendar({
      min: '2026-03-03',
      max: '2026-03-08',
      isDateDisabled: (date) => date === '2026-03-06',
    })
    expect(cell(view.container, '2026-03-02').getAttribute('aria-disabled')).toBe('true')
    expect(cell(view.container, '2026-03-06').getAttribute('aria-disabled')).toBe('true')
    expect(cell(view.container, '2026-03-09').getAttribute('aria-disabled')).toBe('true')
    view.unmount()
  })

  it('moves to the week start/end with Home and End', () => {
    const view = renderCalendar()
    const grid = view.container.querySelector<HTMLElement>('[role="grid"]')!
    act(() => cell(view.container, '2026-03-05').focus())
    key(grid, 'Home')
    expect(document.activeElement).toBe(cell(view.container, '2026-03-01'))
    key(grid, 'End')
    expect(document.activeElement).toBe(cell(view.container, '2026-03-07'))
    view.unmount()
  })

  it('reports month changes only when the month changes', () => {
    const onMonthChange = vi.fn()
    const view = renderCalendar({ onMonthChange })
    const grid = view.container.querySelector<HTMLElement>('[role="grid"]')!
    act(() => cell(view.container, '2026-03-05').focus())
    key(grid, 'ArrowRight')
    expect(onMonthChange).not.toHaveBeenCalled()
    const buttons = view.container.querySelectorAll<HTMLButtonElement>('button')
    act(() => buttons[1]!.click())
    expect(onMonthChange).toHaveBeenCalledWith('2026-04-01')
    view.unmount()
  })

  it('follows an externally controlled month without write-back', () => {
    const onMonthChange = vi.fn()
    const view = renderCalendar({ month: '2026-03-01', onMonthChange })
    expect(view.container.querySelector('h2')?.textContent).toContain('March 2026')
    view.rerender(
      <LocaleProvider locale="en">
        <Calendar.Root today="2026-03-05" month="2026-05-01" onMonthChange={onMonthChange}>
          <Calendar.Header />
          <Calendar.Grid />
        </Calendar.Root>
      </LocaleProvider>,
    )
    expect(view.container.querySelector('h2')?.textContent).toContain('May 2026')
    expect(onMonthChange).not.toHaveBeenCalled()
    view.unmount()
  })

  it('reports controlled month navigation once', () => {
    const onMonthChange = vi.fn()
    const view = renderCalendar({ month: '2026-03-01', onMonthChange })
    const buttons = view.container.querySelectorAll<HTMLButtonElement>('button')
    act(() => buttons[1]!.click())
    expect(onMonthChange).toHaveBeenCalledTimes(1)
    expect(onMonthChange).toHaveBeenCalledWith('2026-04-01')
    view.rerender(
      <LocaleProvider locale="en">
        <Calendar.Root today="2026-03-05" month="2026-04-01" onMonthChange={onMonthChange}>
          <Calendar.Header />
          <Calendar.Grid />
        </Calendar.Root>
      </LocaleProvider>,
    )
    expect(view.container.querySelector('h2')?.textContent).toContain('April 2026')
    view.unmount()
  })

  it('keeps in-month keyboard focus under a controlled month', () => {
    const onValueChange = vi.fn()
    const view = renderCalendar({ month: '2026-03-01', value: '2026-03-20', onValueChange })
    const grid = view.container.querySelector<HTMLElement>('[role="grid"]')!
    act(() => cell(view.container, '2026-03-20').focus())
    key(grid, 'ArrowRight')
    expect(document.activeElement).toBe(cell(view.container, '2026-03-21'))
    key(grid, 'Enter')
    expect(onValueChange).toHaveBeenCalledWith('2026-03-21')
    view.unmount()
  })

  it('requests a controlled month change at the boundary and waits for the parent', () => {
    const onMonthChange = vi.fn()
    const view = renderCalendar({
      month: '2026-03-01',
      value: '2026-03-31',
      onMonthChange,
    })
    const grid = view.container.querySelector<HTMLElement>('[role="grid"]')!
    act(() => cell(view.container, '2026-03-31').focus())
    key(grid, 'ArrowRight')
    expect(onMonthChange).toHaveBeenCalledWith('2026-04-01')
    expect(document.activeElement).toBe(cell(view.container, '2026-03-31'))
    expect(view.container.querySelector('h2')?.textContent).toContain('March 2026')
    view.rerender(
      <LocaleProvider locale="en">
        <Calendar.Root
          today="2026-03-05"
          month="2026-04-01"
          value="2026-03-31"
          onMonthChange={onMonthChange}
        >
          <Calendar.Header />
          <Calendar.Grid />
        </Calendar.Root>
      </LocaleProvider>,
    )
    expect(view.container.querySelector('h2')?.textContent).toContain('April 2026')
    view.unmount()
  })

  it('moves months with the header buttons and PageUp/PageDown', () => {
    const view = renderCalendar()
    const buttons = view.container.querySelectorAll<HTMLButtonElement>('button')
    act(() => buttons[1]!.dispatchEvent(new MouseEvent('click', { bubbles: true })))
    expect(view.container.querySelector('h2')?.textContent).toContain('April 2026')
    const grid = view.container.querySelector<HTMLElement>('[role="grid"]')!
    key(grid, 'PageUp')
    expect(view.container.querySelector('h2')?.textContent).toContain('March 2026')
    view.unmount()
  })

  it('removes all cells and navigation from the tab order when disabled', () => {
    const view = renderCalendar({ disabled: true })
    expect(view.container.querySelectorAll('[role="gridcell"][tabindex]')).toHaveLength(0)
    for (const button of view.container.querySelectorAll<HTMLButtonElement>('button')) {
      expect(button.disabled).toBe(true)
    }
    view.unmount()
  })

  it('respects disabled and readOnly', () => {
    const view = renderCalendar({ disabled: true })
    expect(view.container.querySelector('[data-testid="calendar-root"]')?.hasAttribute('data-disabled')).toBe(
      true,
    )
    view.rerender(
      <LocaleProvider locale="en">
        <Calendar.Root today="2026-03-05" readOnly>
          <Calendar.Header />
          <Calendar.Grid />
        </Calendar.Root>
      </LocaleProvider>,
    )
    expect(view.container.querySelector('[data-testid="calendar-root"]')?.hasAttribute('data-readonly')).toBe(
      true,
    )
    view.unmount()
  })
})
