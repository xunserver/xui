// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Toggle } from '../../packages/react/src/toggle/toggle.tsx'
import { click, render } from './test-helpers.tsx'

afterEach(() => {
  document.body.replaceChildren()
})

describe('Toggle', () => {
  it('renders a native button with aria-pressed and data-state off by default', () => {
    const view = render(createElement(Toggle, null, 'Bold'))
    const button = view.container.querySelector('button')!
    expect(button.type).toBe('button')
    expect(button.getAttribute('aria-pressed')).toBe('false')
    expect(button.getAttribute('data-state')).toBe('off')
    expect(button.className).toBe('xui-toggle')
    view.unmount()
  })

  it('supports uncontrolled pressed state and calls onPressedChange', () => {
    const onPressedChange = vi.fn()
    const view = render(createElement(Toggle, { onPressedChange }, 'Bold'))
    const button = view.container.querySelector('button')!

    click(button)
    expect(onPressedChange).toHaveBeenLastCalledWith(true)
    expect(button.getAttribute('aria-pressed')).toBe('true')
    expect(button.getAttribute('data-state')).toBe('on')

    click(button)
    expect(onPressedChange).toHaveBeenLastCalledWith(false)
    expect(button.getAttribute('aria-pressed')).toBe('false')
    view.unmount()
  })

  it('supports controlled pressed state', () => {
    const onPressedChange = vi.fn()
    const view = render(
      createElement(Toggle, { pressed: true, onPressedChange }, 'Bold'),
    )
    const button = view.container.querySelector('button')!

    expect(button.getAttribute('aria-pressed')).toBe('true')
    click(button)
    expect(onPressedChange).toHaveBeenCalledWith(false)
    expect(button.getAttribute('aria-pressed')).toBe('true')
    view.unmount()
  })
})
