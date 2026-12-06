export { compareValues, getColumnValue, sortRows } from './values.js'

export function nextSorting(
  current: readonly { readonly id: string; readonly desc: boolean }[],
  columnId: string,
  additive: boolean,
): readonly { readonly id: string; readonly desc: boolean }[] {
  const existing = current.find((sort) => sort.id === columnId)

  if (existing === undefined) {
    const next = { id: columnId, desc: false }
    return additive ? [...current, next] : [next]
  }

  if (!existing.desc) {
    const next = { id: columnId, desc: true }
    return additive
      ? current.map((sort) => (sort.id === columnId ? next : sort))
      : [next]
  }

  return additive ? current.filter((sort) => sort.id !== columnId) : []
}
