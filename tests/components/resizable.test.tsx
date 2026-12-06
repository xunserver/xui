// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  Resizable,
  ResizableHandle,
  ResizablePanel,
  ResizableRoot,
} from '../../packages/react/src/resizable/index.ts'
import {
  fromResizableLayout,
  toResizableLayout,
} from '../../packages/react/src/internal/layout/index.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

if (!('ResizeObserver' in globalThis)) {
  class ResizeObserverStub {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  }
  ;(globalThis as { ResizeObserver?: unknown }).ResizeObserver = ResizeObserverStub
}

const unmounters: Array<() => void> = []

afterEach(() => {
  for (const unmount of unmounters.splice(0)) unmount()
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

function render(element: ReactElement): HTMLDivElement {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  unmounters.push(() => act(() => root.unmount()))
  return container
}

describe('Resizable public parts', () => {
  it('exposes every part through the namespace and individually', () => {
    expect(Resizable.Root).toBe(ResizableRoot)
    expect(Resizable.Panel).toBe(ResizablePanel)
    expect(Resizable.Handle).toBe(ResizableHandle)
  })

  it('maps engine layout numbers to percentage records and back', () => {
    expect(toResizableLayout({ sidebar: 24, main: 76 })).toEqual({
      sidebar: '24%',
      main: '76%',
    })
    expect(fromResizableLayout({ sidebar: '24%', main: '76%' })).toEqual({
      sidebar: 24,
      main: 76,
    })
  })

  it('renders the documented classes and derived handle orientation', () => {
    const container = render(
      createElement(
        ResizableRoot,
        null,
        createElement(
          ResizablePanel,
          { id: 'sidebar', initialSize: '30%' },
          createElement(ResizableHandle, { 'aria-label': 'Resize sidebar' }),
        ),
        createElement(ResizablePanel, { id: 'main' }, 'Main'),
      ),
    )
    expect(container.querySelector('.xui-resizable-root')?.getAttribute('data-orientation')).toBe(
      'horizontal',
    )
    expect(container.querySelector('.xui-resizable-panel')).not.toBeNull()
    expect(container.querySelector('.xui-resizable-handle')?.getAttribute('data-orientation')).toBe(
      'vertical',
    )
  })

  it('rejects numeric sizes in development', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      createElement(
        ResizableRoot,
        null,
        createElement(ResizablePanel, {
          id: 'a',
          initialSize: 100 as unknown as `${number}%`,
        }),
      ),
    )
    expect(spy.mock.calls.some((call) => String(call[0]).includes('explicit size'))).toBe(true)
  })

  it('rejects non-percentage initialLayout values in development', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      createElement(
        ResizableRoot,
        { initialLayout: { sidebar: '240px' as `${number}%` } },
        createElement(ResizablePanel, { id: 'sidebar' }),
      ),
    )
    expect(spy.mock.calls.some((call) => String(call[0]).includes('initialLayout'))).toBe(true)
  })
})
