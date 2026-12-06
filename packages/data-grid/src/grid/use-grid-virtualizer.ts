'use client'

import { useCallback, useMemo, type RefObject } from 'react'
import {
  useXuiVirtualizer,
  type XuiVirtualizer,
} from '../engine/adapter.js'

export interface UseGridVirtualizerOptions {
  readonly count: number
  readonly rowHeight: number
  readonly overscan: number
  readonly scrollRef: RefObject<HTMLDivElement | null>
  readonly getItemKey: (index: number) => string
}

export function useGridVirtualizer(options: UseGridVirtualizerOptions): XuiVirtualizer {
  const { count, rowHeight, overscan, scrollRef, getItemKey } = options
  // Deterministic SSR/jsdom window; a real browser replaces it after measurement.
  const initialRect = useMemo(
    () => ({ width: 0, height: rowHeight * 20 }),
    [rowHeight],
  )
  const observesElement = typeof ResizeObserver !== 'undefined'

  return useXuiVirtualizer<HTMLDivElement, HTMLDivElement>({
    count,
    getScrollElement: useCallback(() => scrollRef.current, [scrollRef]),
    estimateSize: useCallback(() => rowHeight, [rowHeight]),
    overscan,
    getItemKey: useCallback((index: number) => getItemKey(index), [getItemKey]),
    initialRect,
    scrollToFn: (offset, _options, instance) => {
      const element = instance.scrollElement
      if (element !== null) element.scrollTop = offset
    },
    ...(observesElement ? {} : { observeElementRect: () => {} }),
  })
}
