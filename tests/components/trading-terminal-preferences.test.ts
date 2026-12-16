// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import {
  DENSITY_STORAGE_KEY,
  SKIN_STORAGE_KEY,
  isDensity,
  isSkin,
  readQuery,
  readStoredPreference,
  resolveDensity,
  resolveSkin,
  writeStoredPreference,
} from '../../examples/trading-terminal/src/preferences.js'

beforeEach(() => {
  localStorage.clear()
})

describe('trading terminal preferences', () => {
  it('accepts only the three terminal skins and three densities', () => {
    expect(isSkin('trading-dark')).toBe(true)
    expect(isSkin('trading-light')).toBe(true)
    expect(isSkin('company')).toBe(true)
    expect(isSkin('light')).toBe(false)
    expect(isSkin(null)).toBe(false)
    expect(isDensity('compact')).toBe(true)
    expect(isDensity('default')).toBe(true)
    expect(isDensity('comfortable')).toBe(true)
    expect(isDensity('dense')).toBe(false)
  })

  it('lets a valid skin query win, including explicit dark over stored company', () => {
    expect(resolveSkin('trading-dark', 'company')).toBe('trading-dark')
    expect(resolveSkin('trading-light', 'company')).toBe('trading-light')
    expect(resolveSkin('company', 'trading-dark')).toBe('company')
  })

  it('restores a valid stored skin when the query is absent or invalid', () => {
    expect(resolveSkin(null, 'company')).toBe('company')
    expect(resolveSkin('bogus', 'company')).toBe('company')
    expect(resolveSkin(undefined, 'trading-light')).toBe('trading-light')
    expect(resolveSkin(null, null)).toBe('trading-dark')
    expect(resolveSkin('bogus', 'bogus')).toBe('trading-dark')
  })

  it('applies the same precedence to density with compact as the default', () => {
    expect(resolveDensity('comfortable', 'compact')).toBe('comfortable')
    expect(resolveDensity(null, 'default')).toBe('default')
    expect(resolveDensity('bogus', 'comfortable')).toBe('comfortable')
    expect(resolveDensity('bogus', 'bogus')).toBe('compact')
  })

  it('reads query values and storage without writing query overrides back', () => {
    writeStoredPreference(SKIN_STORAGE_KEY, 'company')
    expect(readQuery('skin', '?skin=trading-light')).toBe('trading-light')
    expect(readQuery('skin', '?static=1')).toBeNull()
    expect(resolveSkin(readQuery('skin', '?skin=trading-dark'), readStoredPreference(SKIN_STORAGE_KEY))).toBe(
      'trading-dark',
    )
    expect(readStoredPreference(SKIN_STORAGE_KEY)).toBe('company')
    writeStoredPreference(DENSITY_STORAGE_KEY, 'comfortable')
    expect(readStoredPreference(DENSITY_STORAGE_KEY)).toBe('comfortable')
  })
})
