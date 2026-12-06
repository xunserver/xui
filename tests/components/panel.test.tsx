// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { Panel, PanelBody, PanelHeader, PanelRoot } from '../../packages/react/src/panel/index.ts'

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

describe('Panel public parts', () => {
  it('exposes every part through the namespace and individually', () => {
    expect(Panel.Root).toBe(PanelRoot)
    expect(Panel.Header).toBe(PanelHeader)
    expect(Panel.Body).toBe(PanelBody)
  })

  it('renders native divs with the documented classes', () => {
    const container = render(
      createElement(
        PanelRoot,
        { 'data-testid': 'root' },
        createElement(PanelHeader, { 'data-testid': 'header' }, 'Title'),
        createElement(PanelBody, { 'data-testid': 'body' }, 'Body'),
      ),
    )
    expect(container.querySelector('.xui-panel')?.tagName).toBe('DIV')
    expect(container.querySelector('.xui-panel-header')?.textContent).toBe('Title')
    expect(container.querySelector('.xui-panel-body')?.textContent).toBe('Body')
  })

  it('does not set an inline overflow style on the body', () => {
    const container = render(
      createElement(PanelRoot, null, createElement(PanelBody, null, 'Body')),
    )
    const body = container.querySelector('.xui-panel-body') as HTMLElement
    expect(body.style.overflow).toBe('')
  })

  it('merges className and native props', () => {
    const container = render(
      createElement(PanelRoot, { className: 'tailwind-extra', id: 'panel-1' }, 'x'),
    )
    const root = container.querySelector('.xui-panel')!
    expect(root.classList.contains('tailwind-extra')).toBe(true)
    expect(root.getAttribute('id')).toBe('panel-1')
  })
})
