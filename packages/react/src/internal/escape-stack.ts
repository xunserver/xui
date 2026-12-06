'use client'

import { useLayoutEffect, useMemo } from 'react'

/*
 * XUI-owned Escape ownership stack.
 *
 * Radix's DismissableLayer decides who owns Escape from `isHighestLayer`
 * captured in an effect, so a lower layer can keep its document keydown
 * listener for a commit after a nested layer opens. During that window one
 * Escape reaches both layers and both dismiss. Layers register here in a
 * layout effect. A layer that is not the top prevents the engine's dismissal
 * and closes the top layer itself, so only the top layer closes.
 *
 * Each layer carries a monotonic sequence. If a layer's handler runs after its
 * own entry was removed (Radix already closed it for this Escape), the top is
 * older than the caller, so the caller must not close it.
 */
export interface EscapeLayerHandle {
  readonly id: symbol
  readonly seq: number
}

interface EscapeLayerEntry {
  readonly id: symbol
  readonly seq: number
  readonly close: () => void
}

const escapeLayers: EscapeLayerEntry[] = []
let nextLayerSeq = 0

export function useEscapeLayer(close: () => void, enabled: boolean): EscapeLayerHandle {
  const handle = useMemo<EscapeLayerHandle>(
    () => ({ id: Symbol('xui-escape-layer'), seq: (nextLayerSeq += 1) }),
    [],
  )
  useLayoutEffect(() => {
    if (!enabled) return
    const entry: EscapeLayerEntry = { id: handle.id, seq: handle.seq, close }
    escapeLayers.push(entry)
    return () => {
      const index = escapeLayers.indexOf(entry)
      if (index >= 0) escapeLayers.splice(index, 1)
    }
  }, [handle, close, enabled])
  return handle
}

export function claimEscape(
  layer: EscapeLayerHandle,
  event: { preventDefault: () => void; stopImmediatePropagation?: () => void },
): boolean {
  const top = escapeLayers[escapeLayers.length - 1]
  if (top === undefined || top.id === layer.id) return false
  if (top.seq <= layer.seq) return false
  event.preventDefault()
  event.stopImmediatePropagation?.()
  top.close()
  return true
}
