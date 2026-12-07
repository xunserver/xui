// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { Avatar } from '../../packages/react/src/avatar/index.ts'
import { Badge } from '../../packages/react/src/badge/index.ts'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardRoot,
  CardTitle,
} from '../../packages/react/src/card/index.ts'
import {
  DescriptionList,
  DescriptionListDescription,
  DescriptionListRoot,
  DescriptionListTerm,
} from '../../packages/react/src/description-list/index.ts'
import { Kbd } from '../../packages/react/src/kbd/index.ts'
import { Separator } from '../../packages/react/src/separator/index.ts'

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

describe('Badge', () => {
  it('renders a toned span', () => {
    const container = render(createElement(Badge, { tone: 'success' }, 'Open'))
    const badge = container.querySelector('.xui-badge')!
    expect(badge.tagName).toBe('SPAN')
    expect(badge.getAttribute('data-tone')).toBe('success')
    expect(badge.textContent).toBe('Open')
  })
})

describe('Avatar', () => {
  it('renders initials from the name when there is no image', () => {
    const container = render(createElement(Avatar, { name: 'Ada Lovelace', size: 'lg' }))
    const avatar = container.querySelector('.xui-avatar')!
    expect(avatar.getAttribute('data-size')).toBe('lg')
    expect(container.querySelector('.xui-avatar-fallback')?.textContent).toBe('AL')
  })

  it('renders an image and falls back after an error', () => {
    const container = render(
      createElement(Avatar, { src: 'https://example.com/avatar.png', alt: 'Ada', name: 'Ada' }),
    )
    const image = container.querySelector('img')!
    expect(image.getAttribute('alt')).toBe('Ada')
    act(() => {
      image.dispatchEvent(new Event('error', { bubbles: true }))
    })
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('.xui-avatar-fallback')?.getAttribute('role')).toBe('img')
    expect(container.querySelector('.xui-avatar-fallback')?.getAttribute('aria-label')).toBe('Ada')
  })
})

describe('Card', () => {
  it('exposes parts and renders the structure', () => {
    const container = render(
      createElement(
        CardRoot,
        null,
        createElement(
          CardHeader,
          null,
          createElement(CardTitle, null, 'Summary'),
          createElement(CardDescription, null, 'Today'),
        ),
        createElement(CardContent, null, 'Body'),
        createElement(CardFooter, null, 'Footer'),
      ),
    )
    expect(Card.Root).toBe(CardRoot)
    expect(container.querySelector('.xui-card-title')?.tagName).toBe('H3')
    expect(container.querySelector('.xui-card-content')?.textContent).toBe('Body')
    expect(container.querySelector('.xui-card-footer')?.textContent).toBe('Footer')
  })
})

describe('Kbd and Separator', () => {
  it('renders a kbd element', () => {
    const container = render(createElement(Kbd, null, 'Ctrl'))
    expect(container.querySelector('.xui-kbd')?.tagName).toBe('KBD')
  })

  it('drops hr-only legacy attributes from the vertical branch', () => {
    const container = render(
      createElement(Separator, {
        orientation: 'vertical',
        ...({ size: 4, width: '50%' } as Record<string, unknown>),
      }),
    )
    const divider = container.querySelector('.xui-separator')!
    expect(divider.hasAttribute('size')).toBe(false)
    expect(divider.hasAttribute('width')).toBe(false)
  })

  it('renders a native horizontal separator and a vertical separator', () => {
    const horizontal = render(createElement(Separator))
    const hr = horizontal.querySelector('.xui-separator')!
    expect(hr.tagName).toBe('HR')
    expect(hr.getAttribute('data-orientation')).toBe('horizontal')

    const vertical = render(createElement(Separator, { orientation: 'vertical' }))
    const divider = vertical.querySelector('.xui-separator')!
    expect(divider.getAttribute('role')).toBe('separator')
    expect(divider.getAttribute('aria-orientation')).toBe('vertical')

    const decorative = render(createElement(Separator, { orientation: 'vertical', decorative: true }))
    expect(decorative.querySelector('.xui-separator')?.getAttribute('role')).toBe('presentation')
  })
})

describe('DescriptionList', () => {
  it('exposes parts and renders dl/dt/dd', () => {
    const container = render(
      createElement(
        DescriptionListRoot,
        null,
        createElement(DescriptionListTerm, null, 'Symbol'),
        createElement(DescriptionListDescription, null, 'AAPL'),
      ),
    )
    expect(DescriptionList.Root).toBe(DescriptionListRoot)
    expect(container.querySelector('.xui-description-list')?.tagName).toBe('DL')
    expect(container.querySelector('.xui-description-list-term')?.tagName).toBe('DT')
    expect(container.querySelector('.xui-description-list-description')?.tagName).toBe('DD')
  })
})
