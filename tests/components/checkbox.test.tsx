// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Checkbox } from '../../packages/react/src/checkbox/checkbox.tsx'
import { Field } from '../../packages/react/src/field/index.ts'
import { click, render } from './test-helpers.tsx'

afterEach(() => {
  document.body.replaceChildren()
})

describe('Checkbox', () => {
  it('renders the three public states', () => {
    const view = render(
      createElement(
        'div',
        null,
        createElement(Checkbox, { 'aria-label': 'Unchecked' }),
        createElement(Checkbox, { 'aria-label': 'Checked', defaultChecked: true }),
        createElement(Checkbox, { 'aria-label': 'Mixed', defaultChecked: 'indeterminate' }),
      ),
    )
    const [unchecked, checked, mixed] = [...view.container.querySelectorAll('.xui-checkbox')]
    expect(unchecked!.getAttribute('role')).toBe('checkbox')
    expect(unchecked!.getAttribute('aria-checked')).toBe('false')
    expect(unchecked!.getAttribute('data-state')).toBe('unchecked')
    expect(checked!.getAttribute('aria-checked')).toBe('true')
    expect(checked!.getAttribute('data-state')).toBe('checked')
    expect(mixed!.getAttribute('aria-checked')).toBe('mixed')
    expect(mixed!.getAttribute('data-state')).toBe('indeterminate')
    view.unmount()
  })

  it('supports uncontrolled and controlled checked changes', () => {
    const uncontrolledChange = vi.fn()
    const uncontrolled = render(
      createElement(Checkbox, {
        'aria-label': 'Terms',
        onCheckedChange: uncontrolledChange,
      }),
    )
    const uncontrolledBox = uncontrolled.container.querySelector('.xui-checkbox')!
    click(uncontrolledBox)
    expect(uncontrolledChange).toHaveBeenLastCalledWith(true)
    expect(uncontrolledBox.getAttribute('aria-checked')).toBe('true')
    uncontrolled.unmount()

    const controlledChange = vi.fn()
    const controlled = render(
      createElement(Checkbox, {
        'aria-label': 'Terms',
        checked: false,
        onCheckedChange: controlledChange,
      }),
    )
    const controlledBox = controlled.container.querySelector('.xui-checkbox')!
    click(controlledBox)
    expect(controlledChange).toHaveBeenCalledWith(true)
    expect(controlledBox.getAttribute('aria-checked')).toBe('false')
    controlled.unmount()
  })

  it('composes with Field ids, required, invalid, and describedby', () => {
    const view = render(
      createElement(
        Field.Root,
        { invalid: true, required: true },
        createElement(Field.Label, null, 'Accept'),
        createElement(Checkbox, null),
        createElement(Field.Description, null, 'Required to continue'),
        createElement(Field.Error, null, 'Please accept'),
      ),
    )
    const box = view.container.querySelector('.xui-checkbox')!
    const label = view.container.querySelector('.xui-field-label')!
    const description = view.container.querySelector('.xui-field-description')!
    const error = view.container.querySelector('.xui-field-error')!
    expect(box.id).toBe(label.getAttribute('for'))
    expect(box.getAttribute('aria-required')).toBe('true')
    expect(box.getAttribute('aria-invalid')).toBe('true')
    expect(box.hasAttribute('data-invalid')).toBe(true)
    const describedBy = (box.getAttribute('aria-describedby') ?? '').split(' ')
    expect(describedBy).toEqual(expect.arrayContaining([description.id, error.id]))
    view.unmount()
  })

  it('exposes disabled state', () => {
    const view = render(createElement(Checkbox, { 'aria-label': 'Disabled', disabled: true }))
    const box = view.container.querySelector('.xui-checkbox')!
    expect(box.disabled).toBe(true)
    expect(box.hasAttribute('data-disabled')).toBe(true)
    view.unmount()
  })

  it('participates in native form submission and required validation', () => {
    const view = render(
      createElement(
        'form',
        null,
        createElement(Checkbox, {
          'aria-label': 'Terms',
          name: 'terms',
          value: 'yes',
          required: true,
        }),
      ),
    )
    const form = view.container.querySelector('form')!
    const box = view.container.querySelector('.xui-checkbox')!

    expect(form.checkValidity()).toBe(false)
    click(box)
    expect(form.checkValidity()).toBe(true)
    expect(new FormData(form).get('terms')).toBe('yes')
    view.unmount()
  })

  it('uses the native default form value when value is omitted', () => {
    const view = render(
      createElement(
        'form',
        null,
        createElement(Checkbox, { 'aria-label': 'Terms', name: 'terms', defaultChecked: true }),
      ),
    )
    const form = view.container.querySelector('form')!
    expect(new FormData(form).get('terms')).toBe('on')
    view.unmount()
  })
})
