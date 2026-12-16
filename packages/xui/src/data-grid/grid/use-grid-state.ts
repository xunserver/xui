'use client'

import { useCallback, useMemo, useRef, useState } from 'react'
import {
  dataGridStatesEqual,
  normalizeState,
  resolveStateUpdate,
  reuseStateSlices,
} from '../model/state.js'
import type { DataGridState, DataGridStateUpdater } from '../types.js'

export interface UseGridStateOptions {
  readonly state?: Partial<DataGridState> | undefined
  readonly defaultState?: Partial<DataGridState> | undefined
  readonly onStateChange?: ((state: DataGridState) => void) | undefined
  readonly transform?: ((state: DataGridState) => DataGridState) | undefined
}

export function useGridState(
  options: UseGridStateOptions,
): readonly [DataGridState, (updater: DataGridStateUpdater) => void] {
  const transformRef = useRef(options.transform)
  transformRef.current = options.transform
  const [internal, setInternal] = useState(() => {
    const normalized = normalizeState(options.defaultState)
    return options.transform === undefined ? normalized : options.transform(normalized)
  })
  const controlled = options.state
  const previousRef = useRef<DataGridState | null>(null)

  const current = useMemo(() => {
    const normalized = normalizeState({
      sorting: controlled?.sorting ?? internal.sorting,
      rowSelection: controlled?.rowSelection ?? internal.rowSelection,
      columnOrder: controlled?.columnOrder ?? internal.columnOrder,
      columnVisibility: controlled?.columnVisibility ?? internal.columnVisibility,
      columnSizing: controlled?.columnSizing ?? internal.columnSizing,
      columnPinning: controlled?.columnPinning ?? internal.columnPinning,
    })
    const transformed =
      options.transform === undefined ? normalized : options.transform(normalized)
    const stabilized =
      previousRef.current === null
        ? transformed
        : reuseStateSlices(transformed, previousRef.current)
    previousRef.current = stabilized
    return stabilized
  }, [controlled, internal, options.transform])

  const currentRef = useRef(current)
  currentRef.current = current
  const onChangeRef = useRef(options.onStateChange)
  onChangeRef.current = options.onStateChange

  const setState = useCallback((updater: DataGridStateUpdater) => {
    const previous = currentRef.current
    const resolved = resolveStateUpdate(updater, previous)
    const next =
      transformRef.current === undefined ? resolved : transformRef.current(resolved)
    if (dataGridStatesEqual(previous, next)) return
    // Batched handle calls in one event compose against the newest snapshot.
    currentRef.current = next
    setInternal(next)
    onChangeRef.current?.(next)
  }, [])

  return [current, setState] as const
}
