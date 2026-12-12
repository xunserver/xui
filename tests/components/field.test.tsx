// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Field } from '../../packages/xui/src/field/index.ts'
import { Input } from '../../packages/xui/src/input/input.tsx'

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

afterEach(() => {
  document.body.replaceChildren()
})

function fieldDemo(props: { invalid?: boolean; required?: boolean; disabled?: boolean } = {}) {
  return createElement(
    Field.Root,
    props,
    createElement(Field.Label, null, 'Email'),
    createElement(Input, { name: 'email', defaultValue: 'a@b.c' }),
    createElement(Field.Description, null, 'We never share it.'),
    createElement(Field.Error, null, 'Enter a valid email.'),
  )
}

describe('Field and Input', () => {
  it('associates the native label and description with the control', () => {
    const view = render(fieldDemo())
    const label = view.container.querySelector('label')!
    const input = view.container.querySelector('input')!
    const description = view.container.querySelector('.x-field-description')!

    expect(label.htmlFor).toBe(input.id)
    expect(input.id).not.toBe('')
    expect(input.getAttribute('aria-describedby')).toBe(description.id)
    expect(label.id).not.toBe('')
    expect(description.id).not.toBe('')
    expect(new Set([label.id, description.id, input.id]).size).toBe(3)
    view.unmount()
  })

  it('propagates invalid, required, and disabled without owning value', () => {
    const view = render(fieldDemo({ invalid: true, required: true, disabled: true }))
    const root = view.container.querySelector('.x-field')!
    const input = view.container.querySelector('input')!
    const error = view.container.querySelector('.x-field-error')!

    expect(root.hasAttribute('data-invalid')).toBe(true)
    expect(root.hasAttribute('data-required')).toBe(true)
    expect(root.hasAttribute('data-disabled')).toBe(true)
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.hasAttribute('data-invalid')).toBe(true)
    expect(input.required).toBe(true)
    expect(input.disabled).toBe(true)
    expect(input.getAttribute('aria-describedby')).toContain(error.id)
    expect(input.defaultValue).toBe('a@b.c')
    view.unmount()
  })

  it('renders no error element while valid, and drops the error reference', () => {
    const view = render(fieldDemo({ invalid: false }))
    expect(view.container.querySelector('.x-field-error')).toBeNull()
    const describedBy = view.container.querySelector('input')!.getAttribute('aria-describedby')!
    expect(describedBy).not.toContain('-error')
    view.unmount()
  })

  it('lets explicit semantic props override Field propagation but Field owns the control id', () => {
    const view = render(
      createElement(
        Field.Root,
        { invalid: true, required: true, disabled: true },
        createElement(Field.Label, null, 'Email'),
        createElement(Input, {
          id: 'custom',
          required: false,
          disabled: false,
          'aria-invalid': 'false',
        }),
      ),
    )
    const input = view.container.querySelector('input')!
    expect(input.id).toBe(view.container.querySelector('label')!.htmlFor)
    expect(input.id).not.toBe('custom')
    expect(input.required).toBe(false)
    expect(input.disabled).toBe(false)
    expect(input.getAttribute('aria-invalid')).toBe('false')
    expect(input.hasAttribute('data-invalid')).toBe(false)
    view.unmount()
  })

  it('lets Field.Root choose the control id while id stays the root native id', () => {
    const view = render(
      createElement(
        Field.Root,
        { controlId: 'custom-control', id: 'root-id' },
        createElement(Field.Label, null, 'Email'),
        createElement(Input, null),
      ),
    )
    const root = view.container.querySelector('.x-field')!
    const input = view.container.querySelector('input')!
    expect(root.id).toBe('root-id')
    expect(input.id).toBe('custom-control')
    expect(view.container.querySelector('label')!.htmlFor).toBe('custom-control')
    view.unmount()
  })

  it('does not reference an error id when Field.Error is absent', () => {
    const view = render(
      createElement(
        Field.Root,
        { invalid: true },
        createElement(Field.Label, null, 'Email'),
        createElement(Input, null),
      ),
    )
    const describedBy = view.container.querySelector('input')!.getAttribute('aria-describedby')
    expect(describedBy).toBeNull()
    view.unmount()
  })

  it('exposes description and error references on the first SSR paint', async () => {
    const { renderToString } = await import('react-dom/server')
    const html = renderToString(fieldDemo({ invalid: true }))
    const descriptionId = /id="([^"]+-description)"/.exec(html)?.[1]
    const errorId = /id="([^"]+-error)"/.exec(html)?.[1]
    const describedBy = /aria-describedby="([^"]+)"/.exec(html)?.[1]
    expect(descriptionId).toBeTruthy()
    expect(errorId).toBeTruthy()
    expect(describedBy?.split(' ')).toEqual(
      expect.arrayContaining([descriptionId, errorId]),
    )
  })

  it('accepts explicit description and error presence for Server Component composition', () => {
    const view = render(
      createElement(
        Field.Root,
        { invalid: true, hasDescription: true, hasError: true },
        createElement(Field.Label, null, 'Email'),
        createElement(Input, null),
        createElement(Field.Description, null, 'We never share it.'),
        createElement(Field.Error, null, 'Enter a valid email.'),
      ),
    )
    const input = view.container.querySelector('input')!
    const description = view.container.querySelector('.x-field-description')!
    const error = view.container.querySelector('.x-field-error')!
    const describedBy = (input.getAttribute('aria-describedby') ?? '').split(' ')
    expect(describedBy).toEqual(expect.arrayContaining([description.id, error.id]))
    view.unmount()
  })

  it('marks group fields and omits a dangling label htmlFor', () => {
    const view = render(
      createElement(
        Field.Root,
        { group: true },
        createElement(Field.Label, null, 'Plan'),
        createElement(Input, null),
      ),
    )
    const root = view.container.querySelector('.x-field')!
    const label = view.container.querySelector('.x-field-label')!
    expect(root.hasAttribute('data-group')).toBe(true)
    expect(label.hasAttribute('for')).toBe(false)
    view.unmount()
  })

  it('keeps the native onChange event API', () => {
    const onChange = vi.fn()
    const view = render(createElement(Input, { onChange, defaultValue: '' }))
    const input = view.container.querySelector('input')!
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    setValue.call(input, 'typed')
    act(() => {
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0]![0].target.value).toBe('typed')
    view.unmount()
  })
})

describe('Field label ownership', () => {
  it('marks only the label that belongs to the required Field context', () => {
    const view = render(
      createElement(
        Field.Root,
        { required: true },
        createElement(Field.Label, null, 'Outer'),
        createElement(Input, { 'aria-label': 'Outer' }),
        createElement(
          Field.Root,
          null,
          createElement(Field.Label, null, 'Inner'),
          createElement(Input, { 'aria-label': 'Inner' }),
          createElement(
            'div',
            null,
            createElement(Field.Label, null, 'Wrapped'),
          ),
          createElement(Input, { 'aria-label': 'Wrapped' }),
        ),
      ),
    )
    const labels = [...view.container.querySelectorAll('.x-field-label')]
    expect(labels.map((label) => label.textContent)).toEqual(['Outer', 'Inner', 'Wrapped'])
    expect(labels[0]!.hasAttribute('data-required')).toBe(true)
    expect(labels[1]!.hasAttribute('data-required')).toBe(false)
    expect(labels[2]!.hasAttribute('data-required')).toBe(false)
    view.unmount()
  })
})
