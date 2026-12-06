// @vitest-environment jsdom
import { act, createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Field } from '../../packages/react/src/field/field.tsx'
import { NumberField } from '../../packages/react/src/number-field/number-field.tsx'
import { render } from './test-helpers.tsx'

afterEach(() => {
  document.body.replaceChildren()
})

describe('NumberField', () => {
  it('renders a native numeric input with numeric constraints', () => {
    const view = render(
      createElement(NumberField, {
        'aria-label': 'Quantity',
        name: 'quantity',
        min: 0,
        max: 100,
        step: 5,
        defaultValue: '10',
      }),
    )
    const input = view.container.querySelector('input')!
    expect(input.type).toBe('number')
    expect(input.className).toBe('xui-number-field')
    expect(input.name).toBe('quantity')
    expect(input.min).toBe('0')
    expect(input.max).toBe('100')
    expect(input.step).toBe('5')
    expect(input.value).toBe('10')
    view.unmount()
  })

  it('keeps native change events and does not parse the value', () => {
    const onChange = vi.fn()
    const view = render(createElement(NumberField, { 'aria-label': 'Quantity', onChange }))
    const input = view.container.querySelector('input')!
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    setValue.call(input, '7')
    act(() => {
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(input.value).toBe('7')
    view.unmount()
  })

  it('composes with Field validation state', () => {
    const view = render(
      createElement(
        Field.Root,
        { invalid: true, disabled: true },
        createElement(Field.Label, null, 'Quantity'),
        createElement(NumberField, { 'aria-label': 'Quantity' }),
      ),
    )
    const input = view.container.querySelector('input')!
    expect(input.type).toBe('number')
    expect(input.disabled).toBe(true)
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.hasAttribute('data-invalid')).toBe(true)
    expect(input.id).toBe(view.container.querySelector('.xui-field-label')!.getAttribute('for'))
    view.unmount()
  })
})
