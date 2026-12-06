// @vitest-environment jsdom
import { act, createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Field } from '../../packages/react/src/field/field.tsx'
import { Textarea } from '../../packages/react/src/textarea/textarea.tsx'
import { render } from './test-helpers.tsx'

afterEach(() => {
  document.body.replaceChildren()
})

describe('Textarea', () => {
  it('renders a native textarea and keeps native props', () => {
    const view = render(
      createElement(Textarea, { 'aria-label': 'Notes', name: 'notes', rows: 4, defaultValue: 'Hi' }),
    )
    const textarea = view.container.querySelector('textarea')!
    expect(textarea.className).toBe('xui-textarea')
    expect(textarea.name).toBe('notes')
    expect(textarea.rows).toBe(4)
    expect(textarea.value).toBe('Hi')
    view.unmount()
  })

  it('keeps native change events', () => {
    const onChange = vi.fn()
    const view = render(createElement(Textarea, { 'aria-label': 'Notes', onChange }))
    const textarea = view.container.querySelector('textarea')!
    const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!
    setValue.call(textarea, 'Long note')
    act(() => {
      textarea.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(textarea.value).toBe('Long note')
    view.unmount()
  })

  it('composes with Field ids, required, invalid, and describedby', () => {
    const view = render(
      createElement(
        Field.Root,
        { invalid: true, required: true },
        createElement(Field.Label, null, 'Notes'),
        createElement(Textarea, { 'aria-label': 'Notes' }),
        createElement(Field.Description, null, 'Free text'),
        createElement(Field.Error, null, 'Required'),
      ),
    )
    const textarea = view.container.querySelector('textarea')!
    const label = view.container.querySelector('.xui-field-label')!
    const description = view.container.querySelector('.xui-field-description')!
    const error = view.container.querySelector('.xui-field-error')!
    expect(textarea.id).toBe(label.getAttribute('for'))
    expect(textarea.required).toBe(true)
    expect(textarea.getAttribute('aria-invalid')).toBe('true')
    expect(textarea.hasAttribute('data-invalid')).toBe(true)
    const describedBy = (textarea.getAttribute('aria-describedby') ?? '').split(' ')
    expect(describedBy).toEqual(
      expect.arrayContaining([description.id, error.id]),
    )
    view.unmount()
  })
})
