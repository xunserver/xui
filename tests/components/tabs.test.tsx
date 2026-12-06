// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
} from '../../packages/react/src/tabs/index.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

afterEach(() => {
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

function render(element: ReactElement): { container: HTMLDivElement; unmount: () => void } {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  return {
    container,
    unmount: () => {
      act(() => root.unmount())
      container.remove()
    },
  }
}

function activate(element: Element): void {
  act(() => {
    element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
  })
}

function tabs(container: HTMLDivElement): Element {
  const element = container.querySelector('.xui-tabs')
  if (element === null) throw new Error('tabs not rendered')
  return element
}

const panels = (children: ReactElement[]): ReactElement =>
  createElement(
    TabsRoot,
    null,
    createElement(
      TabsList,
      null,
      createElement(TabsTrigger, { value: 'one' }, 'One'),
      createElement(TabsTrigger, { value: 'two' }, 'Two'),
    ),
    ...children,
  )

describe('Tabs public parts', () => {
  it('exposes every part through the namespace', () => {
    for (const part of ['Root', 'List', 'Trigger', 'Content'] as const) {
      expect(Tabs[part], part).toBeTruthy()
    }
  })

  it('selects nothing without value or defaultValue', () => {
    const { container } = render(
      panels([
        createElement(TabsContent, { value: 'one' }, 'Panel one'),
        createElement(TabsContent, { value: 'two' }, 'Panel two'),
      ]),
    )
    for (const trigger of tabs(container).querySelectorAll('[role="tab"]')) {
      expect(trigger.getAttribute('data-state')).toBe('inactive')
      expect(trigger.getAttribute('aria-selected')).toBe('false')
    }
    for (const panel of tabs(container).querySelectorAll('[role="tabpanel"]')) {
      expect(panel.hasAttribute('hidden')).toBe(true)
    }
  })

  it('keeps inactive panels mounted but hidden and pairs ARIA in both states', () => {
    const { container } = render(
      panels([
        createElement(TabsContent, { value: 'one' }, 'Panel one'),
        createElement(TabsContent, { value: 'two' }, 'Panel two'),
      ]),
    )
    const triggers = tabs(container).querySelectorAll('[role="tab"]')
    const panelsEls = tabs(container).querySelectorAll('[role="tabpanel"]')
    expect(panelsEls.length).toBe(2)
    triggers.forEach((trigger, index) => {
      const panel = panelsEls[index]!
      expect(trigger.getAttribute('aria-controls')).toBe(panel.id)
      expect(panel.getAttribute('aria-labelledby')).toBe(trigger.id)
    })
  })

  it('preserves panel state across switches with an uncontrolled input', () => {
    const { container } = render(
      createElement(
        TabsRoot,
        { defaultValue: 'one' },
        createElement(
          TabsList,
          null,
          createElement(TabsTrigger, { value: 'one' }, 'One'),
          createElement(TabsTrigger, { value: 'two' }, 'Two'),
        ),
        createElement(
          TabsContent,
          { value: 'one' },
          createElement('input', { defaultValue: 'kept', 'aria-label': 'kept input' }),
        ),
        createElement(TabsContent, { value: 'two' }, 'Panel two'),
      ),
    )
    const input = container.querySelector('input') as HTMLInputElement
    activate(tabs(container).querySelectorAll('[role="tab"]')[1]!)
    expect(tabs(container).querySelectorAll('[role="tabpanel"]')[0]?.hasAttribute('hidden')).toBe(
      true,
    )
    activate(tabs(container).querySelectorAll('[role="tab"]')[0]!)
    expect(container.querySelector('input')).toBe(input)
    expect(input.value).toBe('kept')
  })

  it('reports string values through onValueChange', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      createElement(
        TabsRoot,
        { defaultValue: 'one', onValueChange },
        createElement(
          TabsList,
          null,
          createElement(TabsTrigger, { value: 'one' }, 'One'),
          createElement(TabsTrigger, { value: 'two' }, 'Two'),
        ),
        createElement(TabsContent, { value: 'one' }, 'Panel one'),
        createElement(TabsContent, { value: 'two' }, 'Panel two'),
      ),
    )
    activate(tabs(container).querySelectorAll('[role="tab"]')[1]!)
    expect(onValueChange).toHaveBeenCalledWith('two')
  })

  it('warns once per duplicated value in development', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      createElement(
        TabsRoot,
        null,
        createElement(
          TabsList,
          null,
          createElement(TabsTrigger, { value: 'dup' }, 'One'),
          createElement(TabsTrigger, { value: 'dup' }, 'Two'),
        ),
      ),
    )
    expect(spy.mock.calls.some((call) => String(call[0]).includes('duplicated'))).toBe(true)
  })

  it('warns for duplicated content values too', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      createElement(
        TabsRoot,
        null,
        createElement(
          TabsList,
          null,
          createElement(TabsTrigger, { value: 'dup' }, 'One'),
        ),
        createElement(TabsContent, { value: 'dup' }, 'Panel A'),
        createElement(TabsContent, { value: 'dup' }, 'Panel B'),
      ),
    )
    expect(spy.mock.calls.some((call) => String(call[0]).includes('duplicated'))).toBe(true)
  })

  it('selects nothing when defaultValue matches no rendered trigger', () => {
    const { container } = render(
      createElement(
        TabsRoot,
        { defaultValue: 'missing' },
        createElement(
          TabsList,
          null,
          createElement(TabsTrigger, { value: 'one' }, 'One'),
          createElement(TabsTrigger, { value: 'two' }, 'Two'),
        ),
        createElement(TabsContent, { value: 'one' }, 'Panel one'),
        createElement(TabsContent, { value: 'two' }, 'Panel two'),
      ),
    )
    for (const trigger of tabs(container).querySelectorAll('[role="tab"]')) {
      expect(trigger.getAttribute('data-state')).toBe('inactive')
    }
    for (const panel of tabs(container).querySelectorAll('[role="tabpanel"]')) {
      expect(panel.hasAttribute('hidden')).toBe(true)
    }
  })

  it('does not activate a disabled trigger', () => {
    const onValueChange = vi.fn()
    const { container } = render(
      createElement(
        TabsRoot,
        { defaultValue: 'one', onValueChange },
        createElement(
          TabsList,
          { wrapFocus: false },
          createElement(TabsTrigger, { value: 'one' }, 'One'),
          createElement(TabsTrigger, { value: 'two', disabled: true }, 'Two'),
        ),
        createElement(TabsContent, { value: 'one' }, 'Panel one'),
        createElement(TabsContent, { value: 'two' }, 'Panel two'),
      ),
    )
    const disabled = tabs(container).querySelectorAll('[role="tab"]')[1] as HTMLElement
    expect(disabled.hasAttribute('disabled')).toBe(true)
    activate(disabled)
    expect(onValueChange).not.toHaveBeenCalled()
  })
})
