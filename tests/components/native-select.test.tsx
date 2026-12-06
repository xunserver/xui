// @vitest-environment jsdom
import { act, createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Field } from '../../packages/react/src/field/index.ts'
import { NativeSelect } from '../../packages/react/src/native-select/native-select.tsx'
import { render } from './test-helpers.tsx'

afterEach(() => {
  document.body.replaceChildren()
})

describe('NativeSelect', () => {
  it('renders a native single select with options and native props', () => {
    const view = render(
      createElement(
        NativeSelect,
        { 'aria-label': 'Side', name: 'side', defaultValue: 'buy' },
        createElement('option', { value: 'buy' }, 'Buy'),
        createElement('option', { value: 'sell' }, 'Sell'),
      ),
    )
    const select = view.container.querySelector('select')!
    expect(select.className).toBe('xui-native-select')
    expect(select.name).toBe('side')
    expect(select.value).toBe('buy')
    expect(select.multiple).toBe(false)
    expect(select.querySelectorAll('option')).toHaveLength(2)
    expect(view.container.querySelector('[role="listbox"]')).toBeNull()
    view.unmount()
  })

  it('keeps the native change event', () => {
    const onChange = vi.fn()
    const view = render(
      createElement(
        NativeSelect,
        { 'aria-label': 'Side', onChange },
        createElement('option', { value: 'buy' }, 'Buy'),
        createElement('option', { value: 'sell' }, 'Sell'),
      ),
    )
    const select = view.container.querySelector('select')!
    act(() => {
      select.value = 'sell'
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(select.value).toBe('sell')
    view.unmount()
  })

  it('composes with Field validation state', () => {
    const view = render(
      createElement(
        Field.Root,
        { invalid: true, required: true },
        createElement(Field.Label, null, 'Side'),
        createElement(NativeSelect, null, createElement('option', { value: 'buy' }, 'Buy')),
      ),
    )
    const select = view.container.querySelector('select')!
    expect(select.id).toBe(view.container.querySelector('.xui-field-label')!.getAttribute('for'))
    expect(select.required).toBe(true)
    expect(select.getAttribute('aria-invalid')).toBe('true')
    expect(select.hasAttribute('data-invalid')).toBe(true)
    view.unmount()
  })
})
