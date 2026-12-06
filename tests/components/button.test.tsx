// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Button } from '../../packages/react/src/button/button.tsx'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

function render(element: ReactElement) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  return {
    container,
    unmount: () => {
      act(() => root.unmount())
      container.remove()
    },
  }
}

afterEach(() => {
  document.body.replaceChildren()
})

describe('Button', () => {
  it('defaults to a secondary md native button', () => {
    const view = render(createElement(Button, null, 'Save'))
    const button = view.container.querySelector('button')!
    expect(button.type).toBe('button')
    expect(button.className).toBe('xui-button')
    expect(button.getAttribute('data-variant')).toBe('secondary')
    expect(button.getAttribute('data-size')).toBe('md')
    expect(button.hasAttribute('data-loading')).toBe(false)
    view.unmount()
  })

  it('maps variants and sizes to data attributes and merges className', () => {
    const view = render(
      createElement(Button, { variant: 'danger', size: 'lg', className: 'extra' }, 'Delete'),
    )
    const button = view.container.querySelector('button')!
    expect(button.getAttribute('data-variant')).toBe('danger')
    expect(button.getAttribute('data-size')).toBe('lg')
    expect(button.className).toBe('xui-button extra')
    view.unmount()
  })

  it('keeps loading focusable, exposes aria-busy, and blocks activation', () => {
    const onClick = vi.fn()
    const view = render(createElement(Button, { loading: true, onClick }, 'Saving'))
    const button = view.container.querySelector('button')!
    expect(button.disabled).toBe(false)
    expect(button.getAttribute('aria-busy')).toBe('true')
    expect(button.hasAttribute('data-loading')).toBe(true)

    act(() => {
      button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    })
    expect(onClick).not.toHaveBeenCalled()
    view.unmount()
  })

  it('still calls the consumer onClick when not loading', () => {
    const onClick = vi.fn()
    const view = render(createElement(Button, { onClick }, 'Save'))
    const button = view.container.querySelector('button')!
    act(() => {
      button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(1)
    view.unmount()
  })

  it('blocks activation for a disabled render target', () => {
    const onClick = vi.fn()
    const view = render(
      createElement(
        Button,
        {
          disabled: true,
          render: createElement('a', { href: '/orders', onClick }),
        },
        'Orders',
      ),
    )
    const link = view.container.querySelector('a')!
    expect(link.getAttribute('aria-disabled')).toBe('true')
    expect(link.hasAttribute('data-disabled')).toBe(true)
    act(() => {
      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    })
    expect(onClick).not.toHaveBeenCalled()
    view.unmount()
  })

  it('preserves consumer loading attributes and composes capture handlers', () => {
    const onClickCapture = vi.fn()
    const idle = render(
      createElement(Button, {
        'aria-busy': 'false',
        'data-loading': 'external',
        onClickCapture,
      }),
    )
    const idleButton = idle.container.querySelector('button')!
    expect(idleButton.getAttribute('aria-busy')).toBe('false')
    expect(idleButton.getAttribute('data-loading')).toBe('external')
    act(() => {
      idleButton.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    })
    expect(onClickCapture).toHaveBeenCalledTimes(1)
    idle.unmount()

    const busy = render(
      createElement(Button, {
        loading: true,
        'aria-busy': 'false',
        'data-loading': 'external',
      }),
    )
    const busyButton = busy.container.querySelector('button')!
    expect(busyButton.getAttribute('aria-busy')).toBe('true')
    expect(busyButton.getAttribute('data-loading')).toBe('')
    busy.unmount()
  })

  it('composes with render and merges className, handlers, href, and ref', () => {
    const onClick = vi.fn()
    const ref = { current: null as HTMLAnchorElement | null }
    const view = render(
      createElement(
        Button,
        {
          render: createElement('a', { href: '/orders', className: 'link', onClick }),
          ref,
          className: 'xui-button-extra',
        },
        'Orders',
      ),
    )
    const link = view.container.querySelector('a')!
    expect(link.getAttribute('href')).toBe('/orders')
    expect(link.className).toBe('link xui-button xui-button-extra')
    expect(link.getAttribute('data-variant')).toBe('secondary')
    expect(ref.current).toBe(link)
    act(() => {
      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(1)
    view.unmount()
  })
})
