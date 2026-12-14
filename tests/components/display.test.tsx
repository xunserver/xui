// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Avatar } from '../../packages/xui/src/avatar/index.ts'
import { Badge } from '../../packages/xui/src/badge/index.ts'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardRoot,
  CardTitle,
} from '../../packages/xui/src/card/index.ts'
import {
  DescriptionList,
  DescriptionListDescription,
  DescriptionListRoot,
  DescriptionListTerm,
} from '../../packages/xui/src/description-list/index.ts'
import { Kbd } from '../../packages/xui/src/kbd/index.ts'
import { Separator } from '../../packages/xui/src/separator/index.ts'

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
    const badge = container.querySelector('.x-badge')!
    expect(badge.tagName).toBe('SPAN')
    expect(badge.getAttribute('data-tone')).toBe('success')
    expect(badge.textContent).toBe('Open')
  })

  it('keeps every public tone and long copy as static text', () => {
    const container = render(
      createElement(
        'div',
        null,
        ...(['neutral', 'primary', 'success', 'warning', 'danger'] as const).map((tone) =>
          createElement(Badge, { tone, key: tone }, tone),
        ),
        createElement(Badge, { tone: 'warning' }, 'Awaiting exchange confirmation'),
      ),
    )
    const badges = container.querySelectorAll('.x-badge')
    expect(badges).toHaveLength(6)
    expect(Array.from(badges).map((badge) => badge.getAttribute('data-tone'))).toEqual([
      'neutral',
      'primary',
      'success',
      'warning',
      'danger',
      'warning',
    ])
    expect(badges[5]?.textContent).toBe('Awaiting exchange confirmation')
    expect(badges[5]?.hasAttribute('tabindex')).toBe(false)
  })
})

describe('Avatar', () => {
  it('renders initials from the name when there is no image', () => {
    const container = render(createElement(Avatar, { name: 'Ada Lovelace', size: 'lg' }))
    const avatar = container.querySelector('.x-avatar')!
    expect(avatar.getAttribute('data-size')).toBe('lg')
    expect(container.querySelector('.x-avatar-fallback')?.textContent).toBe('AL')
  })

  it('renders every size and shape without changing the DOM contract', () => {
    const container = render(
      createElement(
        'div',
        null,
        ...(['sm', 'md', 'lg'] as const).flatMap((size) =>
          (['circle', 'square'] as const).map((shape) =>
            createElement(Avatar, { key: `${size}-${shape}`, size, shape, name: 'A' }),
          ),
        ),
      ),
    )
    const avatars = container.querySelectorAll('.x-avatar')
    expect(avatars).toHaveLength(6)
    expect(
      Array.from(avatars).map((avatar) => [
        avatar.getAttribute('data-size'),
        avatar.getAttribute('data-shape'),
      ]),
    ).toEqual([
      ['sm', 'circle'],
      ['sm', 'square'],
      ['md', 'circle'],
      ['md', 'square'],
      ['lg', 'circle'],
      ['lg', 'square'],
    ])
    expect(container.querySelector('.x-avatar-fallback')?.textContent).toBe('A')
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
    expect(container.querySelector('.x-avatar-fallback')?.getAttribute('role')).toBe('img')
    expect(container.querySelector('.x-avatar-fallback')?.getAttribute('aria-label')).toBe('Ada')
  })

  it('keeps the existing failed-source fallback when src changes (#135 limitation)', () => {
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)
    const onError = vi.fn()
    act(() =>
      root.render(
        createElement(Avatar, {
          src: 'https://example.com/broken.png',
          alt: 'Ada',
          name: 'Ada',
          onError,
        }),
      ),
    )
    const initial = container.querySelector('.x-avatar')!
    const initialSize = [initial.getAttribute('data-size'), initial.getAttribute('data-shape')]
    act(() => {
      container.querySelector('img')!.dispatchEvent(new Event('error', { bubbles: true }))
    })
    expect(onError).toHaveBeenCalledTimes(1)
    act(() =>
      root.render(
        createElement(Avatar, {
          src: 'https://example.com/valid.png',
          alt: 'Ada',
          name: 'Ada',
          onError,
        }),
      ),
    )
    // ce807e4 behaves the same: a failed source is not retried when src changes.
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('.x-avatar-fallback')).not.toBeNull()
    expect(onError).toHaveBeenCalledTimes(1)
    const after = container.querySelector('.x-avatar')!
    expect([after.getAttribute('data-size'), after.getAttribute('data-shape')]).toEqual(initialSize)
    act(() => root.unmount())
    container.remove()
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
    expect(container.querySelector('.x-card-title')?.tagName).toBe('H3')
    expect(container.querySelector('.x-card-content')?.textContent).toBe('Body')
    expect(container.querySelector('.x-card-footer')?.textContent).toBe('Footer')
  })
})

describe('Kbd and Separator', () => {
  it('renders a kbd element', () => {
    const container = render(createElement(Kbd, null, 'Ctrl'))
    expect(container.querySelector('.x-kbd')?.tagName).toBe('KBD')
  })

  it('keeps long key labels inside the same static kbd element', () => {
    const container = render(
      createElement(
        'div',
        null,
        createElement(Kbd, null, 'PageDown'),
        createElement(Kbd, null, 'Backspace'),
      ),
    )
    const keys = container.querySelectorAll('kbd.x-kbd')
    expect(keys).toHaveLength(2)
    expect(keys[0]?.textContent).toBe('PageDown')
    expect(keys[1]?.textContent).toBe('Backspace')
    expect(Array.from(keys).every((key) => !key.hasAttribute('tabindex'))).toBe(true)
  })

  it('drops hr-only legacy attributes from the vertical branch', () => {
    const container = render(
      createElement(Separator, {
        orientation: 'vertical',
        ...({ size: 4, width: '50%' } as Record<string, unknown>),
      }),
    )
    const divider = container.querySelector('.x-separator')!
    expect(divider.hasAttribute('size')).toBe(false)
    expect(divider.hasAttribute('width')).toBe(false)
  })

  it('renders a native horizontal separator and a vertical separator', () => {
    const horizontal = render(createElement(Separator))
    const hr = horizontal.querySelector('.x-separator')!
    expect(hr.tagName).toBe('HR')
    expect(hr.getAttribute('data-orientation')).toBe('horizontal')

    const vertical = render(createElement(Separator, { orientation: 'vertical' }))
    const divider = vertical.querySelector('.x-separator')!
    expect(divider.getAttribute('role')).toBe('separator')
    expect(divider.getAttribute('aria-orientation')).toBe('vertical')

    const decorative = render(createElement(Separator, { orientation: 'vertical', decorative: true }))
    expect(decorative.querySelector('.x-separator')?.getAttribute('role')).toBe('presentation')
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
    expect(container.querySelector('.x-description-list')?.tagName).toBe('DL')
    expect(container.querySelector('.x-description-list-term')?.tagName).toBe('DT')
    expect(container.querySelector('.x-description-list-description')?.tagName).toBe('DD')
  })
})
