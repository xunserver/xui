import type { CSSProperties, ReactNode } from 'react'

export type DataGridRowId = string
export type DataGridSelectionMode = 'none' | 'single' | 'multiple'

export interface DataGridSort {
  readonly id: string
  readonly desc: boolean
}

export interface DataGridColumnPinning {
  readonly left: readonly string[]
  readonly right: readonly string[]
}

export interface DataGridState {
  readonly sorting: readonly DataGridSort[]
  readonly rowSelection: readonly DataGridRowId[]
  readonly columnOrder: readonly string[]
  readonly columnVisibility: Readonly<Record<string, boolean>>
  readonly columnSizing: Readonly<Record<string, number>>
  readonly columnPinning: DataGridColumnPinning
}

export type DataGridStateUpdater =
  | DataGridState
  | ((previous: DataGridState) => DataGridState)

export interface DataGridHeaderContext<T> {
  readonly column: DataGridColumn<T>
  readonly sortDirection: 'asc' | 'desc' | false
}

export interface DataGridCellContext<T> {
  readonly row: T
  readonly rowId: DataGridRowId
  readonly column: DataGridColumn<T>
  readonly rowIndex: number
  readonly columnIndex: number
  readonly value: unknown
  readonly realtimeValue: unknown
}

export interface DataGridColumn<T> {
  readonly id: string
  readonly header: ReactNode | ((context: DataGridHeaderContext<T>) => ReactNode)
  readonly accessor?: ((row: T) => unknown) | undefined
  readonly cell?: ((context: DataGridCellContext<T>) => ReactNode) | undefined
  readonly sortable?: boolean | undefined
  readonly sortComparator?: ((a: T, b: T) => number) | undefined
  readonly resizable?: boolean | undefined
  readonly width?: number | undefined
  readonly minWidth?: number | undefined
  readonly maxWidth?: number | undefined
  readonly align?: 'start' | 'center' | 'end' | undefined
}

export interface DataGridCellKey {
  readonly rowId: DataGridRowId
  readonly columnId: string
}

export interface DataGridRealtimeStore<TValue = unknown> {
  subscribe(key: DataGridCellKey, listener: () => void): () => void
  getSnapshot(key: DataGridCellKey): TValue
  getServerSnapshot?(key: DataGridCellKey): TValue
}

export interface DataGridRealtimeOptions<TValue = unknown> {
  readonly store: DataGridRealtimeStore<TValue>
  readonly columnIds?: readonly string[] | undefined
  readonly active?: boolean | undefined
}

export interface DataGridScrollOptions {
  readonly align?: 'start' | 'center' | 'end' | 'auto'
}

export interface DataGridHandle {
  /** Root grid element. */
  readonly element: HTMLDivElement | null
  /** Focus the cell at a row id and column id. */
  focusCell(rowId: DataGridRowId, columnId: string): void
  /** Scroll a row into view, optionally aligned. */
  scrollToRow(rowId: DataGridRowId, options?: DataGridScrollOptions): void
  /** Scroll to a row index. */
  scrollToIndex(index: number, options?: DataGridScrollOptions): void
  /** Visible row range, or null before layout. */
  getVisibleRange(): { startIndex: number; endIndex: number } | null
  /** Current controlled or uncontrolled state snapshot. */
  getState(): DataGridState
  /** Apply a state updater. */
  setState(updater: DataGridStateUpdater): void
  /** Replace the sorting model. */
  setSorting(sorting: readonly DataGridSort[]): void
  /** Toggle sorting for one column. */
  toggleSort(columnId: string, additive?: boolean): void
  /** Replace the selected row ids. */
  setRowSelection(rowIds: readonly DataGridRowId[]): void
  /** Show or hide one column. */
  setColumnVisibility(columnId: string, visible: boolean): void
  /** Pin a column to an edge, or unpin it. */
  setColumnPinned(columnId: string, position: 'left' | 'right' | false): void
  /** Replace the visible column order. */
  setColumnOrder(columnIds: readonly string[]): void
  /** Set a column's pixel width. */
  setColumnSize(columnId: string, width: number): void
  /** Move a column to a target index. */
  moveColumn(columnId: string, targetIndex: number): void
}

export interface DataGridProps<T> {
  readonly rows: readonly T[]
  readonly columns: readonly DataGridColumn<T>[]
  readonly getRowId: (row: T) => DataGridRowId
  readonly rowHeight?: number | undefined
  readonly overscan?: number | undefined
  readonly height?: number | string | undefined
  readonly selectionMode?: DataGridSelectionMode | undefined
  readonly manualSorting?: boolean | undefined
  readonly state?: Partial<DataGridState> | undefined
  readonly defaultState?: Partial<DataGridState> | undefined
  readonly onStateChange?: ((state: DataGridState) => void) | undefined
  readonly onRowActivate?: ((row: T) => void) | undefined
  readonly realtime?: DataGridRealtimeOptions | undefined
  readonly active?: boolean | undefined
  readonly emptyMessage?: ReactNode
  readonly getRowLabel?: ((row: T) => string) | undefined
  readonly className?: string | undefined
  readonly style?: CSSProperties | undefined
  readonly id?: string | undefined
  readonly 'aria-label'?: string | undefined
  readonly 'aria-labelledby'?: string | undefined
  readonly 'aria-describedby'?: string | undefined
  readonly 'data-testid'?: string | undefined
}
