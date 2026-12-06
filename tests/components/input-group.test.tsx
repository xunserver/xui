// @vitest-environment jsdom
import { act, createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Input } from '../../packages/react/src/input/input.tsx'
import { InputGroup } from '../../packages/react/src/input-group/input-group.tsx'
import { render } from './test-helpers.tsx'

afterEach(() => {
  document.body.replaceChildren()
})

describe('InputGroup', () => {
  it('renders prefix, suffix, addon, and action slots without owning a value', () => {
    const view = render(
      createElement(
        InputGroup.Root,
        null,
        createElement(InputGroup.Prefix, null, '$'),
        createElement(Input, { 'aria-label': 'Amount', defaultValue: '10' }),
        createElement(InputGroup.Suffix, null, 'USD'),
        createElement(InputGroup.Addon, null, 'Addon'),
        createElement(InputGroup.Action, null, createElement('button', { type: 'button' }, 'Go')),
      ),
    )

    expect(view.container.querySelector('.xui-input-group')).not.toBeNull()
    expect(view.container.querySelector('.xui-input-group-prefix')!.textContent).toBe('$')
    expect(view.container.querySelector('.xui-input-group-suffix')!.textContent).toBe('USD')
    expect(view.container.querySelector('.xui-input-group-addon')!.textContent).toBe('Addon')
    expect(view.container.querySelector('.xui-input-group-action button')!.textContent).toBe('Go')
    const input = view.container.querySelector('input')!
    expect(input.value).toBe('10')
    view.unmount()
  })

  it('keeps the nested native input uncontrolled and its onChange intact', () => {
    const onChange = vi.fn()
    const view = render(
      createElement(
        InputGroup.Root,
        null,
        createElement(Input, { 'aria-label': 'Amount', onChange }),
      ),
    )
    const input = view.container.querySelector('input')!
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    setValue.call(input, '42')
    act(() => {
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(input.value).toBe('42')
    view.unmount()
  })
})
