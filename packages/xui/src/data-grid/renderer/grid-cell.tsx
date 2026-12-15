'use client'

import { isValidElement, type ReactNode } from 'react'
import type { ResolvedColumn } from '../model/columns.js'
import { getColumnValue } from '../model/values.js'
import type { GridFrameScheduler } from '../realtime/frame-scheduler.js'
import { useCellSnapshot } from '../realtime/use-cell-snapshot.js'
import type { DataGridColumn } from '../types.js'
import { gridCellStyle, type GridPinnedEdge } from './cell-style.js'

export interface GridCellProps<T> {
  readonly row: T
  readonly rowId: string
  readonly rowIndex: number
  readonly column: ResolvedColumn<T>
  readonly columnIndex: number
  readonly focused: boolean
  readonly tabbable: boolean
  readonly pinnedEdge: GridPinnedEdge | undefined
  readonly scheduler: GridFrameScheduler | null
  readonly realtimeColumnIds: ReadonlySet<string> | null
  readonly onFocus: () => void
}

function renderValue(value: unknown): ReactNode {
  if (value === null || value === undefined) return null
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'bigint'
  ) {
    return String(value)
  }
  if (isValidElement(value)) return value
  return null
}

export function GridCell<T>(props: GridCellProps<T>): ReactNode {
  const {
    row,
    rowId,
    rowIndex,
    column,
    columnIndex,
    focused,
    tabbable,
    pinnedEdge,
    scheduler,
    realtimeColumnIds,
    onFocus,
  } = props
  const source: DataGridColumn<T> = column.column
  const value = getColumnValue(row, source)
  const realtimeEnabled =
    scheduler !== null &&
    (realtimeColumnIds === null || realtimeColumnIds.has(column.id))
  const realtimeValue = useCellSnapshot(scheduler, rowId, column.id, realtimeEnabled)
  const displayValue =
    realtimeEnabled && realtimeValue !== undefined ? realtimeValue : value
  const content =
    source.cell !== undefined
      ? source.cell({
          row,
          rowId,
          column: source,
          rowIndex,
          columnIndex,
          value,
          realtimeValue,
        })
      : renderValue(displayValue)

  return (
    <div
      role="gridcell"
      aria-colindex={columnIndex + 1}
      tabIndex={tabbable ? 0 : -1}
      className="x-data-grid-cell"
      data-row-id={rowId}
      data-column-id={column.id}
      data-pinned={column.group === 'center' ? undefined : column.group}
      data-pinned-edge={pinnedEdge}
      data-focused={focused ? '' : undefined}
      data-align={source.align}
      style={gridCellStyle(column)}
      onFocus={onFocus}
    >
      <span className="x-data-grid-cell-content">{content}</span>
    </div>
  )
}
