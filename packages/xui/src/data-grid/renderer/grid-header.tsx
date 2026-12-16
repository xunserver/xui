'use client'

import type { PointerEvent, ReactNode } from 'react'
import {
  DEFAULT_MAX_COLUMN_WIDTH,
  DEFAULT_MIN_COLUMN_WIDTH,
  type ResolvedColumn,
  type ResolvedColumns,
} from '../model/columns.js'
import type { DataGridSort } from '../types.js'
import { gridCellStyle, pinnedEdgeFor } from './cell-style.js'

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
      className="x-data-grid-header"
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
            className="x-data-grid-header-cell"
            data-column-id={column.id}
            tabIndex={-1}
            onKeyDown={(event) => {
              const cell = event.currentTarget
              if (event.target !== cell) return
              if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                const sibling =
                  event.key === 'ArrowRight' ? cell.nextElementSibling : cell.previousElementSibling
                if (sibling instanceof HTMLElement) {
                  event.preventDefault()
                  sibling.focus()
                }
                return
              }
              if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
                const control = cell.querySelector<HTMLElement>(
                  '.x-data-grid-sort, .x-data-grid-resize-handle',
                )
                if (control !== null) {
                  event.preventDefault()
                  control.focus()
                }
              }
            }}
            data-pinned={column.group === 'center' ? undefined : column.group}
            data-pinned-edge={pinnedEdgeFor(columns.visible, columnIndex)}
            data-align={column.column.align}
            style={gridCellStyle(column)}
            onDragOver={(event) => {
              event.preventDefault()
              if (event.dataTransfer !== null) event.dataTransfer.dropEffect = 'move'
            }}
            onDrop={(event) => {
              event.preventDefault()
              const sourceId = event.dataTransfer.getData('text/x-data-grid-column')
              if (sourceId !== '') onReorder(sourceId, column.id)
            }}
          >
            <div
              className="x-data-grid-header-label"
              draggable
              onDragStart={(event) => {
                event.dataTransfer.setData('text/x-data-grid-column', column.id)
                event.dataTransfer.effectAllowed = 'move'
              }}
            >
              {sortable ? (
                <button
                  type="button"
                  className="x-data-grid-sort"
                  tabIndex={-1}
                  onClick={(event) => onToggleSort(column.id, event.shiftKey)}
                  onKeyDown={(event) => {
                    if (event.key !== 'ArrowRight') return
                    const handle = event.currentTarget
                      .closest('[role="columnheader"]')
                      ?.querySelector<HTMLElement>('.x-data-grid-resize-handle')
                    if (handle !== null && handle !== undefined) {
                      event.preventDefault()
                      handle.focus()
                    }
                  }}
                >
                  <span className="x-data-grid-sort-label">{content}</span>
                  <span className="x-data-grid-sort-indicator" aria-hidden="true">
                    {direction === 'asc' ? '▲' : direction === 'desc' ? '▼' : ''}
                  </span>
                </button>
              ) : (
                <span className="x-data-grid-sort-label">{content}</span>
              )}
            </div>
            {column.column.resizable === false ? null : (
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label={`Resize ${column.id}`}
                aria-valuenow={Math.round(column.size)}
                aria-valuemin={column.column.minWidth ?? DEFAULT_MIN_COLUMN_WIDTH}
                aria-valuemax={column.column.maxWidth ?? DEFAULT_MAX_COLUMN_WIDTH}
                tabIndex={-1}
                className="x-data-grid-resize-handle"
                onPointerDown={(event) => onResizeStart(event, column)}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowLeft') {
                    event.preventDefault()
                    onResizeKey(column, -16)
                  } else if (event.key === 'ArrowRight') {
                    event.preventDefault()
                    onResizeKey(column, 16)
                  } else if (event.key === 'ArrowUp') {
                    const sort = event.currentTarget.parentElement?.querySelector<HTMLElement>(
                      '.x-data-grid-sort',
                    )
                    if (sort !== null && sort !== undefined) {
                      event.preventDefault()
                      sort.focus()
                    }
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
