import { createElement, createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { mergeProps } from '../../packages/react/src/internal/composition/merge-props.ts'
import { composeRender } from '../../packages/react/src/internal/composition/render.tsx'

describe('mergeProps', () => {
  it('lets the later argument win scalars while chaining events and merging class/style', () => {
    const order: string[] = []
    const merged = mergeProps(
      {
        id: 'base',
        className: 'base-class',
        style: { color: 'red', margin: 0 },
        onClick: () => order.push('base'),
        'aria-label': 'base label',
      },
      {
        id: 'override',
        className: 'override-class',
        style: { margin: 1, padding: 2 },
        onClick: () => order.push('override'),
        'aria-expanded': true,
      },
    )

    expect(merged.id).toBe('override')
    expect(merged.className).toBe('base-class override-class')
    expect(merged.style).toEqual({ color: 'red', margin: 1, padding: 2 })
    expect(merged['aria-label']).toBe('base label')
    expect(merged['aria-expanded']).toBe(true)

    merged.onClick()
    expect(order).toEqual(['base', 'override'])
  })

  it('preserves ARIA keys that exist on only one side', () => {
    const merged = mergeProps(
      { 'aria-describedby': 'description' },
      { 'aria-labelledby': 'label' },
    )
    expect(merged).toEqual({
      'aria-describedby': 'description',
      'aria-labelledby': 'label',
    })
  })
})

describe('composeRender', () => {
  it('clones the render element and merges XUI props, handlers, styles, and ARIA', () => {
    const renderHandler = vi.fn()
    const ownHandler = vi.fn()
    const render = createElement('a', {
      href: '/orders',
      className: 'link',
      style: { color: 'blue' },
      onClick: renderHandler,
      'aria-label': 'render label',
    })
    const element = composeRender(render, {
      className: 'xui-button',
      style: { margin: 4 },
      onClick: ownHandler,
      'aria-expanded': true,
      children: 'Orders',
    })

    expect(element).not.toBeNull()
    expect(element!.type).toBe('a')
    expect(element!.props).toMatchObject({
      href: '/orders',
      className: 'link xui-button',
      style: { color: 'blue', margin: 4 },
      'aria-label': 'render label',
      'aria-expanded': true,
      children: 'Orders',
    })
    ;(element!.props.onClick as (event: { type: string }) => void)({ type: 'click' })
    expect(renderHandler).toHaveBeenCalledTimes(1)
    expect(ownHandler).toHaveBeenCalledTimes(1)
  })

  it('lets the XUI component win conflicting ARIA and children', () => {
    const element = composeRender(
      createElement('a', { 'aria-label': 'render', children: 'render child' }),
      { 'aria-label': 'xui', children: 'xui child' },
    )
    expect(element!.props['aria-label']).toBe('xui')
    expect(element!.props.children).toBe('xui child')
  })

  it('merges the render element ref with the XUI ref', () => {
    const renderRef = createRef<HTMLAnchorElement>()
    const ownRef = createRef<HTMLAnchorElement>()
    const element = composeRender(createElement('a', { ref: renderRef }), {}, ownRef)
    const node = {} as HTMLAnchorElement

    ;(element!.props.ref as (node: HTMLAnchorElement) => void)(node)
    expect(renderRef.current).toBe(node)
    expect(ownRef.current).toBe(node)
  })

  it('returns null when no render element is supplied', () => {
    expect(composeRender(undefined, {})).toBeNull()
  })
})
