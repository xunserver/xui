'use client'

import { useCallback, useMemo, useRef, useState } from 'react'
import {
  dataGridStatesEqual,
  normalizeState,
  resolveStateUpdate,
} from '../model/state.js'
import type { DataGridState, DataGridStateUpdater } from '../types.js'

export interface UseGridStateOptions {
  readonly state?: Partial<DataGridState> | undefined
  readonly defaultState?: Partial<DataGridState> | undefined
  readonly onStateChange?: ((state: DataGridState) => void) | undefined
}

export function useGridState(
  options: UseGridStateOptions,
): readonly [DataGridState, (updater: DataGridStateUpdater) => void] {
  const [internal, setInternal] = useState(() => normalizeState(options.defaultState))
  const controlled = options.state

  const current = useMemo(
    () =>
      normalizeState({
        sorting: controlled?.sorting ?? internal.sorting,
        rowSelection: controlled?.rowSelection ?? internal.rowSelection,
        columnOrder: controlled?.columnOrder ?? internal.columnOrder,
        columnVisibility: controlled?.columnVisibility ?? internal.columnVisibility,
        columnSizing: controlled?.columnSizing ?? internal.columnSizing,
        columnPinning: controlled?.columnPinning ?? internal.columnPinning,
      }),
    [controlled, internal],
  )

  const currentRef = useRef(current)
  currentRef.current = current
  const onChangeRef = useRef(options.onStateChange)
  onChangeRef.current = options.onStateChange

  const setState = useCallback((updater: DataGridStateUpdater) => {
    const previous = currentRef.current
    const next = resolveStateUpdate(updater, previous)
    if (dataGridStatesEqual(previous, next)) return
    setInternal(next)
    onChangeRef.current?.(next)
  }, [])

  return [current, setState] as const
}
