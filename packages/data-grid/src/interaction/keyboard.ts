export interface GridKeyInput {
  readonly key: string
  readonly ctrlKey: boolean
  readonly metaKey: boolean
  readonly shiftKey: boolean
  readonly altKey: boolean
}

export interface GridKeyContext {
  readonly rowCount: number
  readonly columnCount: number
  readonly rowIndex: number
  readonly columnIndex: number
  readonly pageSize: number
}

export interface GridKeyResult {
  readonly rowIndex: number
  readonly columnIndex: number
  readonly handled: boolean
  readonly select: boolean
  readonly activate: boolean
}

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min
  return Math.min(max, Math.max(min, value))
}

export function nextGridCell(input: GridKeyInput, context: GridKeyContext): GridKeyResult {
  const { rowCount, columnCount, pageSize } = context
  if (rowCount <= 0 || columnCount <= 0) {
    return {
      rowIndex: context.rowIndex,
      columnIndex: context.columnIndex,
      handled: false,
      select: false,
      activate: false,
    }
  }

  const lastRow = rowCount - 1
  const lastColumn = columnCount - 1
  const row = clamp(context.rowIndex, 0, lastRow)
  const column = clamp(context.columnIndex, 0, lastColumn)
  const page = Math.max(1, Math.floor(pageSize))
  const modifier = input.ctrlKey || input.metaKey

  const result = (nextRow: number, nextColumn: number): GridKeyResult => ({
    rowIndex: clamp(nextRow, 0, lastRow),
    columnIndex: clamp(nextColumn, 0, lastColumn),
    handled: true,
    select: false,
    activate: false,
  })

  switch (input.key) {
    case 'ArrowUp':
      return result(row - 1, column)
    case 'ArrowDown':
      return result(row + 1, column)
    case 'ArrowLeft':
      return result(row, column - 1)
    case 'ArrowRight':
      return result(row, column + 1)
    case 'Home':
      return modifier ? result(0, 0) : result(row, 0)
    case 'End':
      return modifier ? result(lastRow, lastColumn) : result(row, lastColumn)
    case 'PageUp':
      return result(row - page, column)
    case 'PageDown':
      return result(row + page, column)
    case ' ':
      return {
        rowIndex: row,
        columnIndex: column,
        handled: true,
        select: true,
        activate: false,
      }
    case 'Enter':
      return {
        rowIndex: row,
        columnIndex: column,
        handled: true,
        select: false,
        activate: true,
      }
    default:
      return {
        rowIndex: row,
        columnIndex: column,
        handled: false,
        select: false,
        activate: false,
      }
  }
}
