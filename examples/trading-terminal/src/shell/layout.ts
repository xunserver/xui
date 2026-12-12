import type { ResizableLayout } from '@xunserver/xui'

export type LayoutGroup = 'main' | 'center' | 'right'

export interface PersistedLayout {
  version: 1
  groups: Record<LayoutGroup, ResizableLayout>
}

export const DEFAULT_LAYOUT: PersistedLayout = {
  version: 1,
  groups: {
    main: { watchlist: '22%', center: '53%', right: '25%' },
    center: { chart: '62%', blotter: '38%' },
    right: { orderbook: '52%', orderentry: '48%' },
  },
}

const STORAGE_KEY = 'xui.trading-terminal.layout.v1'
const PERCENT = /^\d+(\.\d+)?%$/

export function validateLayout(value: unknown): value is ResizableLayout {
  if (value === null || typeof value !== 'object') return false
  const entries = Object.entries(value as Record<string, unknown>)
  if (entries.length === 0) return false
  let total = 0
  for (const [key, size] of entries) {
    if (key.length === 0 || typeof size !== 'string' || !PERCENT.test(size)) return false
    const percentage = Number.parseFloat(size)
    if (!Number.isFinite(percentage) || percentage <= 0 || percentage > 100) return false
    total += percentage
  }
  return total >= 99 && total <= 101
}

export function loadLayout(): PersistedLayout {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return DEFAULT_LAYOUT
    const parsed = JSON.parse(raw) as Partial<PersistedLayout>
    if (parsed.version !== 1 || parsed.groups === null || typeof parsed.groups !== 'object') {
      return DEFAULT_LAYOUT
    }
    const groups = parsed.groups as Partial<Record<LayoutGroup, unknown>>
    return {
      version: 1,
      groups: {
        main: validateLayout(groups.main) ? groups.main : DEFAULT_LAYOUT.groups.main,
        center: validateLayout(groups.center) ? groups.center : DEFAULT_LAYOUT.groups.center,
        right: validateLayout(groups.right) ? groups.right : DEFAULT_LAYOUT.groups.right,
      },
    }
  } catch {
    return DEFAULT_LAYOUT
  }
}

export function persistGroup(group: LayoutGroup, layout: ResizableLayout): void {
  const current = loadLayout()
  const next: PersistedLayout = {
    version: 1,
    groups: { ...current.groups, [group]: layout },
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
}

export function clearLayout(): void {
  localStorage.removeItem(STORAGE_KEY)
}
