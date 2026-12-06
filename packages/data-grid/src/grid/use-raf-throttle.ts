'use client'

import { useCallback, useEffect, useMemo, useRef } from 'react'

function requestFrame(callback: FrameRequestCallback): number {
  if (typeof requestAnimationFrame === 'function') return requestAnimationFrame(callback)
  return setTimeout(() => callback(Date.now()), 0) as unknown as number
}

function cancelFrame(handle: number): void {
  if (typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(handle)
    return
  }
  clearTimeout(handle as unknown as ReturnType<typeof setTimeout>)
}

export function useRafThrottle(callback: (value: number) => void): {
  schedule: (value: number) => void
  flush: () => void
  cancel: () => void
} {
  const callbackRef = useRef(callback)
  callbackRef.current = callback
  const frameRef = useRef<number | null>(null)
  const valueRef = useRef<number | null>(null)

  const cancel = useCallback(() => {
    if (frameRef.current !== null) {
      cancelFrame(frameRef.current)
      frameRef.current = null
    }
    valueRef.current = null
  }, [])

  const flush = useCallback(() => {
    if (valueRef.current === null) return
    const value = valueRef.current
    valueRef.current = null
    if (frameRef.current !== null) {
      cancelFrame(frameRef.current)
      frameRef.current = null
    }
    callbackRef.current(value)
  }, [])

  const schedule = useCallback((value: number) => {
    valueRef.current = value
    if (frameRef.current !== null) return
    frameRef.current = requestFrame(() => {
      frameRef.current = null
      const latest = valueRef.current
      valueRef.current = null
      if (latest !== null) callbackRef.current(latest)
    })
  }, [])

  useEffect(() => cancel, [cancel])

  return useMemo(() => ({ schedule, flush, cancel }), [schedule, flush, cancel])
}
