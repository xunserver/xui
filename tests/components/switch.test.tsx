// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Field } from '../../packages/react/src/field/index.ts'
import { Switch } from '../../packages/react/src/switch/switch.tsx'
import { click, render } from './test-helpers.tsx'

afterEach(() => {
  document.body.replaceChildren()
})

describe('Switch', () => {
  it('renders ON/OFF switch semantics with no indeterminate state', () => {
    const view = render(
      createElement(
        'div',
        null,
        createElement(Switch, { 'aria-label': 'Notifications' }),
        createElement(Switch, { 'aria-label': 'Enabled', defaultChecked: true }),
      ),
    )
    const [off, on] = [...view.container.querySelectorAll('.xui-switch')]
    expect(off!.getAttribute('role')).toBe('switch')
    expect(off!.getAttribute('aria-checked')).toBe('false')
    expect(off!.getAttribute('data-state')).toBe('unchecked')
    expect(on!.getAttribute('aria-checked')).toBe('true')
    expect(on!.getAttribute('data-state')).toBe('checked')
    view.unmount()
  })

  it('supports uncontrolled and controlled checked changes', () => {
    const uncontrolledChange = vi.fn()
    const uncontrolled = render(
      createElement(Switch, {
        'aria-label': 'Notifications',
        onCheckedChange: uncontrolledChange,
      }),
    )
    const uncontrolledSwitch = uncontrolled.container.querySelector('.xui-switch')!
    click(uncontrolledSwitch)
    expect(uncontrolledChange).toHaveBeenLastCalledWith(true)
    expect(uncontrolledSwitch.getAttribute('aria-checked')).toBe('true')
    uncontrolled.unmount()

    const controlledChange = vi.fn()
    const controlled = render(
      createElement(Switch, {
        'aria-label': 'Notifications',
        checked: false,
        onCheckedChange: controlledChange,
      }),
    )
    const controlledSwitch = controlled.container.querySelector('.xui-switch')!
    click(controlledSwitch)
    expect(controlledChange).toHaveBeenCalledWith(true)
    expect(controlledSwitch.getAttribute('aria-checked')).toBe('false')
    controlled.unmount()
  })

  it('composes with Field validation state', () => {
    const view = render(
      createElement(
        Field.Root,
        { invalid: true, disabled: true },
        createElement(Switch, { 'aria-label': 'Notifications' }),
        createElement(Field.Error, null, 'Unavailable'),
      ),
    )
    const control = view.container.querySelector('.xui-switch')!
    expect(control.disabled).toBe(true)
    expect(control.getAttribute('aria-invalid')).toBe('true')
    expect(control.hasAttribute('data-disabled')).toBe(true)
    expect(control.getAttribute('aria-describedby')).toBe(
      view.container.querySelector('.xui-field-error')!.id,
    )
    view.unmount()
  })

  it('participates in native form submission and required validation', () => {
    const view = render(
      createElement(
        'form',
        null,
        createElement(Switch, {
          'aria-label': 'Live updates',
          name: 'live',
          value: 'enabled',
          required: true,
        }),
      ),
    )
    const form = view.container.querySelector('form')!
    const control = view.container.querySelector('.xui-switch')!

    expect(form.checkValidity()).toBe(false)
    click(control)
    expect(form.checkValidity()).toBe(true)
    expect(new FormData(form).get('live')).toBe('enabled')
    view.unmount()
  })
})
