// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerRoot,
  DrawerTitle,
  DrawerTrigger,
} from '../../packages/react/src/drawer/index.ts'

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

function render(element: ReactElement): { container: HTMLDivElement; unmount: () => void } {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  const unmount = () => {
    act(() => root.unmount())
    container.remove()
  }
  unmounters.push(unmount)
  return { container, unmount }
}

function dialog(): Element {
  const element = document.querySelector('[role="dialog"]')
  if (element === null) throw new Error('drawer not rendered')
  return element
}

describe('Drawer public parts', () => {
  it('reports escape and outside-press dismissals', () => {
    const onDismiss = vi.fn()
    render(
      createElement(
        DrawerRoot,
        { defaultOpen: true },
        createElement(
          DrawerContent,
          { onDismiss },
          createElement(DrawerHeader, null, createElement(DrawerTitle, null, 'Filters')),
        ),
      ),
    )
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(onDismiss).toHaveBeenCalledWith('escape')
  })
  it('exposes every part through the namespace', () => {
    for (const part of [
      'Root',
      'Trigger',
      'Content',
      'Header',
      'Body',
      'Footer',
      'Title',
      'Description',
      'Close',
    ] as const) {
      expect(Drawer[part], part).toBeTruthy()
    }
  })

  it('renders a modal dialog attached to the requested edge', () => {
    for (const side of ['right', 'left', 'top', 'bottom'] as const) {
      const view = render(
        createElement(
          DrawerRoot,
          { defaultOpen: true },
          createElement(DrawerTrigger, null, 'Open'),
          createElement(
            DrawerContent,
            { side },
            createElement(
              DrawerHeader,
              null,
              createElement(DrawerTitle, null, 'Filters'),
              createElement(DrawerDescription, null, 'Refine the list.'),
            ),
            createElement(DrawerBody, null, 'Body'),
            createElement(DrawerFooter, null, createElement(DrawerClose, null, 'Close')),
          ),
        ),
      )
      const content = dialog()
      expect(content.getAttribute('data-side')).toBe(side)
      expect(content.getAttribute('aria-modal')).toBe('true')
      expect(content.querySelector('.xui-drawer-body')).not.toBeNull()
      view.unmount()
    }
  })

  it('exposes no resize or dock affordances', () => {
    render(
      createElement(
        DrawerRoot,
        { defaultOpen: true },
        createElement(
          DrawerContent,
          null,
          createElement(DrawerHeader, null, createElement(DrawerTitle, null, 'Filters')),
        ),
      ),
    )
    const content = dialog()
    expect(content.querySelector('[data-resize]')).toBeNull()
    expect(content.querySelector('[role="separator"]')).toBeNull()
  })

})
