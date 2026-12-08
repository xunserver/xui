// @vitest-environment jsdom
import { act, useState, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DatePicker } from '../../packages/react/src/date-picker/index.ts'
import { Field } from '../../packages/react/src/field/index.ts'
import { LocaleProvider } from '../../packages/react/src/locale/index.ts'
import type { XuiDate } from '../../packages/react/src/shared/date-types.ts'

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
}

function picker(props: PickerProps = {}) {
  return (
    <LocaleProvider locale="en">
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
  const element = [...container.querySelectorAll<HTMLElement>('[role="spinbutton"]')].find(
    (candidate) => candidate.getAttribute('aria-label')?.startsWith(type),
  )
  if (element === undefined) throw new Error(`missing ${type} segment`)
  return element
}

function typeInto(element: Element, keys: string[]): void {
  for (const key of keys) {
    act(() => {
      element.dispatchEvent(
        new InputEvent('beforeinput', {
          inputType: 'insertText',
          data: key,
          bubbles: true,
          cancelable: true,
        }),
      )
    })
  }
}

function backspace(element: Element): void {
  act(() => {
    element.dispatchEvent(
      new InputEvent('beforeinput', {
        inputType: 'deleteContentBackward',
        bubbles: true,
        cancelable: true,
      }),
    )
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

function pressEscape(element: Element): void {
  act(() => {
    element.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    )
  })
}

type SegmentType = 'month' | 'day' | 'year'

/**
 * Simulates real keyboard entry: focus a segment, then let the field move focus
 * itself as each segment fills up. The event target is the active element, the
 * same element a browser keyboard event would reach.
 */
function typeDate(container: Element, steps: ReadonlyArray<readonly [SegmentType, string]>): void {
  for (const [type, keys] of steps) {
    act(() => segment(container, type).focus())
    for (const key of keys) {
      act(() => {
        const active = document.activeElement
        if (!(active instanceof HTMLElement)) throw new Error('no active element')
        active.dispatchEvent(
          new InputEvent('beforeinput', {
            inputType: 'insertText',
            data: key,
            bubbles: true,
            cancelable: true,
          }),
        )
      })
    }
  }
  act(() => {
    const active = document.activeElement
    if (active instanceof HTMLElement) {
      active.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
      )
    }
  })
}

function typeActive(keys: string): void {
  for (const key of keys) {
    act(() => {
      const active = document.activeElement
      if (!(active instanceof HTMLElement)) throw new Error('no active element')
      active.dispatchEvent(
        new InputEvent('beforeinput', {
          inputType: 'insertText',
          data: key,
          bubbles: true,
          cancelable: true,
        }),
      )
    })
  }
}

function ControlledTypingPicker({ onValueChange }: { onValueChange?: (value: XuiDate | null) => void }) {
  const [value, setValue] = useState<XuiDate | null>(null)
  return (
    <LocaleProvider locale="en">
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
  onValueChange,
  onInvalidChange,
}: {
  initial: XuiDate
  onValueChange?: (value: XuiDate | null) => void
  onInvalidChange?: (invalid: boolean) => void
}) {
  const [value, setValue] = useState<XuiDate | null>(initial)
  return (
    <LocaleProvider locale="en">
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

function pressEnter(element: Element): void {
  act(() => {
    element.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    )
  })
}

function typeSegments(container: Element, keys: string): void {
  act(() => segment(container, 'month').focus())
  typeActive(keys)
}

afterEach(() => document.body.replaceChildren())

describe('DatePicker', () => {
  it('renders segmented date fields and the hidden form input', () => {
    const view = renderPicker({ defaultValue: '2026-03-05' })
    const field = view.container.querySelector('[data-testid="date-picker-input"]')
    expect(field).not.toBeNull()
    expect(view.container.querySelectorAll('.xui-date-picker-segment').length).toBeGreaterThan(2)
    expect(hiddenInput(view.container).value).toBe('2026-03-05')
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
    const hidden = hiddenInput(view.container)
    expect(hidden.getAttribute('name')).toBe('due')
    expect(hidden.getAttribute('form')).toBe('f')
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
    expect(hiddenInput(view.container).value).toBe('')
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

describe('DatePicker disabled and read-only', () => {
  it('readOnly pasting does not change the value', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-03-05', readOnly: true, onValueChange })
    const field = view.container.querySelector('.xui-date-picker-field') as HTMLElement
    const trigger = view.container.querySelector('[data-testid="date-picker-trigger"]') as HTMLButtonElement
    paste(field, '2026-04-01')
    act(() => trigger.click())
    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('2026-03-05')
    expect(segment(view.container, 'day').textContent).toBe('5')
    expect(trigger.disabled).toBe(true)
    view.unmount()
  })

  it('readOnly ignores typing and backspace', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-03-05', readOnly: true, onValueChange })
    typeInto(segment(view.container, 'day'), ['1', '2'])
    backspace(segment(view.container, 'day'))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('2026-03-05')
    expect(segment(view.container, 'day').textContent).toBe('5')
    expect(segment(view.container, 'day').getAttribute('contenteditable')).toBe('false')
    expect(segment(view.container, 'day').getAttribute('aria-readonly')).toBe('true')
    view.unmount()
  })

  it('disabled ignores typing, paste, backspace, and calendar trigger', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-03-05', disabled: true, onValueChange })
    const field = view.container.querySelector('.xui-date-picker-field') as HTMLElement
    const trigger = view.container.querySelector('[data-testid="date-picker-trigger"]') as HTMLButtonElement

    typeInto(segment(view.container, 'day'), ['1'])
    backspace(segment(view.container, 'day'))
    paste(field, '2026-04-01')
    act(() => trigger.click())

    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('2026-03-05')
    expect(segment(view.container, 'day').textContent).toBe('5')
    expect(segment(view.container, 'day').getAttribute('contenteditable')).toBe('false')
    expect(segment(view.container, 'day').hasAttribute('tabindex')).toBe(false)
    expect(segment(view.container, 'day').getAttribute('aria-disabled')).toBe('true')
    expect(trigger.disabled).toBe(true)
    expect(document.querySelector('[data-testid="date-picker-content"]')).toBeNull()
    view.unmount()
  })
})

describe('DatePicker Escape', () => {
  it('Escape restores the displayed value without calling onValueChange', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-02-05', onValueChange })
    typeInto(segment(view.container, 'day'), ['3', '0'])
    expect(segment(view.container, 'day').textContent).toBe('30')
    expect(hiddenInput(view.container).value).toBe('')

    pressEscape(segment(view.container, 'day'))

    expect(onValueChange).not.toHaveBeenCalled()
    expect(segment(view.container, 'day').textContent).toBe('5')
    expect(hiddenInput(view.container).value).toBe('2026-02-05')
    view.unmount()
  })

  it('Escape closes only the popover when it is open', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-03-05', defaultOpen: true, onValueChange })
    expect(document.querySelector('[data-testid="date-picker-content"]')).not.toBeNull()
    typeInto(segment(view.container, 'day'), ['1', '0'])
    const callsBeforeEscape = onValueChange.mock.calls.length
    const day = segment(view.container, 'day')
    act(() => day.focus())
    expect(document.activeElement).toBe(day)

    pressEscape(day)

    expect(document.querySelector('[data-testid="date-picker-content"]')).toBeNull()
    expect(onValueChange.mock.calls.length).toBe(callsBeforeEscape)
    expect(segment(view.container, 'day').textContent).toBe('10')
    expect(hiddenInput(view.container).value).toBe('2026-03-10')
    expect(document.activeElement?.getAttribute('role')).toBe('spinbutton')
    expect(document.activeElement?.closest('.xui-date-picker-field')).not.toBeNull()
    view.unmount()
  })

  it('forwards the escape dismiss reason from the content', () => {
    const onDismiss = vi.fn()
    const view = render(
      <LocaleProvider locale="en">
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
    view.unmount()
  })
})

describe('DatePicker invalid input', () => {
  it('rejects February 30th and leaves the hidden input empty', () => {
    const onValueChange = vi.fn()
    const onInvalidChange = vi.fn()
    const view = renderPicker({ onValueChange, onInvalidChange })

    typeInto(segment(view.container, 'day'), ['3', '0'])
    typeInto(segment(view.container, 'month'), ['2'])
    typeInto(segment(view.container, 'year'), ['2', '0', '2', '6'])

    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
    expect(onInvalidChange).toHaveBeenLastCalledWith(true)
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)

    act(() => segment(view.container, 'year').blur())

    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
    view.unmount()
  })

  it('rejects incomplete years until all four digits are entered', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-03-05', onValueChange })
    const year = segment(view.container, 'year')

    typeInto(year, ['2', '0', '2'])
    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)

    typeInto(year, ['6'])
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith('2026-03-05')
    expect(hiddenInput(view.container).value).toBe('2026-03-05')
    view.unmount()
  })

  it('does not call onValueChange for partial input', () => {
    const onValueChange = vi.fn()
    const onInvalidChange = vi.fn()
    const view = renderPicker({ onValueChange, onInvalidChange })
    typeInto(segment(view.container, 'month'), ['1', '2'])
    expect(onValueChange).not.toHaveBeenCalled()
    expect(onInvalidChange).toHaveBeenLastCalledWith(true)
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)
    expect(hiddenInput(view.container).value).toBe('')
    view.unmount()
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
    backspace(day)

    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)
    expect(onInvalidChange).toHaveBeenLastCalledWith(true)
    view.unmount()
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
    view.unmount()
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
    typeInto(segment(view.container, 'year'), ['2', '0', '2', '7'])

    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)
    expect(onInvalidChange).toHaveBeenLastCalledWith(true)
    view.unmount()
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
    typeInto(segment(view.container, 'year'), ['2', '0', '2', '7'])

    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)
    expect(onInvalidChange).toHaveBeenLastCalledWith(true)
    view.unmount()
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
    const field = view.container.querySelector('.xui-date-picker-field') as HTMLElement

    paste(field, '2026-03-10')

    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)
    expect(onInvalidChange).toHaveBeenLastCalledWith(true)
    view.unmount()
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
    const field = view.container.querySelector('.xui-date-picker-field') as HTMLElement

    paste(field, '2026-03-10')

    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)
    expect(onInvalidChange).toHaveBeenLastCalledWith(true)
    view.unmount()
  })

  it('does not repeat onInvalidChange for the same invalid state', () => {
    const onInvalidChange = vi.fn()
    const tree = () => (
      <LocaleProvider locale="en">
        <DatePicker.Root
          today="2026-03-05"
          value="2026-03-01"
          min="2026-03-10"
          onInvalidChange={(invalid) => onInvalidChange(invalid)}
        >
          <DatePicker.Input />
        </DatePicker.Root>
      </LocaleProvider>
    )
    const view = render(tree())
    view.rerender(tree())
    view.rerender(tree())

    expect(onInvalidChange.mock.calls.filter(([invalid]) => invalid === true)).toHaveLength(1)
    view.unmount()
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
    view.unmount()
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
    view.unmount()
  })
})

describe('DatePicker real typing sequences', () => {
  const orders = [
    ['month first', [['month', '03'], ['day', '21'], ['year', '2026']]],
    ['day first', [['day', '21'], ['month', '03'], ['year', '2026']]],
    ['year first', [['year', '2026'], ['month', '03'], ['day', '21']]],
    ['continuous from month', [['month', '03212026']]],
  ] as const satisfies ReadonlyArray<readonly [string, ReadonlyArray<readonly [SegmentType, string]>]>

  for (const mode of ['uncontrolled', 'controlled'] as const) {
    for (const [segmentType, label] of [
      ['day', 'day segment'],
      ['year', 'year segment'],
    ] as const) {
      it(`${mode} continuous typing from the ${label} reaches 2026-03-21`, () => {
        const onValueChange = vi.fn()
        const view =
          mode === 'controlled'
            ? render(<ControlledTypingPicker onValueChange={onValueChange} />)
            : renderPicker({ onValueChange })

        typeDate(view.container, [[segmentType, '03212026']])

        expect(hiddenInput(view.container).value).toBe('2026-03-21')
        expect(onValueChange).toHaveBeenLastCalledWith('2026-03-21')
        expect(segment(view.container, 'month').textContent).toBe('3')
        expect(segment(view.container, 'day').textContent).toBe('21')
        expect(segment(view.container, 'year').textContent).toBe('2026')
        view.unmount()
      })
    }
  }

  it('advances focus from month to day to year as segments fill', () => {
    const view = renderPicker()
    const month = segment(view.container, 'month')
    act(() => month.focus())

    typeActive('03')
    expect(document.activeElement).toBe(segment(view.container, 'day'))

    typeActive('21')
    expect(document.activeElement).toBe(segment(view.container, 'year'))

    view.unmount()
  })

  for (const mode of ['uncontrolled', 'controlled'] as const) {
    it(`${mode} continuous typing from the year segment with YYYYMMDD reaches 2026-03-21`, () => {
      const onValueChange = vi.fn()
      const view =
        mode === 'controlled'
          ? render(<ControlledTypingPicker onValueChange={onValueChange} />)
          : renderPicker({ onValueChange })

      typeDate(view.container, [['year', '20260321']])

      expect(hiddenInput(view.container).value).toBe('2026-03-21')
      expect(onValueChange).toHaveBeenLastCalledWith('2026-03-21')
      expect(segment(view.container, 'month').textContent).toBe('3')
      expect(segment(view.container, 'day').textContent).toBe('21')
      expect(segment(view.container, 'year').textContent).toBe('2026')
      view.unmount()
    })
  }

  for (const mode of ['uncontrolled', 'controlled'] as const) {
    for (const start of ['month', 'year'] as const) {
      it(`${mode} rejects the ambiguous 01020304 stream from the ${start} segment`, () => {
        const onValueChange = vi.fn()
        const view =
          mode === 'controlled'
            ? render(<ControlledTypingPicker onValueChange={onValueChange} />)
            : renderPicker({ onValueChange })

        // MMDDYYYY would be 0304-01-02 (year 304) and YYYYMMDD 0102-03-04
        // (year 102); both candidate years are implausible for an ambiguous
        // stream, so neither reading is adopted.
        typeDate(view.container, [[start, '01020304']])

        expect(onValueChange).not.toHaveBeenCalled()
        expect(hiddenInput(view.container).value, mode).toBe('')
        expect(
          view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid'),
          mode,
        ).toBe(true)
        view.unmount()
      })
    }
  }

  it('accepts a low stream year only when min/max explicitly allow it', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ max: '0400-12-31', onValueChange })

    typeDate(view.container, [['month', '01020304']])

    expect(onValueChange).toHaveBeenLastCalledWith('0304-01-02')
    expect(hiddenInput(view.container).value).toBe('0304-01-02')
    view.unmount()
  })

  it('continuous input invalid in both orders marks invalid', () => {
    const onValueChange = vi.fn()
    const onInvalidChange = vi.fn()
    const view = renderPicker({ onValueChange, onInvalidChange })

    // Year-first keeps the whole stream in the year segment, so no intermediate
    // valid date is committed before the eight digits resolve.
    typeDate(view.container, [['year', '20261340']])

    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('')
    expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(true)
    expect(onInvalidChange).toHaveBeenLastCalledWith(true)
    view.unmount()
  })

  for (const mode of ['uncontrolled', 'controlled'] as const) {
    for (const [name, steps] of orders) {
      it(`${mode} typing ${name} reaches 2026-03-21`, () => {
        const onValueChange = vi.fn()
        const view =
          mode === 'controlled'
            ? render(<ControlledTypingPicker onValueChange={onValueChange} />)
            : renderPicker({ onValueChange })

        typeDate(view.container, steps)

        expect(hiddenInput(view.container).value).toBe('2026-03-21')
        expect(onValueChange).toHaveBeenLastCalledWith('2026-03-21')
        expect(segment(view.container, 'month').textContent).toBe('3')
        expect(segment(view.container, 'day').textContent).toBe('21')
        expect(segment(view.container, 'year').textContent).toBe('2026')
        view.unmount()
      })
    }
  }
})

describe('DatePicker unit-digit typing and backspace', () => {
  it('uncontrolled unit-digit month and day entry commits once', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ onValueChange })

    typeSegments(view.container, '3')
    typeActive('21')
    typeActive('2026')

    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith('2026-03-21')
    expect(hiddenInput(view.container).value).toBe('2026-03-21')
    expect(segment(view.container, 'month').textContent).toBe('3')
    expect(segment(view.container, 'day').textContent).toBe('21')
    expect(segment(view.container, 'year').textContent).toBe('2026')
    view.unmount()
  })

  it('controlled unit-digit month and day entry commits once', () => {
    const onValueChange = vi.fn()
    const view = render(<ControlledTypingPicker onValueChange={onValueChange} />)

    typeSegments(view.container, '3')
    typeActive('21')
    typeActive('2026')

    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenLastCalledWith('2026-03-21')
    expect(hiddenInput(view.container).value).toBe('2026-03-21')
    view.unmount()
  })

  it('Enter keeps a single emission after a complete unit-digit entry', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ onValueChange })

    typeSegments(view.container, '3')
    typeActive('21')
    typeActive('2026')
    const active = document.activeElement
    if (!(active instanceof HTMLElement)) throw new Error('no active element')
    pressEnter(active)

    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith('2026-03-21')
    expect(hiddenInput(view.container).value).toBe('2026-03-21')
    view.unmount()
  })

  it('uncontrolled re-entry over an existing value commits once with the new date', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({ defaultValue: '2026-03-05', onValueChange })

    typeSegments(view.container, '3')
    typeActive('21')
    typeActive('2026')

    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith('2026-03-21')
    expect(hiddenInput(view.container).value).toBe('2026-03-21')
    view.unmount()
  })

  it('controlled re-entry over an existing value commits once with the new date', () => {
    const onValueChange = vi.fn()
    const view = render(
      <ControlledValuePicker initial="2026-03-05" onValueChange={onValueChange} />,
    )

    typeSegments(view.container, '3')
    typeActive('21')
    typeActive('2026')

    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenLastCalledWith('2026-03-21')
    expect(hiddenInput(view.container).value).toBe('2026-03-21')
    view.unmount()
  })

  for (const mode of ['uncontrolled', 'controlled'] as const) {
    it(`${mode} backspace after a commit keeps the value and reports invalid once`, () => {
      const onValueChange = vi.fn()
      const onInvalidChange = vi.fn()
      const view =
        mode === 'controlled'
          ? render(
              <ControlledValuePicker
                initial="2026-03-21"
                onValueChange={onValueChange}
                onInvalidChange={onInvalidChange}
              />,
            )
          : renderPicker({ defaultValue: '2026-03-21', onValueChange, onInvalidChange })
      const day = segment(view.container, 'day')
      act(() => day.focus())

      backspace(day)

      expect(onValueChange).not.toHaveBeenCalled()
      expect(segment(view.container, 'day').textContent).toBe('2')
      expect(hiddenInput(view.container).value).toBe('')
      expect(view.container.querySelector('.xui-date-picker')?.hasAttribute('data-invalid')).toBe(
        true,
      )
      expect(onInvalidChange.mock.calls.filter(([invalid]) => invalid === true)).toHaveLength(1)

      pressEscape(day)
      expect(segment(view.container, 'day').textContent).toBe('21')
      expect(hiddenInput(view.container).value).toBe('2026-03-21')
      expect(onValueChange).not.toHaveBeenCalled()
      view.unmount()
    })
  }
})

describe('DatePicker controlled state', () => {
  it('accepts external value updates without emitting onValueChange', () => {
    const onValueChange = vi.fn()
    const view = render(
      <LocaleProvider locale="en">
        <DatePicker.Root today="2026-03-05" value="2026-03-05" onValueChange={onValueChange}>
          <DatePicker.Input />
        </DatePicker.Root>
      </LocaleProvider>,
    )
    expect(hiddenInput(view.container).value).toBe('2026-03-05')

    view.rerender(
      <LocaleProvider locale="en">
        <DatePicker.Root today="2026-03-05" value="2026-04-02" onValueChange={onValueChange}>
          <DatePicker.Input />
        </DatePicker.Root>
      </LocaleProvider>,
    )

    expect(hiddenInput(view.container).value).toBe('2026-04-02')
    expect(onValueChange).not.toHaveBeenCalled()
    view.unmount()
  })

  it('accepts external open updates', () => {
    const view = render(
      <LocaleProvider locale="en">
        <DatePicker.Root today="2026-03-05" defaultValue="2026-03-05" open={false}>
          <DatePicker.Input />
          <DatePicker.Content />
        </DatePicker.Root>
      </LocaleProvider>,
    )
    expect(document.querySelector('[data-testid="date-picker-content"]')).toBeNull()

    view.rerender(
      <LocaleProvider locale="en">
        <DatePicker.Root today="2026-03-05" defaultValue="2026-03-05" open>
          <DatePicker.Input />
          <DatePicker.Content />
        </DatePicker.Root>
      </LocaleProvider>,
    )
    expect(document.querySelector('[data-testid="date-picker-content"]')).not.toBeNull()

    view.rerender(
      <LocaleProvider locale="en">
        <DatePicker.Root today="2026-03-05" defaultValue="2026-03-05" open={false}>
          <DatePicker.Input />
          <DatePicker.Content />
        </DatePicker.Root>
      </LocaleProvider>,
    )
    expect(document.querySelector('[data-testid="date-picker-content"]')).toBeNull()
    view.unmount()
  })
})

describe('DatePicker calendar constraints', () => {
  it('rejects selecting dates outside min/max or disabled by isDateDisabled', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({
      defaultValue: '2026-03-05',
      defaultOpen: true,
      min: '2026-03-05',
      max: '2026-03-08',
      isDateDisabled: (date) => date === '2026-03-07',
      onValueChange,
    })

    for (const date of ['2026-03-04', '2026-03-07', '2026-03-09']) {
      const target = document.querySelector(`[data-date="${date}"]`) as HTMLElement
      expect(target.getAttribute('aria-disabled')).toBe('true')
      act(() => target.click())
    }

    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('2026-03-05')
    view.unmount()
  })

  it('selects a day with a controlled value', () => {
    const onValueChange = vi.fn()
    const view = render(
      <LocaleProvider locale="en">
        <DatePicker.Root
          today="2026-03-05"
          value="2026-03-05"
          defaultOpen
          onValueChange={onValueChange}
        >
          <DatePicker.Input />
          <DatePicker.Content />
        </DatePicker.Root>
      </LocaleProvider>,
    )
    const target = document.querySelector('[data-date="2026-03-10"]') as HTMLElement

    act(() => target.click())

    expect(onValueChange).toHaveBeenCalledWith('2026-03-10')
    view.unmount()
  })

  it('returns focus to the input after selecting a date', () => {
    const onValueChange = vi.fn()
    const view = renderPicker({
      defaultValue: '2026-03-05',
      defaultOpen: true,
      max: '2026-03-20',
      onValueChange,
    })
    const target = document.querySelector('[data-date="2026-03-10"]') as HTMLElement

    act(() => target.click())

    expect(onValueChange).toHaveBeenCalledWith('2026-03-10')
    expect(document.querySelector('[data-testid="date-picker-content"]')).toBeNull()
    expect(document.activeElement?.getAttribute('role')).toBe('spinbutton')
    expect(document.activeElement?.closest('.xui-date-picker-field')).not.toBeNull()
    view.unmount()
  })
})

describe('DatePicker with Field', () => {
  it('composes label, description, error, required, and aria wiring', () => {
    const view = render(
      <LocaleProvider locale="en">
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
    view.unmount()
  })

  it('takes invalid from Field and omits an absent error id', () => {
    const view = render(
      <LocaleProvider locale="en">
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
    view.unmount()
  })

  it('propagates disabled from Field to the trigger and segments', () => {
    const onValueChange = vi.fn()
    const view = render(
      <LocaleProvider locale="en">
        <Field.Root disabled>
          <Field.Label>Due date</Field.Label>
          <DatePicker.Root today="2026-03-05" defaultValue="2026-03-05" onValueChange={onValueChange}>
            <DatePicker.Input />
            <DatePicker.Trigger />
          </DatePicker.Root>
        </Field.Root>
      </LocaleProvider>,
    )
    const trigger = view.container.querySelector('[data-testid="date-picker-trigger"]') as HTMLButtonElement
    typeInto(segment(view.container, 'day'), ['1'])
    expect(trigger.disabled).toBe(true)
    expect(segment(view.container, 'day').getAttribute('aria-disabled')).toBe('true')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(hiddenInput(view.container).value).toBe('2026-03-05')
    view.unmount()
  })

  it('falls back to an aria-label without Field', () => {
    const view = renderPicker({ defaultValue: '2026-03-05' })
    expect(segment(view.container, 'month').getAttribute('aria-label')).toBe('month, Date')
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
  expect(document.querySelector('[data-testid="date-picker-content"]')).not.toBeNull()
  view.unmount()
})
