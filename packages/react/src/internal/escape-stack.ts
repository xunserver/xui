'use client'

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react'

/*
 * XUI-owned Escape ownership stack.
 *
 * Radix's DismissableLayer decides who owns Escape from `isHighestLayer`
 * captured in an effect, so a lower layer can keep its document keydown
 * listener for a commit after a nested layer opens. During that window one
 * Escape reaches both layers and both dismiss. Layers register here in a
 * layout effect. A layer that is in the stack but not on top prevents the
 * engine's dismissal and closes the top layer itself, so only the top layer
 * closes. A layer that is no longer in the stack (Radix already closed it for
 * this Escape) never closes a lower layer.
 *
 * Stack membership, not creation order, decides ownership: an overlay may be
 * created before another one and opened after it.
 */
declare const process: { versions?: { node?: string } } | undefined

const useIsomorphicLayoutEffect =
  typeof process !== 'undefined' && process.versions?.node !== undefined
    ? useEffect
    : useLayoutEffect

interface EscapeLayer {
  readonly id: symbol
  readonly close: () => void
}

const escapeLayers: EscapeLayer[] = []
const handledEscapeEvents = new WeakSet<object>()

export function useEscapeLayer(close: () => void, enabled: boolean): symbol {
  const id = useMemo(() => Symbol('xui-escape-layer'), [])
  const closingRef = useRef(false)
  const guardedClose = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    close()
  }, [close])
  useIsomorphicLayoutEffect(() => {
    if (!enabled) return
    closingRef.current = false
    const entry: EscapeLayer = { id, close: guardedClose }
    escapeLayers.push(entry)
    return () => {
      const index = escapeLayers.indexOf(entry)
      if (index >= 0) escapeLayers.splice(index, 1)
    }
  }, [id, guardedClose, enabled])
  return id
}

// Exported for the escape-stack unit tests; production code uses the hook.
export function registerEscapeLayer(close: () => void): symbol {
  const id = Symbol('xui-escape-layer')
  escapeLayers.push({ id, close })
  return id
}

export function unregisterEscapeLayer(id: symbol): void {
  const index = escapeLayers.findIndex((entry) => entry.id === id)
  if (index >= 0) escapeLayers.splice(index, 1)
}

export function isEscapeLayerActive(id: symbol): boolean {
  return escapeLayers.some((entry) => entry.id === id)
}

export function claimEscape(
  id: symbol,
  event: { preventDefault: () => void; stopImmediatePropagation?: () => void },
): boolean {
  if (handledEscapeEvents.has(event)) {
    // A lower layer still listening for this same Escape must not close the
    // layer that became top after the first close.
    event.preventDefault()
    event.stopImmediatePropagation?.()
    return true
  }
  const index = escapeLayers.findIndex((entry) => entry.id === id)
  if (index < 0) return false
  const top = escapeLayers[escapeLayers.length - 1]
  if (top === undefined) return false
  if (top.id === id) {
    // The top layer is about to close itself; mark the event so lower layers
    // ignore it even if their engine listener outlives this dispatch.
    handledEscapeEvents.add(event)
    return false
  }
  // stopImmediatePropagation keeps the engine's own top-layer dismiss from
  // running in the same Escape, so the layer closes exactly once.
  event.preventDefault()
  event.stopImmediatePropagation?.()
  handledEscapeEvents.add(event)
  top.close()
  return true
}
