// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { examples } from '../../apps/docs/src/generated/examples.tsx'
import { ExampleProviders } from '../../apps/docs/src/components/ExampleProviders.tsx'

declare global {
  // eslint-disable-next-line no-var
  var IS_REACT_ACT_ENVIRONMENT: boolean
}

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.IS_REACT_ACT_ENVIRONMENT = true
if (globalThis.ResizeObserver === undefined) {
  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver
}
if (window.matchMedia === undefined) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia
}
if (Element.prototype.scrollTo === undefined) {
  Element.prototype.scrollTo = () => {}
}

const entries = Object.entries(examples)
let consoleErrors: string[] = []
let errorSpy: ReturnType<typeof vi.spyOn> | null = null

beforeEach(() => {
  consoleErrors = []
  errorSpy = vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
    consoleErrors.push(args.map((value) => String(value)).join(' '))
  })
})

afterEach(() => {
  errorSpy?.mockRestore()
  document.body.innerHTML = ''
})

describe('docs examples', () => {
  it('registers an example for every component fragment', () => {
    expect(entries.length).toBeGreaterThanOrEqual(45)
    expect(entries.map(([key]) => key)).toContain('button/basic')
    expect(entries.map(([key]) => key)).toContain('data-grid/realtime')
  })

  for (const [key, Example] of entries) {
    const [slug, id] = key.split('/') as [string, string]
    it(`mounts ${key}`, async () => {
      const container = document.createElement('div')
      document.body.append(container)
      const root = createRoot(container)
      await act(async () => {
        root.render(
          <ExampleProviders>
            <Example />
          </ExampleProviders>,
        )
      })

      const exampleRoot = container.querySelector(`[data-testid="example-${slug}-${id}"]`)
      expect(exampleRoot, key).not.toBeNull()
      expect(exampleRoot?.querySelector('[class*="xui-"]'), `${key} documents a class`).not.toBeNull()
      expect(consoleErrors, `${key} console errors`).toEqual([])

      await act(async () => {
        root.unmount()
      })
      container.remove()
    })
  }
})
