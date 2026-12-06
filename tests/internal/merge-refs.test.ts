import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { mergeRefs } from '../../packages/react/src/internal/composition/merge-refs.ts'

describe('mergeRefs', () => {
  it('assigns the node to object and callback refs and clears them on cleanup', () => {
    const objectRef = createRef<HTMLButtonElement>()
    const callbackRef = vi.fn()
    const merged = mergeRefs(objectRef, callbackRef)
    const node = {} as HTMLButtonElement

    const cleanup = merged(node)
    expect(objectRef.current).toBe(node)
    expect(callbackRef).toHaveBeenCalledWith(node)

    if (typeof cleanup === 'function') cleanup()
    expect(objectRef.current).toBeNull()
  })

  it('uses a React 19 cleanup returned by a callback ref instead of calling it with null', () => {
    const cleanup = vi.fn()
    const callbackRef = vi.fn(() => cleanup)
    const merged = mergeRefs(callbackRef)
    const node = {} as HTMLButtonElement

    const mergedCleanup = merged(node)
    expect(callbackRef).toHaveBeenCalledWith(node)
    if (typeof mergedCleanup === 'function') mergedCleanup()
    expect(cleanup).toHaveBeenCalledTimes(1)
    expect(callbackRef).toHaveBeenCalledTimes(1)
  })

  it('ignores undefined refs', () => {
    const objectRef = createRef<HTMLDivElement>()
    const merged = mergeRefs(undefined, objectRef)
    const node = {} as HTMLDivElement
    merged(node)
    expect(objectRef.current).toBe(node)
  })
})
