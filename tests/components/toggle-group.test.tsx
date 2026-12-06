// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ToggleGroup } from '../../packages/react/src/toggle-group/toggle-group.tsx'
import { click, render } from './test-helpers.tsx'

afterEach(() => {
  document.body.replaceChildren()
})

describe('ToggleGroup', () => {
  it('owns a single string value', () => {
    const onValueChange = vi.fn()
    const view = render(
      createElement(
        ToggleGroup.Root,
        { type: 'single', defaultValue: 'left', onValueChange },
        createElement(ToggleGroup.Item, { value: 'left' }, 'Left'),
        createElement(ToggleGroup.Item, { value: 'center' }, 'Center'),
      ),
    )
    const items = [...view.container.querySelectorAll('.xui-toggle-group-item')]
    expect(view.container.querySelector('.xui-toggle-group')).not.toBeNull()
    expect(items[0]!.getAttribute('role')).toBe('radio')
    expect(items[0]!.getAttribute('aria-checked')).toBe('true')
    expect(items[1]!.getAttribute('aria-checked')).toBe('false')

    click(items[1]!)
    expect(onValueChange).toHaveBeenCalledWith('center')
    expect(items[1]!.getAttribute('aria-checked')).toBe('true')
    expect(items[0]!.getAttribute('aria-checked')).toBe('false')
    view.unmount()
  })

  it('owns a multiple string array value', () => {
    const onValueChange = vi.fn()
    const view = render(
      createElement(
        ToggleGroup.Root,
        { type: 'multiple', defaultValue: ['bold'], onValueChange },
        createElement(ToggleGroup.Item, { value: 'bold' }, 'Bold'),
        createElement(ToggleGroup.Item, { value: 'italic' }, 'Italic'),
      ),
    )
    const items = [...view.container.querySelectorAll('.xui-toggle-group-item')]
    expect(items[0]!.getAttribute('aria-pressed')).toBe('true')

    click(items[1]!)
    expect(onValueChange).toHaveBeenCalledWith(['bold', 'italic'])
    expect(items[1]!.getAttribute('aria-pressed')).toBe('true')
    view.unmount()
  })

  it('supports vertical orientation and item variants', () => {
    const view = render(
      createElement(
        ToggleGroup.Root,
        { type: 'single', orientation: 'vertical', defaultValue: 'a' },
        createElement(ToggleGroup.Item, { value: 'a', variant: 'primary', size: 'sm' }, 'A'),
      ),
    )
    const group = view.container.querySelector('.xui-toggle-group')!
    const item = view.container.querySelector('.xui-toggle-group-item')!
    expect(group.getAttribute('data-orientation')).toBe('vertical')
    expect(item.getAttribute('data-variant')).toBe('primary')
    expect(item.getAttribute('data-size')).toBe('sm')
    view.unmount()
  })
})
