// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbRoot,
  BreadcrumbSeparator,
} from '../../packages/react/src/breadcrumb/index.ts'
import { Pagination } from '../../packages/react/src/pagination/index.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const unmounters: Array<() => void> = []

afterEach(() => {
  for (const unmount of unmounters.splice(0)) unmount()
  document.body.replaceChildren()
})

function render(element: ReactElement): HTMLDivElement {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  unmounters.push(() => act(() => root.unmount()))
  return container
}

describe('Breadcrumb', () => {
  it('exposes parts and renders nav/ol/li structure', () => {
    const container = render(
      createElement(
        BreadcrumbRoot,
        { 'aria-label': 'Location' },
        createElement(
          BreadcrumbList,
          null,
          createElement(BreadcrumbItem, null, createElement(BreadcrumbLink, { href: '#home' }, 'Home')),
          createElement(BreadcrumbSeparator),
          createElement(BreadcrumbItem, null, createElement(BreadcrumbPage, null, 'Positions')),
        ),
      ),
    )
    expect(Breadcrumb.Root).toBe(BreadcrumbRoot)
    const nav = container.querySelector('.xui-breadcrumb')!
    expect(nav.tagName).toBe('NAV')
    expect(nav.getAttribute('aria-label')).toBe('Location')
    expect(container.querySelector('.xui-breadcrumb-list')?.tagName).toBe('OL')
    expect(container.querySelectorAll('.xui-breadcrumb-item').length).toBe(2)
    expect(container.querySelector('.xui-breadcrumb-link')?.tagName).toBe('A')
    expect(container.querySelector('.xui-breadcrumb-page')?.getAttribute('aria-current')).toBe(
      'page',
    )
    expect(container.querySelector('.xui-breadcrumb-page')?.getAttribute('data-state')).toBe(
      'current',
    )
    expect(container.querySelector('.xui-breadcrumb-separator')?.getAttribute('aria-hidden')).toBe(
      'true',
    )
  })

  it('composes a link through render', () => {
    const container = render(
      createElement(
        BreadcrumbRoot,
        null,
        createElement(
          BreadcrumbList,
          null,
          createElement(
            BreadcrumbItem,
            null,
            createElement(
              BreadcrumbLink,
              { render: createElement('a', { href: '#custom', 'data-custom': 'yes' }) },
              'Custom',
            ),
          ),
        ),
      ),
    )
    const link = container.querySelector('.xui-breadcrumb-link')!
    expect(link.getAttribute('href')).toBe('#custom')
    expect(link.getAttribute('data-custom')).toBe('yes')
    expect(link.textContent).toBe('Custom')
    expect(link.parentElement?.tagName).toBe('LI')
  })
})

describe('Pagination', () => {
  it('renders a page range with ellipses', () => {
    const container = render(createElement(Pagination, { page: 5, pageCount: 10 }))
    const labels = Array.from(container.querySelectorAll('.xui-pagination-link'))
      .map((button) => button.textContent)
      .filter((text) => text !== '‹' && text !== '›')
    expect(labels).toEqual(['1', '4', '5', '6', '10'])
    expect(container.querySelectorAll('.xui-pagination-ellipsis').length).toBe(2)
    expect(container.querySelector('[aria-current="page"]')?.textContent).toBe('5')
    expect(container.querySelector('.xui-pagination')?.tagName).toBe('NAV')
  })

  it('disables previous at the first page and next at the last page', () => {
    const first = render(createElement(Pagination, { page: 1, pageCount: 5 }))
    const firstButtons = first.querySelectorAll('.xui-pagination-link')
    expect((firstButtons[0] as HTMLButtonElement).disabled).toBe(true)
    expect((firstButtons[firstButtons.length - 1] as HTMLButtonElement).disabled).toBe(false)

    const last = render(createElement(Pagination, { page: 5, pageCount: 5 }))
    const lastButtons = last.querySelectorAll('.xui-pagination-link')
    expect((lastButtons[0] as HTMLButtonElement).disabled).toBe(false)
    expect((lastButtons[lastButtons.length - 1] as HTMLButtonElement).disabled).toBe(true)
  })

  it('reports page changes and uses native buttons', () => {
    const onPageChange = vi.fn()
    const container = render(
      createElement(Pagination, { page: 3, pageCount: 5, onPageChange }),
    )
    const buttons = Array.from(container.querySelectorAll('.xui-pagination-link'))
    for (const button of buttons) {
      expect(button.tagName).toBe('BUTTON')
      expect(button.getAttribute('type')).toBe('button')
    }
    const pageFour = buttons.find((button) => button.textContent === '4') as HTMLButtonElement
    act(() => pageFour.click())
    expect(onPageChange).toHaveBeenCalledWith(4)
    const current = buttons.find((button) => button.getAttribute('aria-current') === 'page')!
    act(() => (current as HTMLButtonElement).click())
    expect(onPageChange).toHaveBeenCalledTimes(1)
  })
})
