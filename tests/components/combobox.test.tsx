// @vitest-environment jsdom
import { act, createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Combobox } from '../../packages/react/src/combobox/index.ts'
import { render } from './test-helpers.tsx'

afterEach(() => {
  document.body.replaceChildren()
})

describe('Combobox', () => {
  it('exposes exactly the four documented shallow parts', () => {
    expect(Object.keys(Combobox).sort()).toEqual(['Content', 'Input', 'Item', 'Root'])
  })

  it('renders a combobox input with separate selected, input, and open props', () => {
    const view = render(
      createElement(
        Combobox.Root,
        {
          value: 'aapl',
          onValueChange: () => undefined,
          inputValue: '',
          onInputValueChange: () => undefined,
          open: false,
          onOpenChange: () => undefined,
        },
        createElement(Combobox.Input, { 'aria-label': 'Symbol', 'data-testid': 'combobox-input' }),
        createElement(
          Combobox.Content,
          null,
          createElement(Combobox.Item, { value: 'aapl' }, 'Apple'),
        ),
      ),
    )
    const input = view.container.querySelector('.xui-combobox-input')!
    expect(input.tagName).toBe('INPUT')
    expect(input.getAttribute('role')).toBe('combobox')
    expect(input.getAttribute('aria-expanded')).toBe('false')
    view.unmount()
  })

  it('keeps the input value separate from the selected value', () => {
    const onInputValueChange = vi.fn()
    const onValueChange = vi.fn()
    const view = render(
      createElement(
        Combobox.Root,
        { defaultValue: '', defaultInputValue: '', onValueChange, onInputValueChange },
        createElement(Combobox.Input, { 'aria-label': 'Symbol' }),
      ),
    )
    const input = view.container.querySelector('input')!
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    setValue.call(input, 'AA')
    act(() => {
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })

    expect(onInputValueChange).toHaveBeenLastCalledWith('AA')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(input.value).toBe('AA')
    view.unmount()
  })

  it('submits the selected value through a hidden input, never the query', () => {
    const view = render(
      createElement(
        'form',
        null,
        createElement(
          Combobox.Root,
          { name: 'instrument', defaultValue: 'aapl', defaultInputValue: '' },
          createElement(Combobox.Input, { 'aria-label': 'Symbol' }),
        ),
      ),
    )
    const form = view.container.querySelector('form')!
    const input = view.container.querySelector('input[role="combobox"]')!
    const hidden = view.container.querySelector(
      'input[type="hidden"][name="instrument"]',
    ) as HTMLInputElement
    expect(hidden.value).toBe('aapl')
    expect(new FormData(form).get('instrument')).toBe('aapl')

    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    setValue.call(input, 'ms')
    act(() => {
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(hidden.value).toBe('aapl')
    expect(new FormData(form).get('instrument')).toBe('aapl')
    view.unmount()
  })
})
