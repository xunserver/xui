export type Skin = 'trading-dark' | 'company' | 'trading-light'
export type Density = 'compact' | 'default' | 'comfortable'

export const SKIN_STORAGE_KEY = 'xui.trading-terminal.skin'
export const DENSITY_STORAGE_KEY = 'xui.trading-terminal.density'

export const SKINS: readonly Skin[] = ['trading-dark', 'company', 'trading-light']
export const DENSITIES: readonly Density[] = ['compact', 'default', 'comfortable']

export const DEFAULT_SKIN: Skin = 'trading-dark'
export const DEFAULT_DENSITY: Density = 'compact'

export function isSkin(value: unknown): value is Skin {
  return typeof value === 'string' && (SKINS as readonly string[]).includes(value)
}

export function isDensity(value: unknown): value is Density {
  return typeof value === 'string' && (DENSITIES as readonly string[]).includes(value)
}

/**
 * A valid query value is a one-load override. An absent or invalid query value
 * falls back to a valid stored preference, then to the product default.
 * Query values are never written back to storage; only explicit UI changes are.
 */
export function resolveSkin(
  queryValue: string | null | undefined,
  storedValue: string | null | undefined,
): Skin {
  if (isSkin(queryValue)) return queryValue
  if (isSkin(storedValue)) return storedValue
  return DEFAULT_SKIN
}

export function resolveDensity(
  queryValue: string | null | undefined,
  storedValue: string | null | undefined,
): Density {
  if (isDensity(queryValue)) return queryValue
  if (isDensity(storedValue)) return storedValue
  return DEFAULT_DENSITY
}

export function readQuery(name: string, search?: string): string | null {
  const source =
    search ?? (typeof window === 'undefined' ? '' : window.location.search)
  if (source === '') return null
  return new URLSearchParams(source).get(name)
}

export function readStoredPreference(key: string): string | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeStoredPreference(key: string, value: string): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Storage can be unavailable in private or sandboxed contexts; the demo
    // keeps working with in-memory state for the current load.
  }
}
