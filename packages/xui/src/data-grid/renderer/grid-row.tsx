'use client'

import type { ReactNode } from 'react'
import type { ResolvedColumns } from '../model/columns.js'
import type { GridFrameScheduler } from '../realtime/frame-scheduler.js'
import { gridRowStyle, pinnedEdgeFor } from './cell-style.js'
import { isInteractiveTarget } from './event-target.js'
import { GridCell } from './grid-cell.js'

export interface GridRowProps<T> {
  readonly row: T
  readonly rowId: string
  readonly rowIndex: number
  readonly start: number
  readonly rowHeight: number
  readonly overscan: boolean
  readonly columns: ResolvedColumns<T>
  readonly selected: boolean
  readonly selectionEnabled: boolean
  readonly focusedRowId: string | undefined
  readonly focusedColumnId: string | undefined
  readonly tabStopRowId: string | undefined
  readonly tabStopColumnId: string | undefined
  readonly scheduler: GridFrameScheduler | null
  readonly realtimeColumnIds: ReadonlySet<string> | null
  readonly getRowLabel: ((row: T) => string) | undefined
  readonly onFocusCell: (rowId: string, columnId: string) => void
  readonly onSelectRow: (rowId: string) => void
}

export function GridRow<T>(props: GridRowProps<T>): ReactNode {
  const {
    row,
    rowId,
    rowIndex,
    start,
    rowHeight,
    overscan,
    columns,
    selected,
    selectionEnabled,
    focusedRowId,
    focusedColumnId,
    tabStopRowId,
    tabStopColumnId,
    scheduler,
    realtimeColumnIds,
    getRowLabel,
    onFocusCell,
    onSelectRow,
  } = props

  const rowIsFocused = focusedRowId === rowId
  const rowIsTabStop = tabStopRowId === rowId

  return (
    <div
      role="row"
      aria-rowindex={rowIndex + 2}
      aria-selected={selectionEnabled ? selected : undefined}
      aria-label={getRowLabel?.(row)}
      className="x-data-grid-row"
      data-row-id={rowId}
      data-row-index={rowIndex}
      data-row-parity={rowIndex % 2 === 0 ? 'even' : 'odd'}
      data-selected={selectionEnabled && selected ? '' : undefined}
      style={{
        ...gridRowStyle(columns.visible, rowHeight, start),
        ...(overscan
          ? { contentVisibility: 'auto', containIntrinsicSize: 'auto 28px' }
          : {}),
      }}
      onClick={(event) => {
        if (!selectionEnabled || isInteractiveTarget(event.target)) return
        onSelectRow(rowId)
      }}
    >
      {columns.visible.map((column, columnIndex) => {
        const columnIsFocused = focusedColumnId === column.id
        return (
          <GridCell
            key={column.id}
            row={row}
            rowId={rowId}
            rowIndex={rowIndex}
            column={column}
            columnIndex={columnIndex}
            focused={rowIsFocused && columnIsFocused}
            tabbable={rowIsTabStop && tabStopColumnId === column.id}
            pinnedEdge={pinnedEdgeFor(columns.visible, columnIndex)}
            scheduler={scheduler}
            realtimeColumnIds={realtimeColumnIds}
            onFocus={() => onFocusCell(rowId, column.id)}
          />
        )
      })}
    </div>
  )
}
