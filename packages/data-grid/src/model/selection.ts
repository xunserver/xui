import type { DataGridRowId, DataGridSelectionMode } from '../types.js'

export function toggleRowSelection(
  mode: DataGridSelectionMode,
  current: readonly DataGridRowId[],
  rowId: DataGridRowId,
): readonly DataGridRowId[] {
  if (mode === 'none') return current
  if (mode === 'single') return current.includes(rowId) ? [] : [rowId]
  return current.includes(rowId)
    ? current.filter((id) => id !== rowId)
    : [...current, rowId]
}
