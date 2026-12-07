// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_LAYOUT,
  clearLayout,
  loadLayout,
  persistGroup,
  validateLayout,
} from '../../examples/trading-terminal/src/shell/layout.js'

beforeEach(() => {
  localStorage.clear()
})

describe('trading terminal layout persistence', () => {
  it('accepts valid percentage layouts and rejects bad units or totals', () => {
    expect(validateLayout({ a: '50%', b: '50%' })).toBe(true)
    expect(validateLayout({ a: '50px', b: '50%' })).toBe(false)
    expect(validateLayout({ a: '120%', b: '20%' })).toBe(false)
    expect(validateLayout({ a: '10%', b: '10%' })).toBe(false)
  })

  it('falls back to defaults for malformed JSON, wrong version, and missing groups', () => {
    localStorage.setItem('xui.trading-terminal.layout.v1', '{not-json')
    expect(loadLayout()).toEqual(DEFAULT_LAYOUT)

    localStorage.setItem(
      'xui.trading-terminal.layout.v1',
      JSON.stringify({ version: 2, groups: DEFAULT_LAYOUT.groups }),
    )
    expect(loadLayout()).toEqual(DEFAULT_LAYOUT)

    localStorage.setItem(
      'xui.trading-terminal.layout.v1',
      JSON.stringify({ version: 1, groups: { main: { a: '100%' } } }),
    )
    expect(loadLayout().groups.center).toEqual(DEFAULT_LAYOUT.groups.center)
    expect(loadLayout().groups.right).toEqual(DEFAULT_LAYOUT.groups.right)
  })

  it('merges one group and clears back to defaults', () => {
    persistGroup('main', { watchlist: '30%', center: '45%', right: '25%' })
    persistGroup('right', { orderbook: '60%', orderentry: '40%' })
    const stored = loadLayout()
    expect(stored.groups.main).toEqual({ watchlist: '30%', center: '45%', right: '25%' })
    expect(stored.groups.center).toEqual(DEFAULT_LAYOUT.groups.center)
    expect(stored.groups.right).toEqual({ orderbook: '60%', orderentry: '40%' })
    clearLayout()
    expect(loadLayout()).toEqual(DEFAULT_LAYOUT)
  })
})
