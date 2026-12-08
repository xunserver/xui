// @vitest-environment jsdom
import { act, useState, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DatePicker } from '../../packages/react/src/date-picker/index.ts'
import { Field } from '../../packages/react/src/field/index.ts'
import { LocaleProvider } from '../../packages/react/src/locale/index.ts'
import type { XuiDate } from '../../packages/react/src/shared/date-types.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

// The segmented field settles a valid display briefly before committing, so a
// wrong-order digit stream cannot commit an intermediate four-digit year.
const SETTLE_MS = 250

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
})

interface Mounted {
  unmount: () => void
}
const mounted: Mounted[] = []

afterEach(() => {
  for (const view of mounted.splice(0)) view.unmount()
  document.body.replaceChildren()
  vi.useRealTimers()
})

function render(element: ReactElement) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  let active = true
  const view = {
    container,
    rerender: (next: ReactElement) => act(() => root.render(next)),
    unmount: () => {
      if (!active) return
      active = false
      act(() => root.unmount())
      container.remove()
    },
  }
  mounted.push(view)
  return view
}

interface PickerProps {
  value?: XuiDate | null
  defaultValue?: XuiDate | null
  min?: XuiDate
  max?: XuiDate
  isDateDisabled?: (date: XuiDate) => boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  onValueChange?: (value: XuiDate | null) => void
  onInvalidChange?: (invalid: boolean) => void
  name?: string
  form?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  invalid?: boolean
  locale?: string
}

function picker({ locale = 'en-US', ...props }: PickerProps = {}) {
  return (
    <LocaleProvider locale={locale}>
      <DatePicker.Root today="2026-03-05" {...props}>
        <DatePicker.Input />
        <DatePicker.Trigger />
        <DatePicker.Content />
        <DatePicker.Clear />
      </DatePicker.Root>
    </LocaleProvider>
  )
}

function renderPicker(props: PickerProps = {}) {
  return render(picker(props))
}

function segment(container: Element, type: 'month' | 'day' | 'year'): HTMLElement {
  const element = container.querySelector<HTMLElement>(`[data-segment-type="${type}"]`)
  if (element === null) throw new Error(`missing ${type} segment`)
  return element
}

function segments(container: Element): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>('[role="spinbutton"]')]
}

/**
 * Dispatches the native input sequence a hardware keyboard produces on a
 * contenteditable segment. React Aria's segmented field consumes `beforeinput`;
 * the `input` event follows it in a real browser.
 */
function insertText(element: HTMLElement, key: string): void {
  act(() => {
    element.dispatchEvent(
      new InputEvent('beforeinput', {
        inputType: 'insertText',
        data: key,
        bubbles: true,
        cancelable: true,
      }),
    )
    element.dispatchEvent(
      new InputEvent('input', { inputType: 'insertText', data: key, bubbles: true }),
    )
  })
}

/** Types into the focused segment and lets the field move focus as it fills. */
function typeKeys(
  container: Element,
  start: 'month' | 'day' | 'year' | null,
  keys: string,
  delayMs = 0,
): void {
  if (start !== null) act(() => segment(container, start).focus())
  for (const key of keys) {
    const active = document.activeElement
    if (!(active instanceof HTMLElement)) throw new Error('no active element')
    insertText(active, key)
    if (delayMs > 0) act(() => vi.advanceTimersByTime(delayMs))
  }
}

function pressKey(element: Element, key: string): void {
  act(() => {
    element.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    )
  })
}

function pressEnter(element: Element): void {
  pressKey(element, 'Enter')
}

function pressEscape(element: Element): void {
  pressKey(element, 'Escape')
}

/** Clears the typing settle window so a valid display commits. */
function settle(): void {
  act(() => {
    vi.advanceTimersByTime(SETTLE_MS)
  })
}

function paste(element: Element, text: string): void {
  const event = new Event('paste', { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } })
  act(() => element.dispatchEvent(event))
}

function hiddenInput(container: Element): HTMLInputElement {
  const input = container.querySelector<HTMLInputElement>('input[type="hidden"]')
  if (input === null) throw new Error('missing hidden input')
  return input
}

/** The civil date the visible segments spell, or null when it is not committable. */
function visibleDate(container: Element): XuiDate | null {
  const text = (type: string) =>
    segment(container, type as 'month' | 'day' | 'year').textContent ?? ''
  const year = text('year')
  const month = text('month')
  const day = text('day')
  if (!/^\d{4}$/.test(year) || !/^\d+$/.test(month) || !/^\d+$/.test(day)) return null
  return `${year}-${String(Number(month)).padStart(2, '0')}-${String(Number(day)).padStart(2, '0')}` as XuiDate
}

function ControlledTypingPicker({
  locale = 'en-US',
  onValueChange,
}: {
  locale?: string
  onValueChange?: (value: XuiDate | null) => void
}) {
  const [value, setValue] = useState<XuiDate | null>(null)
  return (
    <LocaleProvider locale={locale}>
      <DatePicker.Root
        today="2026-03-05"
        value={value}
        onValueChange={(next) => {
          setValue(next)
          onValueChange?.(next)
        }}
      >
        <DatePicker.Input />
        <DatePicker.Trigger />
        <DatePicker.Content />
        <DatePicker.Clear />
      </DatePicker.Root>
    </LocaleProvider>
  )
}

function ControlledValuePicker({
  initial,
  locale = 'en-US',
  onValueChange,
  onInvalidChange,
}: {
  initial: XuiDate
  locale?: string
  onValueChange?: (value: XuiDate | null) => void
  onInvalidChange?: (invalid: boolean) => void
}) {
  const [value, setValue] = useState<XuiDate | null>(initial)
  return (
    <LocaleProvider locale={locale}>
      <DatePicker.Root
        today="2026-03-05"
        value={value}
        onValueChange={(next) => {
          setValue(next)
          onValueChange?.(next)
        }}
        onInvalidChange={onInvalidChange}
      >
        <DatePicker.Input />
        <DatePicker.Trigger />
        <DatePicker.Content />
        <DatePicker.Clear />
      </DatePicker.Root>
    </LocaleProvider>
  )
}

describe('DatePicker', () => {
  it('renders segmented date fields and the hidden form input', () => {
    const view = renderPicker({ defaultValue: '2026-03-05' })
    const field = view.container.querySelector('[data-testid="date-picker-input"]')
    expect(field).not.toBeNull()
    expect(view.container.querySelectorAll('.xui-date-picker-segment').length).toBeGreaterThan(2)
    expect(hiddenInput(view.container).value).toBe('2026-03-05')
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
  })

  it('wires name/form and disables clear/trigger when disabled', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({
      defaultValue: '2026-03-05',
      name: 'due',
      form: 'f',
      disabled: true,
      onValueChange,
    })
    const hidden = hiddenInput(view.container)
    expect(hidden.getAttribute('name')).toBe('due')
    expect(hidden.getAttribute('form')).toBe('f')
    expect(
      (view.container.querySelector('[data-testid="date-picker-clear"]') as HTMLButtonElement).disabled,
    ).toBe(true)
    expect(
      (view.container.querySelector('[data-testid="date-picker-trigger"]') as HTMLButtonElement)
        .disabled,
    ).toBe(true)
    act(() =>
      (
        view.container.querySelector('[data-testid="date-picker-clear"]') as HTMLButtonElement
      ).click(),
    )
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('clears the value', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-03-05', onValueChange })
    act(() =>
      (view.container.querySelector('[data-testid="date-picker-clear"]') as HTMLElement).click(),
    )
    expect(onValueChange).toHaveBeenCalledWith(null)
    expect(hiddenInput(view.container).value).toBe('')
  })

  it('selects a day from the calendar popup', () => {
    const onValueChange = vi.fn()
    const view = render(
      <LocaleProvider locale="en-US">
        <DatePicker.Root
          today="2026-03-05"
          defaultValue="2026-03-05"
          defaultOpen
          onValueChange={onValueChange}
        >
          <DatePicker.Input />
          <DatePicker.Content />
        </DatePicker.Root>
      </LocaleProvider>,
    )
    const target = document.querySelector('[data-date="2026-03-10"]') as HTMLElement | null
    expect(target).not.toBeNull()
    act(() => target!.click())
    expect(onValueChange).toHaveBeenCalledWith('2026-03-10')
  })
})

describe('DatePicker disabled and read-only', () => {
  it('readOnly pasting does not change the value', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-03-05', readOnly: true, onValueChange })
    const field = view.container.querySelector('.xui-date-picker-field') as HTMLElement
    const trigger = view.container.querySelector(
      '[data-testid="date-picker-trigger"]',
    ) as HTMLButtonElement
    paste(field, '2026-04-01')
    act(() => trigger.click())
    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('2026-03-05')
    expect(segment(view.container, 'day').textContent).toBe('5')
    expect(trigger.disabled).toBe(true)
  })

  it('readOnly ignores typing and backspace', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-03-05', readOnly: true, onValueChange })
    typeKeys(view.container, 'day', '12')
    pressKey(segment(view.container, 'day'), 'Backspace')
    settle()
    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('2026-03-05')
    expect(segment(view.container, 'day').textContent).toBe('5')
    expect(segment(view.container, 'day').getAttribute('contenteditable')).toBe('false')
    expect(segment(view.container, 'day').getAttribute('aria-readonly')).toBe('true')
  })

  it('disabled ignores typing, paste, backspace, and calendar trigger', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-03-05', disabled: true, onValueChange })
    const field = view.container.querySelector('.xui-date-picker-field') as HTMLElement
    const trigger = view.container.querySelector(
      '[data-testid="date-picker-trigger"]',
    ) as HTMLButtonElement

    typeKeys(view.container, 'day', '1')
    pressKey(segment(view.container, 'day'), 'Backspace')
    paste(field, '2026-04-01')
    act(() => trigger.click())
    settle()

    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('2026-03-05')
    expect(segment(view.container, 'day').textContent).toBe('5')
    expect(segment(view.container, 'day').getAttribute('contenteditable')).toBe('false')
    expect(segment(view.container, 'day').hasAttribute('tabindex')).toBe(false)
    expect(segment(view.container, 'day').getAttribute('aria-disabled')).toBe('true')
    expect(trigger.disabled).toBe(true)
    expect(document.querySelector('[data-testid="date-picker-content"]')).toBeNull()
  })
})

describe('DatePicker Escape', () => {
  it('Escape restores the committed value without calling onValueChange', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-02-05', onValueChange })
    typeKeys(view.container, 'day', '30')
    expect(segment(view.container, 'day').textContent).toBe('30')
    expect(hiddenInput(view.container).value).toBe('')

    pressEscape(segment(view.container, 'day'))

    expect(onValueChange).not.toHaveBeenCalled()
    expect(segment(view.container, 'day').textContent).toBe('5')
    expect(hiddenInput(view.container).value).toBe('2026-02-05')
  })

  it('Escape cancels a settled-but-pending commit and restores the previous value', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-03-05', onValueChange })
    typeKeys(view.container, 'day', '21')
    // The display is valid but the settle window has not elapsed yet.
    expect(hiddenInput(view.container).value).toBe('2026-03-21')
    pressEscape(segment(view.container, 'day'))
    settle()
    expect(onValueChange).not.toHaveBeenCalled()
    expect(segment(view.container, 'day').textContent).toBe('5')
    expect(hiddenInput(view.container).value).toBe('2026-03-05')
  })

  it('an open popover consumes Escape without touching the value', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-03-05', onValueChange })
    act(() =>
      (view.container.querySelector('[data-testid="date-picker-trigger"]') as HTMLElement).click(),
    )
    expect(document.querySelector('[data-testid="date-picker-content"]')).not.toBeNull()
    act(() => {
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
      )
    })
    expect(document.querySelector('[data-testid="date-picker-content"]')).toBeNull()
    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('2026-03-05')
  })

  it('forwards the escape dismiss reason from the content', () => {
    const onDismiss = vi.fn()
    render(
      <LocaleProvider locale="en-US">
        <DatePicker.Root today="2026-03-05" defaultValue="2026-03-05" defaultOpen>
          <DatePicker.Input />
          <DatePicker.Content onDismiss={onDismiss} />
        </DatePicker.Root>
      </LocaleProvider>,
    )
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(onDismiss).toHaveBeenCalledWith('escape')
  })
})

describe('DatePicker invalid input', () => {
  it('rejects February 30th and leaves the hidden input empty', () => {
    const onValueChange = vi.fn()
    const onInvalidChange = vi.fn()
    const view = renderPicker({ onValueChange, onInvalidChange })

    typeKeys(view.container, 'day', '30')
    typeKeys(view.container, 'month', '2')
    typeKeys(view.container, 'year', '2026')
    settle()

    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
    expect(onInvalidChange).toHaveBeenLastCalledWith(true)
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)

    const year = segment(view.container, 'year')
    act(() => year.focus())
    act(() => year.blur())

    // Blur must keep the typed text instead of letting the engine constrain it.
    expect(segment(view.container, 'day').textContent).toBe('30')
    expect(segment(view.container, 'month').textContent).toBe('2')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
  })

  it('rejects incomplete years until all four digits are entered', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ onValueChange })

    typeKeys(view.container, 'month', '03')
    typeKeys(view.container, 'day', '21')
    typeKeys(view.container, 'year', '202')
    settle()
    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)

    typeKeys(view.container, 'year', '6')
    settle()
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith('2026-03-21')
    expect(hiddenInput(view.container).value).toBe('2026-03-21')
  })

  it('does not call onValueChange for partial input', () => {
    const onValueChange = vi.fn()
    const onInvalidChange = vi.fn()
    const view = renderPicker({ onValueChange, onInvalidChange })
    typeKeys(view.container, 'month', '12')
    settle()
    expect(onValueChange).not.toHaveBeenCalled()
    expect(onInvalidChange).toHaveBeenLastCalledWith(true)
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)
    expect(hiddenInput(view.container).value).toBe('')
  })

  it('partial input marks invalid', () => {
    const onValueChange = vi.fn()
    const onInvalidChange = vi.fn()
    const view = renderPicker({
      defaultValue: '2026-03-05',
      onValueChange,
      onInvalidChange,
    })
    const day = segment(view.container, 'day')
    act(() => day.focus())
    pressKey(day, 'Backspace')
    settle()

    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)
    expect(onInvalidChange).toHaveBeenLastCalledWith(true)
  })

  it('pasted nonexistent date marks invalid and empties the hidden input', () => {
    const onValueChange = vi.fn()
    const onInvalidChange = vi.fn()
    const view = renderPicker({
      defaultValue: '2026-03-05',
      onValueChange,
      onInvalidChange,
    })
    const field = view.container.querySelector('.xui-date-picker-field') as HTMLElement

    paste(field, '2026-02-30')

    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)
    expect(onInvalidChange).toHaveBeenLastCalledWith(true)
    expect(segment(view.container, 'month').textContent).toBe('3')
    expect(segment(view.container, 'day').textContent).toBe('5')
    expect(segment(view.container, 'year').textContent).toBe('2026')
  })

  it('typed out-of-range date marks invalid without emitting', () => {
    const onValueChange = vi.fn()
    const onInvalidChange = vi.fn()
    const view = renderPicker({
      defaultValue: '2026-03-05',
      max: '2026-03-06',
      onValueChange,
      onInvalidChange,
    })
    typeKeys(view.container, 'year', '2027')
    settle()

    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)
    expect(onInvalidChange).toHaveBeenLastCalledWith(true)
  })

  it('typed isDateDisabled date marks invalid without emitting', () => {
    const onValueChange = vi.fn()
    const onInvalidChange = vi.fn()
    const view = renderPicker({
      defaultValue: '2026-03-05',
      isDateDisabled: (date) => date === '2027-03-05',
      onValueChange,
      onInvalidChange,
    })
    typeKeys(view.container, 'year', '2027')
    settle()

    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)
    expect(onInvalidChange).toHaveBeenLastCalledWith(true)
  })

  it('pasted out-of-range date marks invalid and empties the hidden input', () => {
    const onValueChange = vi.fn()
    const onInvalidChange = vi.fn()
    const view = renderPicker({
      defaultValue: '2026-03-05',
      max: '2026-03-06',
      onValueChange,
      onInvalidChange,
    })
    paste(view.container.querySelector('.xui-date-picker-field') as HTMLElement, '2026-03-10')

    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
    expect(onInvalidChange).toHaveBeenLastCalledWith(true)
  })

  it('pasted isDateDisabled date marks invalid and empties the hidden input', () => {
    const onValueChange = vi.fn()
    const onInvalidChange = vi.fn()
    const view = renderPicker({
      defaultValue: '2026-03-05',
      isDateDisabled: (date) => date === '2026-03-10',
      onValueChange,
      onInvalidChange,
    })
    paste(view.container.querySelector('.xui-date-picker-field') as HTMLElement, '2026-03-10')

    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
    expect(onInvalidChange).toHaveBeenLastCalledWith(true)
  })

  it('does not repeat onInvalidChange for the same invalid state', () => {
    const onInvalidChange = vi.fn()
    const tree = () => (
      <LocaleProvider locale="en-US">
        <DatePicker.Root
          today="2026-03-05"
          value="2026-03-01"
          min="2026-03-10"
          onInvalidChange={onInvalidChange}
        >
          <DatePicker.Input />
        </DatePicker.Root>
      </LocaleProvider>
    )
    const view = render(tree())
    view.rerender(tree())
    view.rerender(tree())

    expect(onInvalidChange.mock.calls.filter(([invalid]) => invalid === true)).toHaveLength(1)
  })

  it('rejects pasted month 13 and nonexistent dates without changing the value', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-03-05', onValueChange })
    const field = view.container.querySelector('.xui-date-picker-field') as HTMLElement

    paste(field, '2026-13-05')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)

    paste(field, '2026-02-30')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')

    paste(field, '2026-02-28')
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith('2026-02-28')
    expect(hiddenInput(view.container).value).toBe('2026-02-28')
  })

  it('rejects out-of-range and disabled dates and empties the hidden input', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({
      value: '2026-03-05',
      min: '2026-03-06',
      onValueChange,
    })
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)
    expect(hiddenInput(view.container).value).toBe('')
    expect(onValueChange).not.toHaveBeenCalled()
  })
})

describe('DatePicker locale-order typing', () => {
  const locales = ['en-US', 'ja-JP', 'de-DE'] as const
  const modes = ['uncontrolled', 'controlled'] as const
  const speeds = [0, 40] as const

  function startView(mode: 'uncontrolled' | 'controlled', locale: string, onChange?: (v: XuiDate | null) => void) {
    return mode === 'controlled'
      ? render(<ControlledTypingPicker locale={locale} onValueChange={onChange} />)
      : renderPicker({ locale, onValueChange: onChange })
  }

  for (const locale of locales) {
    for (const mode of modes) {
      for (const speed of speeds) {
        const label = `${locale} ${mode} ${speed === 0 ? 'continuous' : 'slow'}`

        it(`${label}: en-US month-order 03212026 reaches 2026-03-21 once`, () => {
          const onValueChange = vi.fn()
          const view = startView(mode, 'en-US', onValueChange)
          typeKeys(view.container, 'month', '03212026', speed)
          settle()
          expect(onValueChange).toHaveBeenCalledTimes(1)
          expect(onValueChange).toHaveBeenLastCalledWith('2026-03-21')
          expect(hiddenInput(view.container).value).toBe('2026-03-21')
          expect(segment(view.container, 'month').textContent).toBe('3')
          expect(segment(view.container, 'day').textContent).toBe('21')
          expect(segment(view.container, 'year').textContent).toBe('2026')
        })

        it(`${label}: en-US month-order 20260321 never commits 6032-02-02`, () => {
          const onValueChange = vi.fn()
          const view = startView(mode, 'en-US', onValueChange)
          typeKeys(view.container, 'month', '20260321', speed)
          settle()
          expect(onValueChange).not.toHaveBeenCalledWith('6032-02-02')
          expect(hiddenInput(view.container).value).toBe('')
          expect(onValueChange.mock.calls.every(([value]) => value === visibleDate(view.container))).toBe(true)
        })

        it(`${label}: ja-JP year-order 20260321 reaches 2026-03-21 once`, () => {
          const onValueChange = vi.fn()
          const view = startView(mode, 'ja-JP', onValueChange)
          typeKeys(view.container, 'year', '20260321', speed)
          settle()
          expect(onValueChange).toHaveBeenCalledTimes(1)
          expect(onValueChange).toHaveBeenLastCalledWith('2026-03-21')
          expect(hiddenInput(view.container).value).toBe('2026-03-21')
        })

        it(`${label}: de-DE day-order 21032026 reaches 2026-03-21 once`, () => {
          const onValueChange = vi.fn()
          const view = startView(mode, 'de-DE', onValueChange)
          typeKeys(view.container, 'day', '21032026', speed)
          settle()
          expect(onValueChange).toHaveBeenCalledTimes(1)
          expect(onValueChange).toHaveBeenLastCalledWith('2026-03-21')
          expect(hiddenInput(view.container).value).toBe('2026-03-21')
        })

        it(`${label}: en-US year-order 20260321 does not commit a wrong date`, () => {
          const onValueChange = vi.fn()
          const view = startView(mode, 'en-US', onValueChange)
          typeKeys(view.container, 'year', '20260321', speed)
          settle()
          expect(hiddenInput(view.container).value).toBe('')
          expect(onValueChange.mock.calls.every(([value]) => value === visibleDate(view.container))).toBe(true)
          expect(onValueChange).not.toHaveBeenCalledWith('2026-03-21')
        })

        it(`${label}: en-US day-order 21032026 does not commit a wrong date`, () => {
          const onValueChange = vi.fn()
          const view = startView(mode, 'en-US', onValueChange)
          typeKeys(view.container, 'day', '21032026', speed)
          settle()
          expect(onValueChange.mock.calls.every(([value]) => value === visibleDate(view.container))).toBe(true)
          expect(onValueChange).not.toHaveBeenCalledWith('2026-03-21')
        })
      }
    }
  }

  it('advances focus from month to day to year as segments fill', () => {
    const view = renderPicker()
    act(() => segment(view.container, 'month').focus())
    typeKeys(view.container, null, '03')
    expect(document.activeElement).toBe(segment(view.container, 'day'))
    typeKeys(view.container, null, '21')
    expect(document.activeElement).toBe(segment(view.container, 'year'))
  })

  it('typing each locale segment in order commits 2026-03-21', () => {
    for (const locale of ['en-US', 'ja-JP', 'de-DE'] as const) {
      const onValueChange = vi.fn()
      const view = renderPicker({ locale, onValueChange })
      const order =
        locale === 'en-US'
          ? [['month', '03'], ['day', '21'], ['year', '2026']] as const
          : locale === 'ja-JP'
            ? [['year', '2026'], ['month', '03'], ['day', '21']] as const
            : [['day', '21'], ['month', '03'], ['year', '2026']] as const
      for (const [type, keys] of order) typeKeys(view.container, type, keys)
      settle()
      expect(onValueChange).toHaveBeenCalledTimes(1)
      expect(onValueChange).toHaveBeenCalledWith('2026-03-21')
      expect(hiddenInput(view.container).value).toBe('2026-03-21')
      view.unmount()
    }
  })
})

describe('DatePicker commit triggers', () => {
  it('Enter commits a complete valid display once', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ onValueChange })
    typeKeys(view.container, 'month', '03212026')
    settle()
    pressEnter(segment(view.container, 'year'))
    settle()
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith('2026-03-21')
  })

  it('Enter on a partial display does not commit', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ onValueChange })
    typeKeys(view.container, 'month', '03')
    pressEnter(segment(view.container, 'month'))
    settle()
    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
  })

  it('blur commits a complete valid display', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ onValueChange })
    typeKeys(view.container, 'month', '03212026')
    const year = segment(view.container, 'year')
    act(() => year.focus())
    act(() => year.blur())
    settle()
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith('2026-03-21')
    expect(hiddenInput(view.container).value).toBe('2026-03-21')
  })

  it('paste of a complete ISO date commits once', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ onValueChange })
    paste(view.container.querySelector('.xui-date-picker-field') as HTMLElement, '2026-04-02')
    settle()
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith('2026-04-02')
    expect(segment(view.container, 'year').textContent).toBe('2026')
    expect(segment(view.container, 'month').textContent).toBe('4')
    expect(segment(view.container, 'day').textContent).toBe('2')
  })

  it('calendar selection commits and closes the popover', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-03-05', defaultOpen: true, onValueChange })
    const target = document.querySelector('[data-date="2026-03-10"]') as HTMLElement
    act(() => target.click())
    expect(onValueChange).toHaveBeenCalledWith('2026-03-10')
    expect(document.querySelector('[data-testid="date-picker-content"]')).toBeNull()
    expect(document.activeElement?.getAttribute('role')).toBe('spinbutton')
  })
})

describe('DatePicker native keyboard behavior', () => {
  it('ArrowUp changes a complete segment and commits the visible date', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-03-05', onValueChange })
    act(() => segment(view.container, 'day').focus())
    pressKey(segment(view.container, 'day'), 'ArrowUp')
    settle()
    expect(segment(view.container, 'day').textContent).toBe('6')
    expect(onValueChange).toHaveBeenCalledWith('2026-03-06')
  })

  it('ArrowUp on a partial segment does not commit', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ onValueChange })
    act(() => segment(view.container, 'month').focus())
    pressKey(segment(view.container, 'month'), 'ArrowUp')
    settle()
    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
  })

  it('Backspace is fully handled by the engine', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-03-21', onValueChange })
    act(() => segment(view.container, 'day').focus())
    pressKey(segment(view.container, 'day'), 'Backspace')
    settle()
    // Removing the last digit leaves the complete number 2, so the engine's
    // visible date 2026-03-02 is what commits.
    expect(segment(view.container, 'day').textContent).toBe('2')
    expect(onValueChange).toHaveBeenCalledWith('2026-03-02')
  })

  it('Backspace clearing a single-digit segment leaves partial invalid input', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-03-05', onValueChange })
    act(() => segment(view.container, 'day').focus())
    pressKey(segment(view.container, 'day'), 'Backspace')
    settle()
    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)
  })
})

describe('DatePicker controlled state', () => {
  it('typing does not reset while the parent value is unchanged', () => {
    const onValueChange = vi.fn()
    const view = render(<ControlledTypingPicker onValueChange={onValueChange} />)
    typeKeys(view.container, 'month', '03')
    typeKeys(view.container, 'day', '21')
    typeKeys(view.container, 'year', '2026')
    settle()
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith('2026-03-21')
    expect(segment(view.container, 'month').textContent).toBe('3')
    expect(segment(view.container, 'day').textContent).toBe('21')
    expect(segment(view.container, 'year').textContent).toBe('2026')
  })

  it('accepts external value updates without emitting onValueChange', () => {
    const onValueChange = vi.fn()
    const view = render(
      <LocaleProvider locale="en-US">
        <DatePicker.Root today="2026-03-05" value="2026-03-05" onValueChange={onValueChange}>
          <DatePicker.Input />
        </DatePicker.Root>
      </LocaleProvider>,
    )
    expect(hiddenInput(view.container).value).toBe('2026-03-05')

    view.rerender(
      <LocaleProvider locale="en-US">
        <DatePicker.Root today="2026-03-05" value="2026-04-02" onValueChange={onValueChange}>
          <DatePicker.Input />
        </DatePicker.Root>
      </LocaleProvider>,
    )

    expect(hiddenInput(view.container).value).toBe('2026-04-02')
    expect(segment(view.container, 'month').textContent).toBe('4')
    expect(segment(view.container, 'day').textContent).toBe('2')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('accepts external open updates', () => {
    const view = render(
      <LocaleProvider locale="en-US">
        <DatePicker.Root today="2026-03-05" defaultValue="2026-03-05" open={false}>
          <DatePicker.Input />
          <DatePicker.Content />
        </DatePicker.Root>
      </LocaleProvider>,
    )
    expect(document.querySelector('[data-testid="date-picker-content"]')).toBeNull()

    view.rerender(
      <LocaleProvider locale="en-US">
        <DatePicker.Root today="2026-03-05" defaultValue="2026-03-05" open>
          <DatePicker.Input />
          <DatePicker.Content />
        </DatePicker.Root>
      </LocaleProvider>,
    )
    expect(document.querySelector('[data-testid="date-picker-content"]')).not.toBeNull()

    view.rerender(
      <LocaleProvider locale="en-US">
        <DatePicker.Root today="2026-03-05" defaultValue="2026-03-05" open={false}>
          <DatePicker.Input />
          <DatePicker.Content />
        </DatePicker.Root>
      </LocaleProvider>,
    )
    expect(document.querySelector('[data-testid="date-picker-content"]')).toBeNull()
  })
})

describe('DatePicker never silently commits', () => {
  // Deterministic pseudo-random digits keep the property test reproducible.
  function lcg(seed: number) {
    let state = seed
    return () => {
      state = (state * 1664525 + 1013904223) % 4294967296
      return state / 4294967296
    }
  }

  for (const locale of ['en-US', 'ja-JP', 'de-DE'] as const) {
    for (const start of ['month', 'day', 'year'] as const) {
      for (const speed of [0, 40] as const) {
        it(`${locale} ${start} random digits at ${speed}ms emit only the visible date`, () => {
          for (let seed = 1; seed <= 3; seed += 1) {
            const random = lcg(seed * 97)
            const length = Math.floor(random() * 11)
            let digits = ''
            for (let index = 0; index < length; index += 1) {
              digits += String(Math.floor(random() * 10))
            }
            const emissions: Array<{ emitted: XuiDate | null; visible: XuiDate | null }> = []
            const view = renderPicker({
              locale,
              onValueChange: (next) => {
                emissions.push({ emitted: next, visible: visibleDate(view.container) })
              },
            })
            typeKeys(view.container, start, digits, speed)
            settle()
            for (const { emitted, visible } of emissions) {
              expect(emitted).not.toBeNull()
              expect(emitted).toBe(visible)
            }
            view.unmount()
          }
        })
      }
    }
  }
})

describe('DatePicker with Field', () => {
  it('composes label, description, error, required, and aria wiring', () => {
    const view = render(
      <LocaleProvider locale="en-US">
        <Field.Root invalid required>
          <Field.Label>Due date</Field.Label>
          <DatePicker.Root today="2026-03-05" defaultValue="2026-03-05">
            <DatePicker.Input />
            <DatePicker.Trigger />
            <DatePicker.Content />
          </DatePicker.Root>
          <Field.Description>Pick a settlement date.</Field.Description>
          <Field.Error>Choose a valid date.</Field.Error>
        </Field.Root>
      </LocaleProvider>,
    )
    const field = view.container.querySelector('.xui-date-picker-field') as HTMLElement
    const label = view.container.querySelector('label') as HTMLLabelElement
    const description = view.container.querySelector('.xui-field-description') as HTMLElement
    const error = view.container.querySelector('.xui-field-error') as HTMLElement

    expect(label.htmlFor).toBe(field.id)
    expect(field.getAttribute('aria-invalid')).toBe('true')
    const describedBy = field.getAttribute('aria-describedby')?.split(' ') ?? []
    expect(describedBy).toContain(description.id)
    expect(describedBy).toContain(error.id)
    expect(segment(view.container, 'month').getAttribute('aria-invalid')).toBe('true')
    expect(segment(view.container, 'month').getAttribute('aria-required')).toBe('true')
  })

  it('takes invalid from Field and omits an absent error id', () => {
    const view = render(
      <LocaleProvider locale="en-US">
        <Field.Root invalid>
          <Field.Label>Due date</Field.Label>
          <DatePicker.Root today="2026-03-05" defaultValue="2026-03-05">
            <DatePicker.Input />
          </DatePicker.Root>
          <Field.Description>Pick a settlement date.</Field.Description>
        </Field.Root>
      </LocaleProvider>,
    )
    const field = view.container.querySelector('.xui-date-picker-field') as HTMLElement
    const description = view.container.querySelector('.xui-field-description') as HTMLElement

    expect(field.getAttribute('aria-invalid')).toBe('true')
    const describedBy = field.getAttribute('aria-describedby') ?? ''
    expect(describedBy).toContain(description.id)
    expect(describedBy).not.toContain('-error')
  })

  it('propagates disabled from Field to the trigger and segments', () => {
    const onValueChange = vi.fn()
    const view = render(
      <LocaleProvider locale="en-US">
        <Field.Root disabled>
          <Field.Label>Due date</Field.Label>
          <DatePicker.Root today="2026-03-05" defaultValue="2026-03-05" onValueChange={onValueChange}>
            <DatePicker.Input />
            <DatePicker.Trigger />
          </DatePicker.Root>
        </Field.Root>
      </LocaleProvider>,
    )
    const trigger = view.container.querySelector(
      '[data-testid="date-picker-trigger"]',
    ) as HTMLButtonElement
    typeKeys(view.container, 'day', '1')
    expect(trigger.disabled).toBe(true)
    expect(segment(view.container, 'day').getAttribute('aria-disabled')).toBe('true')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('2026-03-05')
  })

  it('falls back to an aria-label without Field', () => {
    const view = renderPicker({ defaultValue: '2026-03-05' })
    expect(segment(view.container, 'month').getAttribute('aria-label')).toBe('month, Date')
  })
})

it('renders an initially open content', () => {
  render(
    <LocaleProvider locale="en-US">
      <DatePicker.Root today="2026-03-05" defaultValue="2026-03-05" defaultOpen>
        <DatePicker.Input />
        <DatePicker.Content />
      </DatePicker.Root>
    </LocaleProvider>,
  )
  expect(document.querySelector('[data-testid="date-picker-content"]')).not.toBeNull()
})
