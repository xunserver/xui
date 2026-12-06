import { isValidElement, type ReactNode } from 'react'
import type { ResolvedColumn } from '../model/columns.js'
import { getColumnValue } from '../model/values.js'
import type { DataGridColumn } from '../types.js'
import { gridCellStyle } from './cell-style.js'

export interface GridCellProps<T> {
  readonly row: T
  readonly rowId: string
  readonly rowIndex: number
  readonly column: ResolvedColumn<T>
  readonly columnIndex: number
  readonly focused: boolean
  readonly tabbable: boolean
  readonly realtimeValue: unknown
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
    realtimeValue,
    onFocus,
  } = props
  const source: DataGridColumn<T> = column.column
  const value = getColumnValue(row, source)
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
      : source.accessor === undefined && realtimeValue !== undefined
        ? renderValue(realtimeValue)
        : renderValue(value)

  return (
    <div
      role="gridcell"
      aria-colindex={columnIndex + 1}
      tabIndex={tabbable ? 0 : -1}
      className="xui-data-grid-cell"
      data-row-id={rowId}
      data-column-id={column.id}
      data-pinned={column.group === 'center' ? undefined : column.group}
      data-focused={focused ? '' : undefined}
      data-align={source.align}
      style={gridCellStyle(column)}
      onFocus={onFocus}
    >
      {content}
    </div>
  )
}
