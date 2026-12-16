import type { CSSProperties } from 'react'
import type { ResolvedColumn } from '../model/columns.js'

export function gridCellStyle<T>(column: ResolvedColumn<T>): CSSProperties {
  const style: CSSProperties = {
    width: column.size,
    minWidth: column.size,
    maxWidth: column.size,
    flex: `0 0 ${column.size}px`,
  }
  if (column.group === 'left') style.left = column.start
  if (column.group === 'right') style.right = column.start
  return style
}

export function gridRowStyle<T>(
  columns: readonly ResolvedColumn<T>[],
  rowHeight: number,
  start: number,
): CSSProperties {
  const width = columns.reduce((sum, column) => sum + column.size, 0)
  return {
    position: 'absolute',
    top: 0,
    left: 0,
    width,
    minWidth: '100%',
    height: rowHeight,
    transform: `translateY(${start}px)`,
  }
}

export type GridPinnedEdge = 'left' | 'right'

export function pinnedEdgeFor<T>(
  columns: readonly ResolvedColumn<T>[],
  index: number,
): GridPinnedEdge | undefined {
  const column = columns[index]
  if (column === undefined) return undefined
  if (column.group === 'left') {
    return columns[index + 1]?.group === 'left' ? undefined : 'left'
  }
  if (column.group === 'right') {
    return columns[index - 1]?.group === 'right' ? undefined : 'right'
  }
  return undefined
}
