// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { act, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { Calendar } from '../../packages/xui/src/calendar/index.ts'
import { LocaleProvider, useLocale } from '../../packages/xui/src/locale/index.ts'
import { VisuallyHidden } from '../../packages/xui/src/visually-hidden/index.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const root = process.cwd()
const read = (relative: string) => readFileSync(path.join(root, relative), 'utf8')

const containers: HTMLElement[] = []

afterEach(() => {
  for (const container of containers.splice(0)) container.remove()
  document.body.replaceChildren()
  document.documentElement.lang = ''
  document.documentElement.dir = ''
})

function mount(element: ReactElement): { container: HTMLElement; root: ReturnType<typeof createRoot> } {
  const container = document.createElement('div')
  document.body.append(container)
  containers.push(container)
  const reactRoot = createRoot(container)
  act(() => reactRoot.render(element))
  return { container, root: reactRoot }
}

function LocaleReadout() {
  return <output data-testid="locale-readout">{useLocale()}</output>
}

describe('P3 T16 LocaleProvider compatibility', () => {
  it('defaults to en and resolves the nearest provider without a wrapper element', () => {
    const { container } = mount(<LocaleReadout />)
    expect(container.querySelector('[data-testid="locale-readout"]')?.textContent).toBe('en')
    expect(container.childElementCount).toBe(1)
    expect(container.firstElementChild?.tagName).toBe('OUTPUT')

    const nested = mount(
      <LocaleProvider locale="zh-CN">
        <LocaleProvider locale="de-DE">
          <LocaleReadout />
        </LocaleProvider>
      </LocaleProvider>,
    )
    expect(nested.container.querySelector('[data-testid="locale-readout"]')?.textContent).toBe(
      'de-DE',
    )
    expect(nested.container.childElementCount).toBe(1)
    expect(nested.container.querySelectorAll('[tabindex]')).toHaveLength(0)
  })

  it('does not change document lang/dir, focus, or component structure', () => {
    document.documentElement.lang = 'ja-JP'
    document.documentElement.dir = 'rtl'
    const before = document.body.innerHTML

    const { container } = mount(
      <LocaleProvider locale="zh-CN-x-long-custom-locale-for-layout">
        <LocaleReadout />
      </LocaleProvider>,
    )

    expect(document.documentElement.lang).toBe('ja-JP')
    expect(document.documentElement.dir).toBe('rtl')
    expect(document.activeElement).toBe(document.body)
    expect(before).toBe('')
    expect(container.querySelector('[data-testid="locale-readout"]')?.textContent).toBe(
      'zh-CN-x-long-custom-locale-for-layout',
    )
  })

  it('keeps Calendar structure stable across provider locales', () => {
    for (const locale of [
      'en',
      'zh-CN',
      'de-DE',
      'zh-CN-x-long-custom-locale-for-layout',
    ]) {
      const { container } = mount(
        <LocaleProvider locale={locale}>
          <Calendar.Root today="2026-03-05" defaultValue="2026-03-05">
            <Calendar.Header />
            <Calendar.Grid />
          </Calendar.Root>
        </LocaleProvider>,
      )
      const grid = container.querySelector('[role="grid"]')
      expect(grid, locale).not.toBeNull()
      expect(grid?.querySelectorAll('[role="gridcell"][tabindex="0"]'), locale).toHaveLength(1)
      expect(container.querySelectorAll('[role="columnheader"]'), locale).toHaveLength(7)
      expect(
        container.querySelectorAll('[role="gridcell"]').length,
        locale,
      ).toBeGreaterThanOrEqual(28)
      expect(container.querySelector('[role="grid"]')?.getAttribute('aria-label'), locale)
        .toBeTruthy()
    }
  })
})

describe('P3 T16 VisuallyHidden compatibility', () => {
  it('renders one hidden span without changing focus order', () => {
    const { container } = mount(<VisuallyHidden>Screen reader only</VisuallyHidden>)
    const span = container.querySelector('span')
    expect(span).not.toBeNull()
    expect(span?.className).toBe('x-visually-hidden')
    expect(span?.textContent).toBe('Screen reader only')
    expect(span?.hasAttribute('tabindex')).toBe(false)
    expect(container.querySelectorAll('[tabindex]')).toHaveLength(0)
  })

  it('preserves an internal focusable element and its accessible text', () => {
    const { container } = mount(
      <div>
        <VisuallyHidden>
          <a href="#main">Skip to main content</a>
        </VisuallyHidden>
        <button type="button">
          <VisuallyHidden>Close dialog</VisuallyHidden>
        </button>
      </div>,
    )
    const link = container.querySelector('a')
    expect(link).not.toBeNull()
    expect(link?.getAttribute('href')).toBe('#main')
    expect(link?.tabIndex).toBe(0)
    expect(container.querySelector('button')?.textContent).toBe('Close dialog')

    act(() => link!.focus())
    expect(document.activeElement).toBe(link)
  })

  it('keeps the shared hidden CSS contract and adds no locale rule', () => {
    const css = read('packages/xui/src/styles.css')
    const block = css.match(/\.x-visually-hidden\s*\{([^}]*)\}/)?.[1]
    expect(block).toBeDefined()
    for (const declaration of [
      'position: absolute',
      'width: 1px',
      'height: 1px',
      'overflow: hidden',
      'clip-path: inset(50%)',
      'white-space: nowrap',
      'border-width: 0',
    ]) {
      expect(block, declaration).toContain(declaration)
    }
    expect((css.match(/\.x-visually-hidden\s*\{/g) ?? []).length).toBe(1)
    expect(css).not.toMatch(/\.x-locale\b/)
  })

  it('keeps both entry points public and unchanged', () => {
    const pkg = JSON.parse(read('packages/xui/package.json')) as {
      exports: Record<string, unknown>
    }
    expect(Object.keys(pkg.exports)).toEqual(
      expect.arrayContaining(['./locale', './visually-hidden']),
    )
    const index = read('packages/xui/src/index.ts')
    expect(index).toContain("from './locale/index.js'")
    expect(index).toContain("from './visually-hidden/visually-hidden.js'")
  })
})
