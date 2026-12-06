// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { Input } from '../../packages/react/src/input/input.tsx'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

afterEach(() => {
  document.body.replaceChildren()
})

describe('Input', () => {
  it('renders a native input with the documented class and native props', () => {
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)
    act(() =>
      root.render(
        createElement(Input, {
          name: 'symbol',
          form: 'trade-form',
          min: '1',
          max: '10',
          step: '1',
          pattern: '[A-Z]+',
          inputMode: 'text',
          autoComplete: 'off',
          required: true,
          className: 'extra',
          'data-testid': 'input',
        }),
      ),
    )
    const input = container.querySelector('input')!
    expect(input.className).toBe('xui-input extra')
    expect(input.name).toBe('symbol')
    expect(input.getAttribute('form')).toBe('trade-form')
    expect(input.min).toBe('1')
    expect(input.max).toBe('10')
    expect(input.step).toBe('1')
    expect(input.pattern).toBe('[A-Z]+')
    expect(input.inputMode).toBe('text')
    expect(input.autocomplete).toBe('off')
    expect(input.required).toBe(true)
    act(() => root.unmount())
  })

  it('does not turn aria-invalid="false" into data-invalid', () => {
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)
    act(() => root.render(createElement(Input, { 'aria-invalid': 'false' })))
    const input = container.querySelector('input')!
    expect(input.hasAttribute('data-invalid')).toBe(false)
    act(() => root.unmount())
  })
})
