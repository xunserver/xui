// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { IconButton } from '../../packages/react/src/icon-button/icon-button.tsx'
import { click, render } from './test-helpers.tsx'

afterEach(() => {
  document.body.replaceChildren()
})

describe('IconButton', () => {
  it('renders an accessible square button with the Button variant contract', () => {
    const view = render(createElement(IconButton, { label: 'Close' }, '×'))
    const button = view.container.querySelector('button')!
    expect(button.className).toBe('xui-icon-button')
    expect(button.type).toBe('button')
    expect(button.getAttribute('aria-label')).toBe('Close')
    expect(button.getAttribute('data-variant')).toBe('secondary')
    expect(button.getAttribute('data-size')).toBe('md')
    view.unmount()
  })

  it('lets an explicit aria-label win over label', () => {
    const view = render(
      createElement(IconButton, { label: 'Close', 'aria-label': 'Dismiss dialog' }, '×'),
    )
    expect(view.container.querySelector('button')!.getAttribute('aria-label')).toBe(
      'Dismiss dialog',
    )
    view.unmount()
  })

  it('keeps loading focusable and blocks activation', () => {
    const onClick = vi.fn()
    const view = render(createElement(IconButton, { label: 'Close', loading: true, onClick }, '×'))
    const button = view.container.querySelector('button')!

    expect(button.getAttribute('aria-busy')).toBe('true')
    expect(button.getAttribute('data-loading')).toBe('')
    expect(button.disabled).toBe(false)
    click(button)
    expect(onClick).not.toHaveBeenCalled()
    view.unmount()
  })

  it('blocks activation for a disabled render target', () => {
    const onClick = vi.fn()
    const view = render(
      createElement(
        IconButton,
        {
          label: 'Orders',
          disabled: true,
          render: createElement('a', { href: '#orders', onClick }),
        },
        '→',
      ),
    )
    const link = view.container.querySelector('a')!
    expect(link.getAttribute('aria-disabled')).toBe('true')
    click(link)
    expect(onClick).not.toHaveBeenCalled()
    view.unmount()
  })

  it('supports render composition', () => {
    const view = render(
      createElement(
        IconButton,
        { label: 'Orders', render: createElement('a', { href: '#orders' }) },
        '→',
      ),
    )
    const link = view.container.querySelector('a')!
    expect(link.tagName).toBe('A')
    expect(link.className).toBe('xui-icon-button')
    expect(link.getAttribute('aria-label')).toBe('Orders')
    view.unmount()
  })
})
