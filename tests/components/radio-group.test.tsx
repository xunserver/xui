// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Field } from '../../packages/react/src/field/index.ts'
import { Radio, RadioGroup } from '../../packages/react/src/radio-group/radio-group.tsx'
import { click, render } from './test-helpers.tsx'

afterEach(() => {
  document.body.replaceChildren()
})

function radios(container: HTMLElement): HTMLElement[] {
  return [...container.querySelectorAll('.xui-radio')]
}

describe('RadioGroup', () => {
  it('owns a single string value for its radios', () => {
    const view = render(
      createElement(
        RadioGroup,
        { 'aria-label': 'Plan', defaultValue: 'pro' },
        createElement(Radio, { value: 'free' }, 'Free'),
        createElement(Radio, { value: 'pro' }, 'Pro'),
      ),
    )
    expect(view.container.querySelector('.xui-radio-group')!.getAttribute('role')).toBe(
      'radiogroup',
    )
    const [free, pro] = radios(view.container)
    expect(free!.getAttribute('role')).toBe('radio')
    expect(free!.getAttribute('aria-checked')).toBe('false')
    expect(pro!.getAttribute('aria-checked')).toBe('true')
    expect(free!.closest('label')!.textContent).toBe('Free')
    expect(pro!.closest('label')!.textContent).toBe('Pro')
    view.unmount()
  })

  it('calls onValueChange when the selection moves', () => {
    const onValueChange = vi.fn()
    const view = render(
      createElement(
        RadioGroup,
        { 'aria-label': 'Plan', defaultValue: 'free', onValueChange },
        createElement(Radio, { value: 'free' }, 'Free'),
        createElement(Radio, { value: 'pro' }, 'Pro'),
      ),
    )
    const [free, pro] = radios(view.container)
    click(pro!)
    expect(onValueChange).toHaveBeenCalledWith('pro')
    expect(pro!.getAttribute('aria-checked')).toBe('true')
    expect(free!.getAttribute('aria-checked')).toBe('false')
    view.unmount()
  })

  it('supports controlled group values', () => {
    const onValueChange = vi.fn()
    const view = render(
      createElement(
        RadioGroup,
        { 'aria-label': 'Plan', value: 'free', onValueChange },
        createElement(Radio, { value: 'free' }, 'Free'),
        createElement(Radio, { value: 'pro' }, 'Pro'),
      ),
    )
    const [free, pro] = radios(view.container)
    click(pro!)
    expect(onValueChange).toHaveBeenCalledWith('pro')
    expect(free!.getAttribute('aria-checked')).toBe('true')
    expect(pro!.getAttribute('aria-checked')).toBe('false')
    view.unmount()
  })

  it('composes with Field validation state as a labelled group', () => {
    const view = render(
      createElement(
        Field.Root,
        { invalid: true, required: true, group: true },
        createElement(Field.Label, null, 'Plan'),
        createElement(
          RadioGroup,
          null,
          createElement(Radio, { value: 'free' }, 'Free'),
        ),
        createElement(Field.Error, null, 'Pick one'),
      ),
    )
    const group = view.container.querySelector('.xui-radio-group')!
    const label = view.container.querySelector('.xui-field-label')!
    expect(label.hasAttribute('for')).toBe(false)
    expect(group.getAttribute('aria-labelledby')).toBe(label.id)
    expect(group.getAttribute('aria-invalid')).toBe('true')
    expect(group.getAttribute('aria-required')).toBe('true')
    expect(group.hasAttribute('data-invalid')).toBe(true)
    expect(group.getAttribute('aria-describedby')).toBe(
      view.container.querySelector('.xui-field-error')!.id,
    )
    view.unmount()
  })

  it('does not reference an error id without Field.Error', () => {
    const view = render(
      createElement(
        Field.Root,
        { invalid: true, group: true },
        createElement(Field.Label, null, 'Plan'),
        createElement(
          RadioGroup,
          null,
          createElement(Radio, { value: 'free' }, 'Free'),
        ),
      ),
    )
    const group = view.container.querySelector('.xui-radio-group')!
    expect(group.getAttribute('aria-describedby')).toBeNull()
    view.unmount()
  })
})
