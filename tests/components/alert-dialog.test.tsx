// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogBody,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../../packages/react/src/alert-dialog/index.ts'
import { Button } from '../../packages/react/src/button/index.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

if (!('ResizeObserver' in globalThis)) {
  class ResizeObserverStub {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  }
  ;(globalThis as { ResizeObserver?: unknown }).ResizeObserver = ResizeObserverStub
}

const unmounters: Array<() => void> = []

afterEach(() => {
  for (const unmount of unmounters.splice(0)) unmount()
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

function render(element: ReactElement): HTMLDivElement {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  unmounters.push(() => act(() => root.unmount()))
  return container
}

function dialog(): Element {
  const element = document.querySelector('[role="alertdialog"]')
  if (element === null) throw new Error('alert dialog not rendered')
  return element
}

describe('AlertDialog public parts', () => {
  it('exposes every part through the namespace and has no Close part', () => {
    for (const part of [
      'Root',
      'Trigger',
      'Content',
      'Header',
      'Body',
      'Footer',
      'Title',
      'Description',
      'Action',
      'Cancel',
    ] as const) {
      expect(AlertDialog[part], part).toBeTruthy()
    }
    expect((AlertDialog as Record<string, unknown>).Close).toBeUndefined()
  })

  it('renders a modal alertdialog with title and description', () => {
    render(
      createElement(
        AlertDialogRoot,
        { defaultOpen: true },
        createElement(AlertDialogTrigger, null, 'Delete'),
        createElement(
          AlertDialogContent,
          null,
          createElement(
            AlertDialogHeader,
            null,
            createElement(AlertDialogTitle, null, 'Delete trade?'),
            createElement(AlertDialogDescription, null, 'This cannot be undone.'),
          ),
          createElement(AlertDialogBody, null, 'Body'),
        ),
      ),
    )
    const content = dialog()
    expect(content.getAttribute('aria-modal')).toBe('true')
    expect(content.querySelector('.xui-alert-dialog-title')?.textContent).toBe('Delete trade?')
    expect(content.querySelector('.xui-alert-dialog-description')?.textContent).toBe(
      'This cannot be undone.',
    )
    expect(document.querySelector('.xui-alert-dialog-overlay')).not.toBeNull()
  })

  it('orders Cancel before Action and never renders a corner close affordance', () => {
    render(
      createElement(
        AlertDialogRoot,
        { defaultOpen: true },
        createElement(
          AlertDialogContent,
          null,
          createElement(AlertDialogHeader, null, createElement(AlertDialogTitle, null, 'Delete')),
          createElement(
            AlertDialogFooter,
            null,
            createElement(AlertDialogCancel, null, 'Cancel'),
            createElement(AlertDialogAction, null, 'Delete'),
          ),
        ),
      ),
    )
    const content = dialog()
    const cancel = content.querySelector('.xui-alert-dialog-cancel')!
    const action = content.querySelector('.xui-alert-dialog-action')!
    expect(
      cancel.compareDocumentPosition(action) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(content.querySelector('[aria-label="Close"]')).toBeNull()
    expect(content.querySelector('.xui-alert-dialog-close')).toBeNull()
  })

  it('composes a Button into Action and Cancel while keeping the decision classes', () => {
    render(
      createElement(
        AlertDialogRoot,
        { defaultOpen: true },
        createElement(
          AlertDialogContent,
          null,
          createElement(AlertDialogHeader, null, createElement(AlertDialogTitle, null, 'Delete')),
          createElement(
            AlertDialogFooter,
            null,
            createElement(
              AlertDialogCancel,
              { render: createElement(Button, { variant: 'ghost' }) },
              'Cancel',
            ),
            createElement(
              AlertDialogAction,
              { render: createElement(Button, { variant: 'danger' }) },
              'Delete',
            ),
          ),
        ),
      ),
    )
    const action = dialog().querySelector('.xui-alert-dialog-action')!
    const cancel = dialog().querySelector('.xui-alert-dialog-cancel')!
    expect(action.classList.contains('xui-button')).toBe(true)
    expect(action.getAttribute('data-variant')).toBe('danger')
    expect(cancel.classList.contains('xui-button')).toBe(true)
    expect(cancel.getAttribute('data-variant')).toBe('ghost')
  })

  it('notifies onDismiss with the escape reason', () => {
    const onDismiss = vi.fn()
    render(
      createElement(
        AlertDialogRoot,
        { defaultOpen: true },
        createElement(
          AlertDialogContent,
          { onDismiss },
          createElement(AlertDialogHeader, null, createElement(AlertDialogTitle, null, 'Delete')),
        ),
      ),
    )
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(onDismiss).toHaveBeenCalledWith('escape')
  })
})
