// @vitest-environment jsdom
import { act, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DatePicker } from '../../packages/react/src/date-picker/index.ts'
import { LocaleProvider } from '../../packages/react/src/locale/index.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function render(element: ReactElement) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  return { container, unmount: () => { act(() => root.unmount()); container.remove() } }
}

function renderPicker(props: { defaultValue?: string; value?: string | null; min?: string; name?: string; form?: string; disabled?: boolean; readOnly?: boolean; onValueChange?: (value: string | null) => void; onInvalidChange?: (invalid: boolean) => void } = {}) {
  return render(
    <LocaleProvider locale="en">
      <DatePicker.Root today="2026-03-05" {...props}>
        <DatePicker.Input />
        <DatePicker.Trigger />
        <DatePicker.Content />
        <DatePicker.Clear />
      </DatePicker.Root>
    </LocaleProvider>,
  )
}

afterEach(() => document.body.replaceChildren())

describe('DatePicker', () => {
  it('renders segmented date fields and the hidden form input', () => {
    const view = renderPicker({ defaultValue: '2026-03-05' })
    const field = view.container.querySelector('[data-testid="date-picker-input"]')
    expect(field).not.toBeNull()
    expect(view.container.querySelectorAll('.xui-date-picker-segment').length).toBeGreaterThan(2)
    const hidden = view.container.querySelector('input[type="hidden"]')
    expect(hidden?.getAttribute('value')).toBe('2026-03-05')
    view.unmount()
  })

  it('exposes external/internal invalid and reports internal validity', () => {
    const onInvalidChange = vi.fn()
    const view = renderPicker({
      value: '2026-03-01',
      min: '2026-03-10',
      onInvalidChange,
    })
    expect(onInvalidChange).toHaveBeenCalledWith(true)
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)
    view.unmount()
    const valid = renderPicker({ value: '2026-03-01', min: '2026-02-01', onInvalidChange })
    expect(valid.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(false)
    valid.unmount()
  })

  it('wires name/form and disables clear/trigger when disabled', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-03-05', name: 'due', form: 'f', disabled: true, onValueChange })
    const hidden = view.container.querySelector('input[type="hidden"]')
    expect(hidden?.getAttribute('name')).toBe('due')
    expect(hidden?.getAttribute('form')).toBe('f')
    expect((view.container.querySelector('[data-testid="date-picker-clear"]') as HTMLButtonElement).disabled).toBe(true)
    expect((view.container.querySelector('[data-testid="date-picker-trigger"]') as HTMLButtonElement).disabled).toBe(true)
    act(() => (view.container.querySelector('[data-testid="date-picker-clear"]') as HTMLButtonElement).click())
    expect(onValueChange).not.toHaveBeenCalled()
    view.unmount()
  })

  it('clears the value', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-03-05', onValueChange })
    act(() => (view.container.querySelector('[data-testid="date-picker-clear"]') as HTMLElement).click())
    expect(onValueChange).toHaveBeenCalledWith(null)
    view.unmount()
  })

  it('selects a day from the calendar popup', () => {
    const onValueChange = vi.fn()
    const view = render(
      <LocaleProvider locale="en">
        <DatePicker.Root today="2026-03-05" defaultValue="2026-03-05" defaultOpen onValueChange={onValueChange}>
          <DatePicker.Input />
          <DatePicker.Content />
        </DatePicker.Root>
      </LocaleProvider>,
    )
    const target = document.querySelector('[data-date="2026-03-10"]') as HTMLElement | null
    expect(target).not.toBeNull()
    act(() => target!.click())
    expect(onValueChange).toHaveBeenCalledWith('2026-03-10')
    view.unmount()
  })
})

it('renders an initially open content', () => {
  const view = render(
    <LocaleProvider locale="en">
      <DatePicker.Root today="2026-03-05" defaultValue="2026-03-05" defaultOpen>
        <DatePicker.Input />
        <DatePicker.Content />
      </DatePicker.Root>
    </LocaleProvider>,
  )
  expect(view.container).toBeTruthy()
  view.unmount()
})
