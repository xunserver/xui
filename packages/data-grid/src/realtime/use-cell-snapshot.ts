'use client'

import { useCallback, useSyncExternalStore } from 'react'
import type { GridFrameScheduler } from './frame-scheduler.js'

export function useCellSnapshot(
  scheduler: GridFrameScheduler | null,
  rowId: string,
  columnId: string,
  enabled: boolean,
): unknown {
  const subscribe = useCallback(
    (listener: () => void) => {
      if (scheduler === null || !enabled) return () => {}
      return scheduler.subscribe({ rowId, columnId }, listener)
    },
    [scheduler, rowId, columnId, enabled],
  )

  const getSnapshot = useCallback(() => {
    if (scheduler === null || !enabled) return undefined
    return scheduler.getSnapshot({ rowId, columnId })
  }, [scheduler, rowId, columnId, enabled])

  const getServerSnapshot = useCallback(() => {
    if (scheduler === null || !enabled) return undefined
    return scheduler.getServerSnapshot({ rowId, columnId })
  }, [scheduler, rowId, columnId, enabled])

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
