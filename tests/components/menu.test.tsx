// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuRoot,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '../../packages/react/src/dropdown-menu/index.ts'
import { ContextMenu } from '../../packages/react/src/context-menu/index.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

if (!('ResizeObserver' in globalThis)) {
  class ResizeObserverStub {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  }
  ;(globalThis as { ResizeObserver?: unknown }).ResizeObserver = ResizeObserverStub
}

afterEach(() => {
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

function render(element: ReactElement): HTMLDivElement {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  return container
}

function menu(): Element {
  const element = document.querySelector('[role="menu"]')
  if (element === null) throw new Error('menu not rendered')
  return element
}

describe('DropdownMenu public parts', () => {
  it('exposes every part through the namespace', () => {
    for (const part of [
      'Root',
      'Trigger',
      'Content',
      'Group',
      'Label',
      'Item',
      'CheckboxItem',
      'RadioGroup',
      'RadioItem',
      'Separator',
      'Sub',
      'SubTrigger',
      'SubContent',
    ] as const) {
      expect(DropdownMenu[part], part).toBeTruthy()
    }
  })

  it('renders an open menu with menuitems', () => {
    render(
      createElement(
        DropdownMenuRoot,
        { defaultOpen: true },
        createElement(DropdownMenuTrigger, null, 'Open'),
        createElement(
          DropdownMenuContent,
          null,
          createElement(DropdownMenuItem, null, 'Settings'),
          createElement(DropdownMenuItem, null, 'Sign out'),
        ),
      ),
    )
    const content = menu()
    expect(content.classList.contains('xui-menu-content')).toBe(true)
    expect(content.querySelectorAll('[role="menuitem"]').length).toBe(2)
  })

  it('composes render into an anchor item with the documented class', () => {
    render(
      createElement(
        DropdownMenuRoot,
        { defaultOpen: true },
        createElement(
          DropdownMenuContent,
          null,
          createElement(
            DropdownMenuItem,
            { render: createElement('a', { href: '#settings' }) },
            'Settings',
          ),
        ),
      ),
    )
    const item = menu().querySelector('[role="menuitem"]')!
    expect(item.tagName).toBe('A')
    expect(item.getAttribute('href')).toBe('#settings')
    expect(item.classList.contains('xui-menu-item')).toBe(true)
    expect(item.hasAttribute('type')).toBe(false)
    expect(item.textContent).toBe('Settings')
  })

  it('fires onActivate and keeps the menu open with closeOnSelect=false', () => {
    const onActivate = vi.fn()
    render(
      createElement(
        DropdownMenuRoot,
        { defaultOpen: true },
        createElement(
          DropdownMenuContent,
          null,
          createElement(DropdownMenuItem, { closeOnSelect: false, onActivate }, 'Stay'),
        ),
      ),
    )
    act(() => (menu().querySelector('[role="menuitem"]') as HTMLElement).click())
    expect(onActivate).toHaveBeenCalledTimes(1)
    expect(document.querySelector('[role="menu"]')).not.toBeNull()
  })

  it('never activates a disabled item', () => {
    const onActivate = vi.fn()
    render(
      createElement(
        DropdownMenuRoot,
        { defaultOpen: true },
        createElement(
          DropdownMenuContent,
          null,
          createElement(DropdownMenuItem, { disabled: true, onActivate }, 'Disabled'),
        ),
      ),
    )
    act(() => (menu().querySelector('[role="menuitem"]') as HTMLElement).click())
    expect(onActivate).not.toHaveBeenCalled()
  })

  it('renders a checkbox item with an indicator and toggles aria-checked', () => {
    render(
      createElement(
        DropdownMenuRoot,
        { defaultOpen: true },
        createElement(
          DropdownMenuContent,
          null,
          createElement(DropdownMenuCheckboxItem, { defaultChecked: true }, 'Grid'),
        ),
      ),
    )
    const item = menu().querySelector('[role="menuitemcheckbox"]')!
    expect(item.getAttribute('aria-checked')).toBe('true')
    expect(item.querySelector('.xui-menu-item-indicator')).not.toBeNull()
    act(() => (item as HTMLElement).click())
    expect(item.getAttribute('aria-checked')).toBe('false')
  })

  it('renders radio items with a checked state', () => {
    render(
      createElement(
        DropdownMenuRoot,
        { defaultOpen: true },
        createElement(
          DropdownMenuContent,
          null,
          createElement(
            DropdownMenuRadioGroup,
            { defaultValue: 'light', wrapFocus: false },
            createElement(DropdownMenuRadioItem, { value: 'light' }, 'Light'),
            createElement(DropdownMenuRadioItem, { value: 'dark' }, 'Dark'),
          ),
        ),
      ),
    )
    const items = menu().querySelectorAll('[role="menuitemradio"]')
    expect(items.length).toBe(2)
    expect(items[0]?.getAttribute('data-state')).toBe('checked')
    expect(items[1]?.getAttribute('data-state')).toBe('unchecked')
  })

  it('renders a sub trigger with aria-haspopup and a chevron', () => {
    render(
      createElement(
        DropdownMenuRoot,
        { defaultOpen: true },
        createElement(
          DropdownMenuContent,
          null,
          createElement(
            DropdownMenuSub,
            null,
            createElement(DropdownMenuSubTrigger, null, 'More'),
            createElement(DropdownMenuSubContent, null, createElement(DropdownMenuItem, null, 'Nested')),
          ),
        ),
      ),
    )
    const trigger = document.querySelector('[aria-haspopup="menu"]')!
    expect(trigger).not.toBeNull()
    expect(trigger.querySelector('svg')).not.toBeNull()
  })
})

describe('ContextMenu public parts', () => {
  it('exposes every part through the namespace', () => {
    for (const part of [
      'Root',
      'Trigger',
      'Content',
      'Item',
      'CheckboxItem',
      'RadioGroup',
      'RadioItem',
      'Sub',
      'SubTrigger',
      'SubContent',
    ] as const) {
      expect(ContextMenu[part], part).toBeTruthy()
    }
  })

  it('renders an open menu at the pointer with menuitems', () => {
    render(
      createElement(
        ContextMenu.Root,
        { defaultOpen: true },
        createElement(ContextMenu.Trigger, { 'data-testid': 'region' }, 'Right-click region'),
        createElement(
          ContextMenu.Content,
          null,
          createElement(ContextMenu.Item, null, 'Copy'),
        ),
      ),
    )
    const content = menu()
    expect(content.classList.contains('xui-menu-content')).toBe(true)
    expect(content.querySelectorAll('[role="menuitem"]').length).toBe(1)
  })

  it('composes render into an anchor item', () => {
    render(
      createElement(
        ContextMenu.Root,
        { defaultOpen: true },
        createElement(
          ContextMenu.Content,
          null,
          createElement(ContextMenu.Item, { render: createElement('a', { href: '#copy' }) }, 'Copy'),
        ),
      ),
    )
    const item = menu().querySelector('[role="menuitem"]')!
    expect(item.tagName).toBe('A')
    expect(item.getAttribute('href')).toBe('#copy')
    expect(item.classList.contains('xui-menu-item')).toBe(true)
  })
})
