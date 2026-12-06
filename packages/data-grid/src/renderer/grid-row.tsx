'use client'

import type { MouseEvent, ReactNode } from 'react'
import type { ResolvedColumns } from '../model/columns.js'
import type { GridFrameScheduler } from '../realtime/frame-scheduler.js'
import { gridRowStyle } from './cell-style.js'
import { GridCell } from './grid-cell.js'

export interface GridRowProps<T> {
  readonly row: T
  readonly rowId: string
  readonly rowIndex: number
  readonly start: number
  readonly rowHeight: number
  readonly columns: ResolvedColumns<T>
  readonly selected: boolean
  readonly selectionEnabled: boolean
  readonly focusedRowId: string | undefined
  readonly focusedColumnId: string | undefined
  readonly scheduler: GridFrameScheduler | null
  readonly realtimeColumnIds: ReadonlySet<string> | null
  readonly getRowLabel: ((row: T) => string) | undefined
  readonly onFocusCell: (rowId: string, columnId: string) => void
  readonly onSelectRow: (rowId: string) => void
}

function isInteractiveTarget(event: MouseEvent<HTMLDivElement>): boolean {
  const target = event.target
  if (!(target instanceof Element)) return false
  return target.closest('a,button,input,select,textarea,[data-no-row-select]') !== null
}

export function GridRow<T>(props: GridRowProps<T>): ReactNode {
  const {
    row,
    rowId,
    rowIndex,
    start,
    rowHeight,
    columns,
    selected,
    selectionEnabled,
    focusedRowId,
    focusedColumnId,
    scheduler,
    realtimeColumnIds,
    getRowLabel,
    onFocusCell,
    onSelectRow,
  } = props

  const rowIsFocused = focusedRowId === undefined ? rowIndex === 0 : focusedRowId === rowId

  return (
    <div
      role="row"
      aria-rowindex={rowIndex + 2}
      aria-selected={selectionEnabled ? selected : undefined}
      aria-label={getRowLabel?.(row)}
      className="xui-data-grid-row"
      data-row-id={rowId}
      data-selected={selected ? '' : undefined}
      style={gridRowStyle(columns.visible, rowHeight, start)}
      onClick={(event) => {
        if (!selectionEnabled || isInteractiveTarget(event)) return
        onSelectRow(rowId)
      }}
    >
      {columns.visible.map((column, columnIndex) => {
        const columnIsFocused =
          focusedColumnId === undefined ? columnIndex === 0 : focusedColumnId === column.id
        return (
          <GridCell
            key={column.id}
            row={row}
            rowId={rowId}
            rowIndex={rowIndex}
            column={column}
            columnIndex={columnIndex}
            focused={rowIsFocused && columnIsFocused}
            tabbable={rowIsFocused && columnIsFocused}
            scheduler={scheduler}
            realtimeColumnIds={realtimeColumnIds}
            onFocus={() => onFocusCell(rowId, column.id)}
          />
        )
      })}
    </div>
  )
}
