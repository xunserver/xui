// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  Toolbar,
  ToolbarItem,
  ToolbarLink,
  ToolbarRoot,
  ToolbarSeparator,
} from '../../packages/xui/src/toolbar/index.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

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

describe('Toolbar public parts', () => {
  it('exposes every part through the namespace and individually', () => {
    expect(Toolbar.Root).toBe(ToolbarRoot)
    expect(Toolbar.Item).toBe(ToolbarItem)
    expect(Toolbar.Link).toBe(ToolbarLink)
    expect(Toolbar.Separator).toBe(ToolbarSeparator)
  })

  it('renders a named toolbar with orientation', () => {
    const container = render(
      createElement(
        ToolbarRoot,
        { 'aria-label': 'Actions' },
        createElement(ToolbarItem, null, 'Save'),
      ),
    )
    const toolbar = container.querySelector('.x-toolbar')!
    expect(toolbar.getAttribute('role')).toBe('toolbar')
    expect(toolbar.getAttribute('aria-label')).toBe('Actions')
    expect(toolbar.getAttribute('aria-orientation')).toBe('horizontal')
  })

  it('keeps the existing sm default and allows an explicit md action', () => {
    const container = render(
      createElement(
        ToolbarRoot,
        { 'aria-label': 'Actions' },
        createElement(ToolbarItem, null, 'Save'),
        createElement(ToolbarItem, { size: 'md' }, 'Filter'),
      ),
    )
    const items = container.querySelectorAll('.x-toolbar-item')
    expect(items[0]?.tagName).toBe('BUTTON')
    expect(items[0]?.classList.contains('x-button')).toBe(true)
    expect(items[0]?.getAttribute('data-variant')).toBe('ghost')
    expect(items[0]?.getAttribute('data-size')).toBe('sm')
    expect(items[1]?.getAttribute('data-size')).toBe('md')
  })

  it('renders Link as an anchor with the documented class', () => {
    const container = render(
      createElement(
        ToolbarRoot,
        { 'aria-label': 'Actions' },
        createElement(ToolbarLink, { href: '#help' }, 'Help'),
      ),
    )
    const link = container.querySelector('.x-toolbar-link')!
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('#help')
  })

  it('derives the separator orientation from the root', () => {
    const horizontal = render(
      createElement(
        ToolbarRoot,
        { 'aria-label': 'Actions' },
        createElement(ToolbarSeparator, { 'data-testid': 'sep' }),
      ),
    )
    expect(horizontal.querySelector('.x-toolbar-separator')?.getAttribute('data-orientation')).toBe(
      'vertical',
    )

    const vertical = render(
      createElement(
        ToolbarRoot,
        { 'aria-label': 'Actions', orientation: 'vertical' },
        createElement(ToolbarSeparator, { 'data-testid': 'sep' }),
      ),
    )
    const separators = vertical.querySelectorAll('.x-toolbar-separator')
    expect(separators[separators.length - 1]?.getAttribute('data-orientation')).toBe('horizontal')
  })

  it('keeps loading semantics and blocks activation', () => {
    const onClick = vi.fn()
    const container = render(
      createElement(
        ToolbarRoot,
        { 'aria-label': 'Actions' },
        createElement(ToolbarItem, { loading: true, onClick }, 'Saving'),
      ),
    )
    const item = container.querySelector('.x-toolbar-item') as HTMLButtonElement
    expect(item.getAttribute('aria-busy')).toBe('true')
    act(() => item.click())
    expect(onClick).not.toHaveBeenCalled()
  })
})
