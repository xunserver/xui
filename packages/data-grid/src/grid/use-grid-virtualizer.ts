'use client'

import { useCallback, useMemo, type RefObject } from 'react'
import { useXuiVirtualizer } from '../engine/adapter.js'

export interface GridVirtualItem {
  readonly index: number
  readonly start: number
  readonly size: number
  readonly key: string | number | bigint
}

export interface GridVirtualRange {
  readonly startIndex: number
  readonly endIndex: number
}

export interface GridVirtualizer {
  readonly items: readonly GridVirtualItem[]
  readonly totalSize: number
  readonly viewportHeight: number
  readonly range: GridVirtualRange | null
  scrollToIndex(
    index: number,
    options?: { readonly align?: 'start' | 'center' | 'end' | 'auto' },
  ): void
}

export interface UseGridVirtualizerOptions {
  readonly count: number
  readonly rowHeight: number
  readonly overscan: number
  readonly scrollRef: RefObject<HTMLDivElement | null>
  readonly getItemKey: (index: number) => string
}

export function useGridVirtualizer(
  options: UseGridVirtualizerOptions,
): GridVirtualizer {
  const { count, rowHeight, overscan, scrollRef, getItemKey } = options
  // Deterministic SSR/jsdom window; a real browser replaces it after measurement.
  const initialRect = useMemo(
    () => ({ width: 0, height: rowHeight * 20 }),
    [rowHeight],
  )
  const observesElement = typeof ResizeObserver !== 'undefined'

  const engine = useXuiVirtualizer<HTMLDivElement, HTMLDivElement>({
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

  const items = engine.getVirtualItems().map((item) => ({
    index: item.index,
    start: item.start,
    size: item.size,
    key: item.key,
  }))
  const range = engine.range

  return {
    items,
    totalSize: engine.getTotalSize(),
    viewportHeight: engine.scrollRect?.height ?? 0,
    range:
      range === null
        ? null
        : { startIndex: range.startIndex, endIndex: range.endIndex },
    scrollToIndex: (index, scrollOptions) =>
      engine.scrollToIndex(index, scrollOptions),
  }
}
