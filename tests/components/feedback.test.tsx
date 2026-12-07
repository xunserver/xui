// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertRoot,
  AlertTitle,
} from '../../packages/react/src/alert/index.ts'
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateRoot,
  EmptyStateTitle,
} from '../../packages/react/src/empty-state/index.ts'
import { Progress } from '../../packages/react/src/progress/index.ts'
import { Skeleton } from '../../packages/react/src/skeleton/index.ts'
import { Spinner } from '../../packages/react/src/spinner/index.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const unmounters: Array<() => void> = []

afterEach(() => {
  for (const unmount of unmounters.splice(0)) unmount()
  document.body.replaceChildren()
})

function render(element: ReactElement): HTMLDivElement {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(element))
  unmounters.push(() => act(() => root.unmount()))
  return container
}

describe('Alert', () => {
  it('exposes parts and renders a toned alert region', () => {
    const container = render(
      createElement(
        AlertRoot,
        { tone: 'danger' },
        createElement(AlertTitle, null, 'Delete failed'),
        createElement(AlertDescription, null, 'Try again.'),
        createElement(AlertAction, null, 'Retry'),
      ),
    )
    expect(Alert.Root).toBe(AlertRoot)
    const root = container.querySelector('.xui-alert')!
    expect(root.getAttribute('role')).toBe('alert')
    expect(root.getAttribute('data-tone')).toBe('danger')
    expect(container.querySelector('.xui-alert-title')?.textContent).toBe('Delete failed')
    expect(container.querySelector('.xui-alert-description')?.textContent).toBe('Try again.')
    expect(container.querySelector('.xui-alert-action')?.textContent).toBe('Retry')
  })
})

describe('Alert roles', () => {
  it('uses status for non-danger tones and alert for danger', () => {
    const info = render(createElement(AlertRoot, { tone: 'info' }, 'Info'))
    expect(info.querySelector('.xui-alert')?.getAttribute('role')).toBe('status')
    const danger = render(createElement(AlertRoot, { tone: 'danger' }, 'Danger'))
    expect(danger.querySelector('.xui-alert')?.getAttribute('role')).toBe('alert')
  })
})

describe('Progress', () => {
  it('renders a native progress with determinate and indeterminate states', () => {
    const determinate = render(createElement(Progress, { value: 40, max: 100, label: 'Loading' }))
    const progress = determinate.querySelector('progress')!
    expect(progress.className).toContain('xui-progress')
    expect(progress.getAttribute('data-state')).toBe('determinate')
    expect(progress.getAttribute('aria-label')).toBe('Loading')

    const indeterminate = render(createElement(Progress, { label: 'Loading' }))
    expect(indeterminate.querySelector('progress')?.getAttribute('data-state')).toBe(
      'indeterminate',
    )
  })
})

describe('Spinner and Skeleton', () => {
  it('renders an accessible spinner', () => {
    const container = render(createElement(Spinner, { size: 'lg', label: 'Fetching' }))
    const spinner = container.querySelector('.xui-spinner')!
    expect(spinner.getAttribute('role')).toBe('status')
    expect(spinner.getAttribute('aria-label')).toBe('Fetching')
    expect(spinner.getAttribute('data-size')).toBe('lg')
    expect(spinner.querySelector('.xui-spinner-indicator')?.getAttribute('aria-hidden')).toBe(
      'true',
    )
  })

  it('renders a decorative skeleton by default', () => {
    const container = render(createElement(Skeleton, { shape: 'circle' }))
    const skeleton = container.querySelector('.xui-skeleton')!
    expect(skeleton.getAttribute('data-shape')).toBe('circle')
    expect(skeleton.getAttribute('aria-hidden')).toBe('true')
  })
})

describe('EmptyState', () => {
  it('exposes parts and renders the structure', () => {
    const container = render(
      createElement(
        EmptyStateRoot,
        null,
        createElement(EmptyStateTitle, null, 'No positions'),
        createElement(EmptyStateDescription, null, 'Open a position to begin.'),
        createElement(EmptyStateActions, null, 'Refresh'),
      ),
    )
    expect(EmptyState.Root).toBe(EmptyStateRoot)
    expect(container.querySelector('.xui-empty-state-title')?.textContent).toBe('No positions')
    expect(container.querySelector('.xui-empty-state-description')?.textContent).toBe(
      'Open a position to begin.',
    )
    expect(container.querySelector('.xui-empty-state-actions')?.textContent).toBe('Refresh')
  })
})
