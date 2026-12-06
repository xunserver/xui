// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionIndicator,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger,
} from '../../packages/react/src/accordion/index.ts'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
} from '../../packages/react/src/collapsible/index.ts'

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

function items(
  mode: 'single' | 'multiple',
  extra: Record<string, unknown>,
  disabledItem?: boolean,
  onValueChange?: (value: string | string[]) => void,
): ReactElement {
  const rootProps: Record<string, unknown> = { selectionMode: mode, ...extra }
  if (onValueChange !== undefined) rootProps.onValueChange = onValueChange
  return createElement(
    AccordionRoot as (props: Record<string, unknown>) => ReactElement,
    rootProps,
    createElement(
      AccordionItem,
      { value: 'a', ...(disabledItem ? { disabled: true } : {}) },
      createElement(
        AccordionHeader,
        null,
        createElement(
          AccordionTrigger,
          null,
          'Alpha',
          createElement(AccordionIndicator, null),
        ),
      ),
      createElement(AccordionContent, null, 'Alpha content'),
    ),
    createElement(
      AccordionItem,
      { value: 'b' },
      createElement(
        AccordionHeader,
        null,
        createElement(AccordionTrigger, null, 'Beta'),
      ),
      createElement(AccordionContent, null, 'Beta content'),
    ),
  )
}

function triggers(container: HTMLDivElement): NodeListOf<HTMLElement> {
  return container.querySelectorAll('.xui-accordion-trigger')
}

describe('Accordion public parts', () => {
  it('exposes every part through the namespace', () => {
    for (const part of ['Root', 'Item', 'Header', 'Trigger', 'Indicator', 'Content'] as const) {
      expect(Accordion[part], part).toBeTruthy()
    }
  })

  it('single mode keeps only one open item', () => {
    const { container } = render(items('single', { defaultValue: 'a' }))
    expect(triggers(container)[0]?.getAttribute('aria-expanded')).toBe('true')
    act(() => triggers(container)[1]?.click())
    expect(triggers(container)[0]?.getAttribute('aria-expanded')).toBe('false')
    expect(triggers(container)[1]?.getAttribute('aria-expanded')).toBe('true')
    const contents = container.querySelectorAll('.xui-accordion-content')
    expect(contents[0]?.hasAttribute('hidden')).toBe(true)
    expect(contents[1]?.hasAttribute('hidden')).toBe(false)
  })

  it('multiple mode keeps both items open', () => {
    const { container } = render(items('multiple', { defaultValue: ['a', 'b'] }))
    expect(triggers(container)[0]?.getAttribute('aria-expanded')).toBe('true')
    expect(triggers(container)[1]?.getAttribute('aria-expanded')).toBe('true')
    const contents = container.querySelectorAll('.xui-accordion-content')
    expect(contents[0]?.hasAttribute('hidden')).toBe(false)
    expect(contents[1]?.hasAttribute('hidden')).toBe(false)
  })

  it('allowCollapse lets the single open item close', () => {
    const { container } = render(items('single', { defaultValue: 'a', allowCollapse: true }))
    act(() => triggers(container)[0]?.click())
    expect(triggers(container)[0]?.getAttribute('aria-expanded')).toBe('false')
    expect(container.querySelector('.xui-accordion-content')?.hasAttribute('hidden')).toBe(true)
  })

  it('reports value shapes that follow selectionMode', () => {
    const single = vi.fn()
    const { container: singleContainer } = render(
      items('single', { defaultValue: 'a' }, false, single),
    )
    act(() => triggers(singleContainer)[1]?.click())
    expect(single).toHaveBeenCalledWith('b')

    const multiple = vi.fn()
    const { container: multipleContainer } = render(
      items('multiple', { defaultValue: ['a'] }, false, multiple),
    )
    act(() => triggers(multipleContainer)[1]?.click())
    expect(multiple).toHaveBeenCalledWith(['a', 'b'])
  })

  it('warns once per duplicated value in development', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      createElement(
        AccordionRoot as (props: Record<string, unknown>) => ReactElement,
        { selectionMode: 'single' },
        createElement(AccordionItem, { value: 'dup' }, 'One'),
        createElement(AccordionItem, { value: 'dup' }, 'Two'),
      ),
    )
    expect(spy.mock.calls.some((call) => String(call[0]).includes('duplicated'))).toBe(true)
  })

  it('does not open a disabled item', () => {
    const { container } = render(items('single', {}, true))
    const trigger = triggers(container)[0] as HTMLElement
    expect(trigger.hasAttribute('disabled')).toBe(true)
    act(() => trigger.click())
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
  })
})

describe('Collapsible public parts', () => {
  it('exposes every part through the namespace', () => {
    for (const part of ['Root', 'Trigger', 'Indicator', 'Content'] as const) {
      expect(Collapsible[part], part).toBeTruthy()
    }
  })

  it('toggles content and reflects aria-expanded', () => {
    const { container } = render(
      createElement(
        CollapsibleRoot,
        null,
        createElement(CollapsibleTrigger, null, 'Details'),
        createElement(CollapsibleContent, null, 'More'),
      ),
    )
    const trigger = container.querySelector('.xui-collapsible-trigger') as HTMLElement
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(container.querySelector('.xui-collapsible-content')?.hasAttribute('hidden')).toBe(true)
    act(() => trigger.click())
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    const openContent = container.querySelector('.xui-collapsible-content')
    expect(openContent?.hasAttribute('hidden')).toBe(false)
    expect(openContent?.textContent).toBe('More')
  })

  it('keeps content mounted but hidden when keepMounted is set', () => {
    const { container } = render(
      createElement(
        CollapsibleRoot,
        null,
        createElement(CollapsibleTrigger, null, 'Details'),
        createElement(CollapsibleContent, { keepMounted: true }, 'More'),
      ),
    )
    const content = container.querySelector('.xui-collapsible-content')
    expect(content).not.toBeNull()
    expect(content?.hasAttribute('hidden')).toBe(true)
    expect(content?.getAttribute('data-state')).toBe('closed')
    expect(content?.textContent).toBe('More')
  })

  it('does not toggle when the root is disabled', () => {
    const { container } = render(
      createElement(
        CollapsibleRoot,
        { disabled: true },
        createElement(CollapsibleTrigger, null, 'Details'),
        createElement(CollapsibleContent, null, 'More'),
      ),
    )
    const trigger = container.querySelector('.xui-collapsible-trigger') as HTMLElement
    expect(trigger.hasAttribute('disabled')).toBe(true)
    act(() => trigger.click())
    expect(container.querySelector('.xui-collapsible-content')?.hasAttribute('hidden')).toBe(true)
  })
})
