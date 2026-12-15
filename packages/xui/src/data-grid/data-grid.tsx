'use client'

import {
  forwardRef,
  useCallback,
  useDeferredValue,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type Ref,
  type RefAttributes,
} from 'react'
import { useRafThrottle } from './grid/use-raf-throttle.js'
import { useGridState } from './grid/use-grid-state.js'
import { useGridVirtualizer } from './grid/use-grid-virtualizer.js'
import {
  DEFAULT_MAX_COLUMN_WIDTH,
  DEFAULT_MIN_COLUMN_WIDTH,
  resolveColumns,
  type ResolvedColumn,
} from './model/columns.js'
import { toggleRowSelection } from './model/selection.js'
import { nextSorting, sortRows } from './model/sorting.js'
import { nextGridCell } from './interaction/keyboard.js'
import { clampColumnWidth } from './interaction/resize.js'
import { GridFrameScheduler } from './realtime/frame-scheduler.js'
import { useDocumentActive } from './realtime/use-document-active.js'
import { GridHeader } from './renderer/grid-header.js'
import { GridRow } from './renderer/grid-row.js'
import { isGridCellTarget, isInteractiveTarget } from './renderer/event-target.js'
import type {
  DataGridColumn,
  DataGridHandle,
  DataGridProps,
  DataGridRowId,
  DataGridSort,
  DataGridState,
} from './types.js'

function joinClassNames(...values: Array<string | undefined>): string {
  return values.filter((value): value is string => Boolean(value)).join(' ')
}

function requestFrame(callback: () => void): number {
  if (typeof requestAnimationFrame === 'function') return requestAnimationFrame(callback)
  return setTimeout(callback, 0) as unknown as number
}

function cancelFrame(handle: number): void {
  if (typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(handle)
    return
  }
  clearTimeout(handle as unknown as ReturnType<typeof setTimeout>)
}

function DataGridInner<T>(
  props: DataGridProps<T>,
  ref: Ref<DataGridHandle>,
): ReactElement | null {
  const {
    rows,
    columns,
    getRowId,
    rowHeight = 32,
    overscan = 8,
    height,
    selectionMode = 'none',
    manualSorting = false,
    state: controlledState,
    defaultState,
    onStateChange,
    onRowActivate,
    realtime,
    active = true,
    emptyMessage,
    getRowLabel,
    className,
    style,
    id,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    'data-testid': testId,
  } = props

  const getRowIdRef = useRef(getRowId)
  getRowIdRef.current = getRowId
  const validRowIdSet = useMemo(
    () => new Set(rows.map((row) => getRowIdRef.current(row))),
    [rows],
  )
  const canonicalizeSelection = useCallback(
    (selection: readonly DataGridRowId[]): readonly DataGridRowId[] => {
      if (selectionMode === 'none') return []
      if (selectionMode === 'single') {
        return selection.filter((rowId) => validRowIdSet.has(rowId)).slice(0, 1)
      }
      return selection
    },
    [selectionMode, validRowIdSet],
  )
  const canonicalizeState = useCallback(
    (state: DataGridState): DataGridState => {
      const rowSelection = canonicalizeSelection(state.rowSelection)
      return rowSelection === state.rowSelection ? state : { ...state, rowSelection }
    },
    [canonicalizeSelection],
  )
  const handleStateChange = useMemo(
    () =>
      onStateChange === undefined
        ? undefined
        : (next: DataGridState) => onStateChange(canonicalizeState(next)),
    [canonicalizeState, onStateChange],
  )
  const [gridState, setState] = useGridState({
    state: controlledState,
    defaultState,
    onStateChange: handleStateChange,
    transform: canonicalizeState,
  })

  const resolved = useMemo(() => resolveColumns(columns, gridState), [columns, gridState])
  const sortColumns = useMemo(() => {
    const map = new Map<string, { readonly column: DataGridColumn<T> }>()
    for (const column of columns) map.set(column.id, { column })
    return map
  }, [columns])
  // Deferred lane: urgent interaction (aria-sort, focus) commits before an expensive reorder.
  const deferredSorting = useDeferredValue(gridState.sorting)
  const sortedRows = useMemo(
    () => (manualSorting ? rows : sortRows(rows, sortColumns, deferredSorting)),
    [rows, sortColumns, deferredSorting, manualSorting],
  )

  const rowIds = useMemo(() => {
    // getRowId is read through a ref so selection/resize does not rebuild row ids.
    const ids = sortedRows.map((row) => getRowIdRef.current(row))
    const seen = new Set<string>()
    for (const rowId of ids) {
      if (seen.has(rowId)) {
        throw new Error(`DataGrid getRowId must return unique ids: ${rowId}`)
      }
      seen.add(rowId)
    }
    return ids
  }, [sortedRows])

  const rowIndexById = useMemo(
    () => new Map(rowIds.map((rowId, index) => [rowId, index])),
    [rowIds],
  )
  const selectionEnabled = selectionMode !== 'none'
  const effectiveSelection = useMemo(
    () => canonicalizeSelection(gridState.rowSelection),
    [canonicalizeSelection, gridState.rowSelection],
  )
  const stateSnapshot = useMemo(
    () => canonicalizeState({ ...gridState, rowSelection: effectiveSelection }),
    [canonicalizeState, effectiveSelection, gridState],
  )
  const stateRef = useRef(stateSnapshot)
  stateRef.current = stateSnapshot
  const selectionSet = useMemo(
    () => new Set<DataGridRowId>(effectiveSelection),
    [effectiveSelection],
  )

  const realtimeStore = realtime?.store
  const scheduler = useMemo(
    () => (realtimeStore === undefined ? null : new GridFrameScheduler(realtimeStore)),
    [realtimeStore],
  )
  const documentActive = useDocumentActive()
  const realtimeActive = active && (realtime?.active ?? true) && documentActive
  useEffect(() => {
    scheduler?.setActive(realtimeActive)
  }, [scheduler, realtimeActive])
  const realtimeColumnIds = useMemo(
    () =>
      realtime === undefined || realtime.columnIds === undefined
        ? null
        : new Set(realtime.columnIds),
    [realtime],
  )

  const scrollRef = useRef<HTMLDivElement>(null)
  const getItemKey = useCallback(
    (index: number) => rowIds[index] ?? String(index),
    [rowIds],
  )
  const virtualizer = useGridVirtualizer({
    count: sortedRows.length,
    rowHeight,
    overscan,
    scrollRef,
    getItemKey,
  })
  const virtualItems = virtualizer.items

  const [focused, setFocused] = useState<{ rowId: string; columnId: string } | null>(null)
  const activeFocused =
    focused !== null &&
    rowIndexById.has(focused.rowId) &&
    resolved.byId.get(focused.columnId)?.visible === true
      ? focused
      : null

  const firstMountedIndex = virtualItems[0]?.index
  const lastMountedIndex = virtualItems[virtualItems.length - 1]?.index
  const focusedIndex =
    activeFocused === null ? undefined : rowIndexById.get(activeFocused.rowId)
  const focusedIsMounted =
    focusedIndex !== undefined &&
    firstMountedIndex !== undefined &&
    lastMountedIndex !== undefined &&
    focusedIndex >= firstMountedIndex &&
    focusedIndex <= lastMountedIndex
  const firstMountedColumn = resolved.visible[0]
  const firstMountedRowId =
    firstMountedIndex === undefined ? undefined : rowIds[firstMountedIndex]
  const mountedTabStop =
    firstMountedRowId !== undefined && firstMountedColumn !== undefined
      ? { rowId: firstMountedRowId, columnId: firstMountedColumn.id }
      : null
  const tabStop = focusedIsMounted && activeFocused !== null ? activeFocused : mountedTabStop

  useEffect(() => {
    if (focused !== null && !focusedIsMounted) setFocused(null)
  }, [focused, focusedIsMounted])

  const focusCellElement = useCallback((rowId: string, columnId: string): boolean => {
    const viewport = scrollRef.current
    if (viewport === null) return false
    const cells = viewport.querySelectorAll<HTMLElement>('[data-row-id][data-column-id]')
    for (let index = 0; index < cells.length; index += 1) {
      const cell = cells[index]
      if (cell === undefined) continue
      if (cell.dataset.rowId === rowId && cell.dataset.columnId === columnId) {
        cell.focus({ preventScroll: true })
        return true
      }
    }
    return false
  }, [])

  const scrollToIndexAligned = useCallback(
    (index: number, options?: { readonly align?: 'start' | 'center' | 'end' | 'auto' }) => {
      const viewport = scrollRef.current
      const count = sortedRows.length
      if (viewport === null || index < 0 || index >= count) return
      const align = options?.align ?? 'auto'
      const headerElement = viewport.querySelector<HTMLElement>('.x-data-grid-header')
      const headerHeight = headerElement?.getBoundingClientRect().height ?? 0
      const viewportHeight = viewport.clientHeight
      const rowStart = index * rowHeight
      const rowEnd = rowStart + rowHeight
      if (viewportHeight <= 0) {
        viewport.scrollTop = Math.max(0, rowStart)
        return
      }
      const contentHeight = Math.max(rowHeight, viewportHeight - headerHeight)
      const maxScroll = Math.max(0, viewport.scrollHeight - viewport.clientHeight)
      let target: number | null = null
      if (align === 'start') {
        target = rowStart
      } else if (align === 'end') {
        target = rowEnd - contentHeight
      } else if (align === 'center') {
        target = rowStart - (contentHeight - rowHeight) / 2
      } else {
        const current = viewport.scrollTop
        if (rowStart < current) target = rowStart
        else if (rowEnd > current + contentHeight) target = rowEnd - contentHeight
      }
      if (target === null) return
      const clamped = Math.max(0, Math.min(maxScroll, target))
      if (Math.abs(viewport.scrollTop - clamped) > 0.5) {
        viewport.scrollTop = clamped
      }
    },
    [rowHeight, sortedRows.length],
  )

  const pendingFocusRef = useRef<{ rowId: string; columnId: string } | null>(null)

  const scrollColumnIntoView = useCallback(
    (column: ResolvedColumn<T>) => {
      const viewport = scrollRef.current
      if (viewport === null || column.group !== 'center') return
      const viewportWidth = viewport.clientWidth
      if (viewportWidth <= 0) return
      let contentStart = 0
      for (const visibleColumn of resolved.visible) {
        if (visibleColumn.id === column.id) break
        contentStart += visibleColumn.size
      }
      const contentEnd = contentStart + column.size
      const leftInset = resolved.left.reduce((sum, entry) => sum + entry.size, 0)
      const rightInset = resolved.right.reduce((sum, entry) => sum + entry.size, 0)
      const usableWidth = viewportWidth - leftInset - rightInset
      const visibleStart = viewport.scrollLeft + leftInset
      const visibleEnd = viewport.scrollLeft + viewportWidth - rightInset
      if (contentStart < visibleStart) {
        viewport.scrollLeft = Math.max(0, contentStart - leftInset)
      } else if (contentEnd > visibleEnd) {
        const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth)
        if (column.size > usableWidth) {
          // No fully visible position exists between pinned groups; keep the
          // leading edge (and focus ring) clear of the left pinned columns.
          viewport.scrollLeft = Math.min(maxScroll, Math.max(0, contentStart - leftInset))
        } else {
          viewport.scrollLeft = Math.min(
            maxScroll,
            Math.max(0, contentEnd - (viewportWidth - rightInset)),
          )
        }
      }
    },
    [resolved],
  )

  const moveFocus = useCallback(
    (rowId: string, columnId: string) => {
      const rowIndex = rowIndexById.get(rowId)
      const column = resolved.byId.get(columnId)
      if (rowIndex === undefined || column === undefined || !column.visible) return
      setFocused({ rowId, columnId })
      pendingFocusRef.current = { rowId, columnId }
      scrollColumnIntoView(column)
      scrollToIndexAligned(rowIndex, { align: 'auto' })
    },
    [rowIndexById, resolved.byId, scrollColumnIntoView, scrollToIndexAligned],
  )

  useEffect(() => {
    const pending = pendingFocusRef.current
    if (pending === null) return
    if (focusCellElement(pending.rowId, pending.columnId)) {
      pendingFocusRef.current = null
      return
    }
    const handle = requestFrame(() => {
      if (focusCellElement(pending.rowId, pending.columnId)) {
        pendingFocusRef.current = null
      }
    })
    return () => cancelFrame(handle)
  }, [virtualItems, focusCellElement, focused])

  const toggleRow = useCallback(
    (rowId: DataGridRowId) => {
      if (selectionMode === 'none') return
      setState((previous) => ({
        ...previous,
        rowSelection: toggleRowSelection(
          selectionMode,
          canonicalizeSelection(previous.rowSelection),
          rowId,
        ),
      }))
    },
    [canonicalizeSelection, selectionMode, setState],
  )

  const handleCellFocus = useCallback((rowId: string, columnId: string) => {
    setFocused((previous) =>
      previous?.rowId === rowId && previous.columnId === columnId
        ? previous
        : { rowId, columnId },
    )
  }, [])

  const toggleSort = useCallback(
    (columnId: string, additive = false) => {
      const column = resolved.byId.get(columnId)
      if (column === undefined || column.column.sortable === false) return
      setState((previous) => ({
        ...previous,
        sorting: nextSorting(previous.sorting, columnId, additive),
      }))
    },
    [resolved.byId, setState],
  )

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.defaultPrevented) return
      if (!isGridCellTarget(event.target) || isInteractiveTarget(event.target)) return
      const current = activeFocused ?? tabStop
      if (current === null) return
      const rowIndex = rowIndexById.get(current.rowId)
      const column = resolved.byId.get(current.columnId)
      if (rowIndex === undefined || column === undefined || !column.visible) return

      const viewportHeight = virtualizer.viewportHeight || rowHeight * 10
      const result = nextGridCell(
        {
          key: event.key,
          ctrlKey: event.ctrlKey,
          metaKey: event.metaKey,
          shiftKey: event.shiftKey,
          altKey: event.altKey,
        },
        {
          rowCount: sortedRows.length,
          columnCount: resolved.visible.length,
          rowIndex,
          columnIndex: column.index,
          pageSize: Math.max(1, Math.floor(viewportHeight / rowHeight) - 1),
        },
      )
      if (!result.handled) return
      event.preventDefault()

      const targetRowId = rowIds[result.rowIndex]
      const targetColumn = resolved.visible[result.columnIndex]
      if (targetRowId === undefined || targetColumn === undefined) return

      if (result.select) {
        toggleRow(targetRowId)
        moveFocus(targetRowId, targetColumn.id)
        return
      }
      if (result.activate) {
        const row = sortedRows[result.rowIndex]
        if (row !== undefined) onRowActivate?.(row)
        moveFocus(targetRowId, targetColumn.id)
        return
      }
      moveFocus(targetRowId, targetColumn.id)
    },
    [
      activeFocused,
      tabStop,
      rowIndexById,
      resolved,
      virtualizer,
      rowHeight,
      sortedRows,
      rowIds,
      toggleRow,
      moveFocus,
      onRowActivate,
    ],
  )

  const resizeRef = useRef<{
    columnId: string
    startX: number
    startWidth: number
    min: number
    max: number
  } | null>(null)
  const resizeCleanupRef = useRef<(() => void) | null>(null)

  const applyResize = useCallback(
    (width: number) => {
      const resize = resizeRef.current
      if (resize === null) return
      setState((previous) => ({
        ...previous,
        columnSizing: { ...previous.columnSizing, [resize.columnId]: width },
      }))
    },
    [setState],
  )
  const resizeThrottle = useRafThrottle(applyResize)

  const cancelResize = useCallback(() => {
    resizeCleanupRef.current?.()
    resizeCleanupRef.current = null
    resizeRef.current = null
    resizeThrottle.cancel()
  }, [resizeThrottle])

  useEffect(() => cancelResize, [cancelResize])

  const onResizeStart = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>, column: ResolvedColumn<T>) => {
      if (event.button !== 0) return
      event.preventDefault()
      event.stopPropagation()
      cancelResize()
      resizeRef.current = {
        columnId: column.id,
        startX: event.clientX,
        startWidth: column.size,
        min: column.column.minWidth ?? DEFAULT_MIN_COLUMN_WIDTH,
        max: column.column.maxWidth ?? DEFAULT_MAX_COLUMN_WIDTH,
      }
      const previousCursor = document.body.style.cursor
      // Setting inherited user-select on body repaints the whole document and
      // stalls the first compositor commit during drag start; preventDefault on
      // pointerdown already suppresses selection.
      document.body.style.cursor = 'col-resize'

      const move = (moveEvent: PointerEvent) => {
        const resize = resizeRef.current
        if (resize === null) return
        resizeThrottle.schedule(
          clampColumnWidth(
            resize.startWidth + moveEvent.clientX - resize.startX,
            resize.min,
            resize.max,
          ),
        )
      }
      let cleaned = false
      const cleanup = () => {
        if (cleaned) return
        cleaned = true
        document.body.style.cursor = previousCursor
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', finish)
        window.removeEventListener('pointercancel', finish)
      }
      const finish = () => {
        resizeThrottle.flush()
        resizeRef.current = null
        resizeCleanupRef.current = null
        cleanup()
      }

      resizeCleanupRef.current = cleanup
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', finish)
      window.addEventListener('pointercancel', finish)
    },
    [cancelResize, resizeThrottle],
  )

  const reorderBefore = useCallback(
    (sourceId: string, targetId: string) => {
      if (sourceId === targetId) return
      setState((previous) => {
        const ids = resolveColumns(columns, previous).all.map((column) => column.id)
        const without = ids.filter((id) => id !== sourceId)
        const targetIndex = without.indexOf(targetId)
        if (targetIndex < 0) return previous
        const next = [...without]
        next.splice(targetIndex, 0, sourceId)
        return { ...previous, columnOrder: next }
      })
    },
    [columns, setState],
  )

  const moveColumn = useCallback(
    (columnId: string, targetIndex: number) => {
      setState((previous) => {
        const ids = resolveColumns(columns, previous).all.map((column) => column.id)
        if (!ids.includes(columnId)) return previous
        const next = ids.filter((id) => id !== columnId)
        const index = Math.max(0, Math.min(targetIndex, next.length))
        next.splice(index, 0, columnId)
        return { ...previous, columnOrder: next }
      })
    },
    [columns, setState],
  )

  const setColumnVisibility = useCallback(
    (columnId: string, visible: boolean) => {
      setState((previous) => ({
        ...previous,
        columnVisibility: { ...previous.columnVisibility, [columnId]: visible },
      }))
    },
    [setState],
  )

  const setColumnPinned = useCallback(
    (columnId: string, position: 'left' | 'right' | false) => {
      setState((previous) => {
        const left = previous.columnPinning.left.filter((id) => id !== columnId)
        const right = previous.columnPinning.right.filter((id) => id !== columnId)
        if (position === 'left') left.push(columnId)
        if (position === 'right') right.push(columnId)
        return { ...previous, columnPinning: { left, right } }
      })
    },
    [setState],
  )

  const setColumnSize = useCallback(
    (columnId: string, width: number) => {
      const column = resolved.byId.get(columnId)
      const min = column?.column.minWidth ?? DEFAULT_MIN_COLUMN_WIDTH
      const max = column?.column.maxWidth ?? DEFAULT_MAX_COLUMN_WIDTH
      setState((previous) => ({
        ...previous,
        columnSizing: {
          ...previous.columnSizing,
          [columnId]: clampColumnWidth(width, min, max),
        },
      }))
    },
    [resolved.byId, setState],
  )

  const onResizeKey = useCallback(
    (column: ResolvedColumn<T>, delta: number) => {
      setColumnSize(column.id, column.size + delta)
    },
    [setColumnSize],
  )

  useImperativeHandle(
    ref,
    (): DataGridHandle => ({
      get element() {
        return scrollRef.current
      },
      focusCell: moveFocus,
      scrollToRow(rowId, options) {
        const index = rowIndexById.get(rowId)
        if (index === undefined) return
        scrollToIndexAligned(index, options)
      },
      scrollToIndex(index, options) {
        if (index < 0 || index >= sortedRows.length) return
        scrollToIndexAligned(index, options)
      },
      getVisibleRange() {
        const range = virtualizer.range
        return range === null
          ? null
          : { startIndex: range.startIndex, endIndex: range.endIndex }
      },
      getState() {
        return stateRef.current
      },
      setState,
      setSorting(sorting: readonly DataGridSort[]) {
        setState((previous) => ({ ...previous, sorting }))
      },
      toggleSort,
      setRowSelection(rowSelection: readonly DataGridRowId[]) {
        setState((previous) => ({ ...previous, rowSelection }))
      },
      setColumnVisibility,
      setColumnPinned,
      setColumnOrder(columnOrder: readonly string[]) {
        setState((previous) => ({ ...previous, columnOrder }))
      },
      setColumnSize,
      moveColumn,
    }),
    [
      moveFocus,
      rowIndexById,
      scrollToIndexAligned,
      virtualizer,
      sortedRows.length,
      setState,
      toggleSort,
      setColumnVisibility,
      setColumnPinned,
      setColumnSize,
      moveColumn,
    ],
  )

  const handleViewportBlur = useCallback((event: ReactFocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget
    const viewport = scrollRef.current
    if (
      next instanceof Element &&
      viewport !== null &&
      viewport.contains(next) &&
      next.closest('[role="gridcell"]') !== null
    ) {
      return
    }
    setFocused(null)
    pendingFocusRef.current = null
  }, [])

  const rootStyle: CSSProperties = {
    ...style,
    height: height ?? style?.height ?? '100%',
  }
  const gridLabel =
    ariaLabel ?? (ariaLabelledBy === undefined ? 'Data grid' : undefined)

  return (
    <div
      id={id}
      className={joinClassNames('x-data-grid', className)}
      style={rootStyle}
      data-selection-mode={selectionMode}
      data-testid={testId}
    >
      <div
        ref={scrollRef}
        className="x-data-grid-viewport"
        role="grid"
        tabIndex={tabStop === null ? 0 : -1}
        aria-label={gridLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        aria-rowcount={Math.max(2, sortedRows.length + 1)}
        aria-colcount={resolved.visible.length}
        aria-multiselectable={selectionMode === 'multiple' ? true : undefined}
        onKeyDown={handleKeyDown}
        onKeyDownCapture={(event) => {
          const target = event.target
          if (!(target instanceof HTMLElement)) return
          if (
            (event.key === 'ArrowUp' || event.key === 'ArrowRight') &&
            rowIds.length === 0 &&
            target === event.currentTarget
          ) {
            const firstHeader = scrollRef.current?.querySelector<HTMLElement>('[role="columnheader"]')
            if (firstHeader !== null && firstHeader !== undefined) {
              event.preventDefault()
              event.stopPropagation()
              firstHeader.focus()
            }
            return
          }
          if (event.key !== 'ArrowUp') return
          const cell = target.closest<HTMLElement>('[role="gridcell"]')
          if (cell === null || cell.dataset.rowId !== rowIds[0]) return
          const headerCell = scrollRef.current?.querySelector<HTMLElement>(
            `[role="columnheader"][data-column-id="${cell.dataset.columnId ?? ''}"]`,
          )
          if (headerCell !== null && headerCell !== undefined) {
            event.preventDefault()
            event.stopPropagation()
            headerCell.focus()
          }
        }}
        onBlur={handleViewportBlur}
      >
        <GridHeader
          columns={resolved}
          sorting={gridState.sorting}
          onToggleSort={toggleSort}
          onResizeStart={onResizeStart}
          onResizeKey={onResizeKey}
          onReorder={reorderBefore}
        />
        {sortedRows.length === 0 ? (
          <div className="x-data-grid-empty" role="row" aria-rowindex={2}>
            <div role="gridcell" aria-colindex={1} tabIndex={-1}>
              {emptyMessage ?? 'No rows'}
            </div>
          </div>
        ) : (
          <div
            className="x-data-grid-body"
            style={{
              height: virtualizer.totalSize,
              width: resolved.totalWidth,
              minWidth: '100%',
              position: 'relative',
            }}
          >
            {virtualItems.map((item) => {
              const rowId = rowIds[item.index]
              if (rowId === undefined || !selectionSet.has(rowId)) return null
              return (
                <span
                  key={`selected-${item.key}`}
                  className="x-data-grid-selected-marker-track"
                  data-selected-row-id={rowId}
                  style={{ top: item.start, height: rowHeight }}
                  aria-hidden="true"
                >
                  <span className="x-data-grid-selected-marker" />
                </span>
              )
            })}
            {virtualItems.map((item) => {
              const row = sortedRows[item.index]
              const rowId = rowIds[item.index]
              if (row === undefined || rowId === undefined) return null
              return (
                <GridRow
                  key={item.key}
                  row={row}
                  rowId={rowId}
                  rowIndex={item.index}
                  start={item.start}
                  rowHeight={rowHeight}
                  overscan={
                    virtualizer.range === null ||
                    item.index < virtualizer.range.startIndex ||
                    item.index > virtualizer.range.endIndex
                  }
                  columns={resolved}
                  selected={selectionSet.has(rowId)}
                  selectionEnabled={selectionEnabled}
                  focusedRowId={activeFocused?.rowId}
                  focusedColumnId={activeFocused?.columnId}
                  tabStopRowId={tabStop?.rowId}
                  tabStopColumnId={tabStop?.columnId}
                  scheduler={scheduler}
                  realtimeColumnIds={realtimeColumnIds}
                  getRowLabel={getRowLabel}
                  onFocusCell={handleCellFocus}
                  onSelectRow={toggleRow}
                />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export const DataGrid = forwardRef(DataGridInner) as unknown as <T>(
  props: DataGridProps<T> & RefAttributes<DataGridHandle>,
) => ReactElement | null
