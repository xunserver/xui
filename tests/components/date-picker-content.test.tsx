// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DatePicker } from '../../packages/react/src/date-picker/index.ts'
import { LocaleProvider } from '../../packages/react/src/locale/index.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const captured = vi.hoisted(() => ({
  content: null as Record<string, unknown> | null,
}))

vi.mock('../../packages/react/src/popover/index.ts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../packages/react/src/popover/index.ts')>()
  const { createElement: h } = await import('react')
  return {
    ...actual,
    Popover: {
      ...actual.Popover,
      Content: (props: Record<string, unknown>) => {
        captured.content = props
        return h('div', { 'data-testid': 'popover-content-stub' })
      },
    },
  }
})

function render(element: ReactElement) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  return { container, unmount: () => { act(() => root.unmount()); container.remove() } }
}

afterEach(() => {
  document.body.replaceChildren()
  captured.content = null
})

describe('DatePicker.Content floating props', () => {
  it('forwards side, align, distance, alignmentOffset, keepInView, and viewportPadding', () => {
    const view = render(
      createElement(
        LocaleProvider,
        { locale: 'en' },
        createElement(
          DatePicker.Root,
          { today: '2026-03-05', defaultValue: '2026-03-05', defaultOpen: true },
          createElement(DatePicker.Input),
          createElement(DatePicker.Content, {
            side: 'top',
            align: 'end',
            distance: 12,
            alignmentOffset: 3,
            keepInView: false,
            viewportPadding: 20,
            'data-testid': 'custom-content',
          }),
        ),
      ),
    )

    expect(captured.content).not.toBeNull()
    expect(captured.content).toMatchObject({
      side: 'top',
      align: 'end',
      distance: 12,
      alignmentOffset: 3,
      keepInView: false,
      viewportPadding: 20,
      'data-testid': 'custom-content',
      className: 'xui-date-picker-content',
    })
    view.unmount()
  })
})
