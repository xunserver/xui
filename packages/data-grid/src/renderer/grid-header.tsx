'use client'

import type { PointerEvent, ReactNode } from 'react'
import type { ResolvedColumn, ResolvedColumns } from '../model/columns.js'
import type { DataGridSort } from '../types.js'
import { gridCellStyle } from './cell-style.js'

export interface GridHeaderProps<T> {
  readonly columns: ResolvedColumns<T>
  readonly sorting: readonly DataGridSort[]
  readonly onToggleSort: (columnId: string, additive: boolean) => void
  readonly onResizeStart: (
    event: PointerEvent<HTMLDivElement>,
    column: ResolvedColumn<T>,
  ) => void
  readonly onResizeKey: (column: ResolvedColumn<T>, delta: number) => void
  readonly onReorder: (sourceId: string, targetId: string) => void
}

function sortDirection(
  sorting: readonly DataGridSort[],
  columnId: string,
): 'asc' | 'desc' | false {
  const sort = sorting.find((entry) => entry.id === columnId)
  if (sort === undefined) return false
  return sort.desc ? 'desc' : 'asc'
}

export function GridHeader<T>(props: GridHeaderProps<T>): ReactNode {
  const { columns, sorting, onToggleSort, onResizeStart, onResizeKey, onReorder } = props

  return (
    <div
      className="xui-data-grid-header"
      role="row"
      aria-rowindex={1}
      style={{ width: columns.totalWidth, minWidth: '100%' }}
    >
      {columns.visible.map((column, columnIndex) => {
        const direction = sortDirection(sorting, column.id)
        const sortable = column.column.sortable !== false
        const content =
          typeof column.column.header === 'function'
            ? column.column.header({ column: column.column, sortDirection: direction })
            : column.column.header

        return (
          <div
            key={column.id}
            role="columnheader"
            aria-colindex={columnIndex + 1}
            aria-sort={
              sortable
                ? direction === 'asc'
                  ? 'ascending'
                  : direction === 'desc'
                    ? 'descending'
                    : 'none'
                : undefined
            }
            className="xui-data-grid-header-cell"
            data-column-id={column.id}
            data-pinned={column.group === 'center' ? undefined : column.group}
            data-align={column.column.align}
            style={gridCellStyle(column)}
            onDragOver={(event) => {
              event.preventDefault()
              if (event.dataTransfer !== null) event.dataTransfer.dropEffect = 'move'
            }}
            onDrop={(event) => {
              event.preventDefault()
              const sourceId = event.dataTransfer.getData('text/xui-data-grid-column')
              if (sourceId !== '') onReorder(sourceId, column.id)
            }}
          >
            <div
              className="xui-data-grid-header-label"
              draggable
              onDragStart={(event) => {
                event.dataTransfer.setData('text/xui-data-grid-column', column.id)
                event.dataTransfer.effectAllowed = 'move'
              }}
            >
              {sortable ? (
                <button
                  type="button"
                  className="xui-data-grid-sort"
                  onClick={(event) => onToggleSort(column.id, event.shiftKey)}
                >
                  <span className="xui-data-grid-sort-label">{content}</span>
                  <span className="xui-data-grid-sort-indicator" aria-hidden="true">
                    {direction === 'asc' ? '▲' : direction === 'desc' ? '▼' : ''}
                  </span>
                </button>
              ) : (
                <span className="xui-data-grid-sort-label">{content}</span>
              )}
            </div>
            {column.column.resizable === false ? null : (
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label={`Resize ${column.id}`}
                aria-valuenow={Math.round(column.size)}
                aria-valuemin={column.column.minWidth ?? 80}
                aria-valuemax={column.column.maxWidth ?? 800}
                tabIndex={0}
                className="xui-data-grid-resize-handle"
                onPointerDown={(event) => onResizeStart(event, column)}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowLeft') {
                    event.preventDefault()
                    onResizeKey(column, -16)
                  } else if (event.key === 'ArrowRight') {
                    event.preventDefault()
                    onResizeKey(column, 16)
                  }
                }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
