// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { Popover } from '../../packages/react/src/popover/popover.tsx'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

afterEach(() => {
  document.body.replaceChildren()
})

describe('Popover public parts', () => {
  it('exposes shallow namespaced parts and a native trigger', () => {
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)
    act(() =>
      root.render(
        createElement(
          Popover.Root,
          null,
          createElement(Popover.Trigger, null, 'Open'),
          createElement(Popover.Content, { 'aria-label': 'Help' }, 'Content'),
        ),
      ),
    )
    const trigger = container.querySelector('.xui-popover-trigger')!
    expect(trigger.tagName).toBe('BUTTON')
    expect(trigger.getAttribute('type')).toBe('button')
    expect(container.querySelector('.xui-popover-content')).toBeNull()
    act(() => root.unmount())
  })
})
