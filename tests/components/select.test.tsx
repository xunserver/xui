// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { Select } from '../../packages/react/src/select/index.ts'
import { render } from './test-helpers.tsx'

afterEach(() => {
  document.body.replaceChildren()
})

describe('Select', () => {
  it('exposes exactly the five documented shallow parts', () => {
    expect(Object.keys(Select).sort()).toEqual(['Content', 'Item', 'Root', 'Trigger', 'Value'])
  })

  it('renders a native trigger with the closed value and no content', () => {
    const view = render(
      createElement(
        Select.Root,
        { defaultValue: 'aapl' },
        createElement(
          Select.Trigger,
          { 'aria-label': 'Symbol', 'data-testid': 'select-trigger' },
          createElement(Select.Value, { placeholder: 'Choose a symbol' }),
        ),
        createElement(
          Select.Content,
          null,
          createElement(Select.Item, { value: 'aapl', textValue: 'Apple' }, 'Apple'),
        ),
      ),
    )
    const trigger = view.container.querySelector('.xui-select-trigger')!
    expect(trigger.tagName).toBe('BUTTON')
    expect(trigger.getAttribute('type')).toBe('button')
    expect(trigger.getAttribute('role')).toBe('combobox')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(view.container.querySelector('.xui-select-content')).toBeNull()
    view.unmount()
  })

  it('shows the placeholder when no value is selected', () => {
    const view = render(
      createElement(
        Select.Root,
        null,
        createElement(
          Select.Trigger,
          { 'aria-label': 'Symbol' },
          createElement(Select.Value, { placeholder: 'Choose a symbol' }),
        ),
      ),
    )
    expect(view.container.querySelector('.xui-select-value')!.textContent).toBe(
      'Choose a symbol',
    )
    view.unmount()
  })

  it('accepts separate value and open state pairs', () => {
    const view = render(
      createElement(
        Select.Root,
        {
          value: 'aapl',
          onValueChange: () => undefined,
          open: false,
          onOpenChange: () => undefined,
        },
        createElement(
          Select.Trigger,
          { 'aria-label': 'Symbol' },
          createElement(Select.Value, null),
        ),
      ),
    )
    expect(view.container.querySelector('.xui-select-trigger')).not.toBeNull()
    view.unmount()
  })
})
