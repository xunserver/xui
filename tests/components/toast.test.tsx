// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  Toast,
  ToastProvider,
  ToastViewport,
  useToast,
  type ToastOptions,
} from '../../packages/react/src/toast/index.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let counter = 0
const unmounters: Array<() => void> = []

function Trigger({ tone }: { tone?: ToastOptions['tone'] }) {
  const { show } = useToast()
  return (
    <button
      data-testid="show-toast"
      onClick={() => {
        counter += 1
        show({ title: `Toast ${counter}`, description: 'Details', tone })
      }}
    >
      Show
    </button>
  )
}

function render(element: ReactElement): HTMLDivElement {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  unmounters.push(() => act(() => root.unmount()))
  return container
}

function mount(options: { max?: number; duration?: number; tone?: ToastOptions['tone'] } = {}) {
  return render(
    createElement(
      ToastProvider,
      { max: options.max, duration: options.duration },
      createElement(Trigger, { tone: options.tone }),
      createElement(ToastViewport),
    ),
  )
}

beforeEach(() => {
  counter = 0
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  for (const unmount of unmounters.splice(0)) unmount()
  document.body.replaceChildren()
})

describe('Toast', () => {
  it('renders queued toasts in a polite live region without stealing focus', () => {
    const container = mount()
    const trigger = container.querySelector('[data-testid="show-toast"]') as HTMLButtonElement
    trigger.focus()
    act(() => trigger.click())

    const viewport = container.querySelector('.xui-toast-viewport')!
    expect(viewport.getAttribute('role')).toBe('region')
    expect(viewport.getAttribute('aria-live')).toBeNull()
    const toast = container.querySelector('.xui-toast')!
    expect(toast.getAttribute('role')).toBe('status')
    expect(toast.getAttribute('data-state')).toBe('open')
    expect(container.querySelector('.xui-toast-title')?.textContent).toBe('Toast 1')
    expect(container.querySelector('.xui-toast-description')?.textContent).toBe('Details')
    expect(document.activeElement).toBe(trigger)
  })

  it('uses role alert for danger toasts', () => {
    const container = mount({ tone: 'danger' })
    act(() => (container.querySelector('[data-testid="show-toast"]') as HTMLButtonElement).click())
    expect(container.querySelector('.xui-toast')?.getAttribute('role')).toBe('alert')
  })

  it('auto-dismisses after the duration', () => {
    const container = mount({ duration: 1000 })
    act(() => (container.querySelector('[data-testid="show-toast"]') as HTMLButtonElement).click())
    expect(container.querySelectorAll('.xui-toast').length).toBe(1)
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(container.querySelectorAll('.xui-toast').length).toBe(0)
  })

  it('dismisses manually from the close button', () => {
    const container = mount()
    act(() => (container.querySelector('[data-testid="show-toast"]') as HTMLButtonElement).click())
    const close = container.querySelector('.xui-toast-close') as HTMLButtonElement
    expect(close.getAttribute('aria-label')).toBe('Dismiss notification')
    act(() => close.click())
    expect(container.querySelectorAll('.xui-toast').length).toBe(0)
  })

  it('keeps only the newest toasts up to max', () => {
    const container = mount({ max: 2 })
    const trigger = container.querySelector('[data-testid="show-toast"]') as HTMLButtonElement
    act(() => trigger.click())
    act(() => trigger.click())
    act(() => trigger.click())
    const titles = Array.from(container.querySelectorAll('.xui-toast-title')).map(
      (element) => element.textContent,
    )
    expect(titles).toEqual(['Toast 2', 'Toast 3'])
  })

  it('portals the viewport into the provided container', () => {
    const host = document.createElement('div')
    document.body.append(host)
    const container = render(
      createElement(
        ToastProvider,
        null,
        createElement(Trigger, {}),
        createElement(ToastViewport, { container: host }),
      ),
    )
    act(() => (container.querySelector('[data-testid="show-toast"]') as HTMLButtonElement).click())
    expect(host.querySelectorAll('.xui-toast').length).toBe(1)
    expect(container.querySelectorAll('.xui-toast').length).toBe(0)
  })

  it('carries the nearest theme/density scope through the portal', () => {
    const host = document.createElement('div')
    document.body.append(host)
    const container = render(
      createElement(
        'div',
        { 'data-xui-theme': 'company', 'data-xui-density': 'comfortable' },
        createElement(
          ToastProvider,
          null,
          createElement(Trigger, {}),
          createElement(ToastViewport, { container: host }),
        ),
      ),
    )
    act(() => (container.querySelector('[data-testid="show-toast"]') as HTMLButtonElement).click())
    const toast = host.querySelector('.xui-toast')!
    expect(toast.closest('[data-xui-theme]')?.getAttribute('data-xui-theme')).toBe('company')
    expect(toast.closest('[data-xui-density]')?.getAttribute('data-xui-density')).toBe(
      'comfortable',
    )
  })

  it('does nothing when max is zero and creates no timer', () => {
    const container = mount({ max: 0 })
    act(() => (container.querySelector('[data-testid="show-toast"]') as HTMLButtonElement).click())
    expect(container.querySelectorAll('.xui-toast').length).toBe(0)
    act(() => {
      vi.advanceTimersByTime(10000)
    })
    expect(container.querySelectorAll('.xui-toast').length).toBe(0)
  })

  it('captures the scope once at mount', () => {
    const host = document.createElement('div')
    document.body.append(host)
    const container = render(
      createElement(
        'div',
        { 'data-xui-theme': 'trading-dark' },
        createElement(
          ToastProvider,
          null,
          createElement(Trigger, {}),
          createElement(ToastViewport, { container: host }),
        ),
      ),
    )
    act(() => (container.querySelector('[data-testid="show-toast"]') as HTMLButtonElement).click())
    const scopeElement = container.querySelector('[data-xui-theme]')!
    expect(
      host.querySelector('.xui-toast')?.closest('[data-xui-theme]')?.getAttribute('data-xui-theme'),
    ).toBe('trading-dark')
    act(() => scopeElement.setAttribute('data-xui-theme', 'company'))
    expect(
      host.querySelector('.xui-toast')?.closest('[data-xui-theme]')?.getAttribute('data-xui-theme'),
    ).toBe('trading-dark')
  })

  it('exposes the namespace parts', () => {
    expect(Toast.Provider).toBe(ToastProvider)
    expect(Toast.Viewport).toBe(ToastViewport)
    expect(typeof useToast).toBe('function')
  })
})
