import type { Ref, RefCallback } from 'react'

type MutableRef<T> = { current: T | null }

export function mergeRefs<T>(...refs: Array<Ref<T> | undefined>): RefCallback<T> {
  let cleanups: Array<() => void> = []

  return (node) => {
    for (const cleanup of cleanups) cleanup()
    cleanups = []

    for (const ref of refs) {
      if (ref === undefined || ref === null) continue
      if (typeof ref === 'function') {
        const maybeCleanup = ref(node)
        cleanups.push(typeof maybeCleanup === 'function' ? maybeCleanup : () => ref(null))
        continue
      }
      ;(ref as MutableRef<T>).current = node
      cleanups.push(() => {
        ;(ref as MutableRef<T>).current = null
      })
    }

    if (cleanups.length === 0) return undefined
    return () => {
      for (const cleanup of cleanups) cleanup()
      cleanups = []
    }
  }
}
