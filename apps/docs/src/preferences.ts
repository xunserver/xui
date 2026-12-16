export type ThemePreference = 'trading-dark' | 'trading-light'
export type DensityPreference = 'compact' | 'default' | 'comfortable'

const memory = new Map<string, string>()

export function readPreference(key: string): string | null {
  if (memory.has(key)) return memory.get(key) ?? null
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writePreference(key: string, value: string): void {
  memory.set(key, value)
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Storage can be unavailable or read-only; the in-memory preference applies.
  }
}

export function readThemePreference(): ThemePreference {
  return readPreference('x-docs-theme') === 'trading-light'
    ? 'trading-light'
    : 'trading-dark'
}

export function writeThemePreference(theme: ThemePreference): void {
  writePreference('x-docs-theme', theme)
}

export function readDensityPreference(): DensityPreference {
  const stored = readPreference('x-docs-density')
  return stored === 'compact' || stored === 'comfortable' ? stored : 'default'
}

export function writeDensityPreference(density: DensityPreference): void {
  writePreference('x-docs-density', density)
}
