// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from '../../packages/react/src/tooltip/index.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

if (!('ResizeObserver' in globalThis)) {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  ;(globalThis as { ResizeObserver?: unknown }).ResizeObserver = ResizeObserverStub
}

afterEach(() => {
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

function render(element: ReactElement): HTMLDivElement {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  return container
}

function withProvider(content: ReactElement): ReactElement {
  return createElement(TooltipProvider, null, content)
}

describe('Tooltip public parts', () => {
  it('exposes every part both on the namespace and as a named export', () => {
    expect(Tooltip.Provider).toBe(TooltipProvider)
    expect(Tooltip.Root).toBe(TooltipRoot)
    expect(Tooltip.Trigger).toBe(TooltipTrigger)
    expect(Tooltip.Content).toBe(TooltipContent)
  })

  it('renders no content while the root is closed', () => {
    const container = render(
      withProvider(
        createElement(
          TooltipRoot,
          null,
          createElement(TooltipTrigger, null, 'Help'),
          createElement(TooltipContent, null, 'Tip'),
        ),
      ),
    )
    expect(container.querySelector('[role="tooltip"]')).toBeNull()
  })

  it('renders an open, normalized surface for defaultOpen', () => {
    const container = render(
      withProvider(
        createElement(
          TooltipRoot,
          { defaultOpen: true },
          createElement(TooltipTrigger, null, 'Help'),
          createElement(TooltipContent, null, 'Tip text'),
        ),
      ),
    )
    const content = document.querySelector('.xui-tooltip-content')!
    expect(content).not.toBeNull()
    expect(content.getAttribute('role')).toBe('tooltip')
    expect(content.getAttribute('data-state')).toBe('open')
    expect(['top', 'right', 'bottom', 'left']).toContain(content.getAttribute('data-side'))
    expect(content.textContent).toBe('Tip text')
  })

  it('composes render into a non-button trigger without a type attribute', () => {
    const container = render(
      withProvider(
        createElement(
          TooltipRoot,
          null,
          createElement(TooltipTrigger, { render: createElement('a', { href: '#help' }) }, 'Help'),
          createElement(TooltipContent, null, 'Tip'),
        ),
      ),
    )
    const trigger = container.querySelector('.xui-tooltip-trigger')!
    expect(trigger.tagName).toBe('A')
    expect(trigger.getAttribute('href')).toBe('#help')
    expect(trigger.hasAttribute('type')).toBe(false)
  })

  it('does not open a disabled trigger on focus', () => {
    const container = render(
      withProvider(
        createElement(
          TooltipRoot,
          null,
          createElement(TooltipTrigger, { disabled: true }, 'Help'),
          createElement(TooltipContent, null, 'Tip'),
        ),
      ),
    )
    const trigger = container.querySelector('.xui-tooltip-trigger') as HTMLButtonElement
    act(() => trigger.focus())
    expect(container.querySelector('[role="tooltip"]')).toBeNull()
  })

  it('warns once in development when content contains focusable controls', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      withProvider(
        createElement(
          TooltipRoot,
          { defaultOpen: true },
          createElement(TooltipTrigger, null, 'Help'),
          createElement(
            TooltipContent,
            null,
            createElement('button', { type: 'button' }, 'Interactive'),
          ),
        ),
      ),
    )
    expect(spy).toHaveBeenCalledTimes(1)
    expect(spy.mock.calls[0]?.[0]).toContain('non-interactive')
  })
})
