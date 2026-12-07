import { describe, expect, it } from 'vitest'
import {
  PLAYWRIGHT_BASE_PORTS,
  parsePortOffset,
  portsForOffset,
} from '../../playwright.ports.js'
import { readRepoText } from './helpers.ts'

describe('Playwright port isolation', () => {
  it('parses and validates the offset', () => {
    expect(parsePortOffset(undefined)).toBe(0)
    expect(parsePortOffset('4000')).toBe(4000)
    for (const invalid of ['-1', '1.5', 'abc', '10001']) {
      expect(() => parsePortOffset(invalid)).toThrow(/XUI_PW_PORT_OFFSET/)
    }
  })

  it('shifts every server by the offset', () => {
    const first = portsForOffset(0)
    const second = portsForOffset(2000)
    expect(first).toEqual(PLAYWRIGHT_BASE_PORTS)
    for (const [name, base] of Object.entries(PLAYWRIGHT_BASE_PORTS)) {
      expect(second[name as keyof typeof PLAYWRIGHT_BASE_PORTS]).toBe(base + 2000)
    }
    expect(new Set(Object.values(first))).not.toEqual(new Set(Object.values(second)))
  })

  it('does not reuse servers by default and documents the offset', () => {
    const config = readRepoText('playwright.config.ts')
    expect(config).toContain('XUI_PW_PORT_OFFSET')
    expect(config).toContain('XUI_REUSE_SERVERS')
    expect(config).toContain('timeout: 120_000')
    expect(config).toContain('workers: 4')
    expect(config).toContain('strictPort')
    const readme = readRepoText('README.md')
    expect(readme).toContain('XUI_PW_PORT_OFFSET')
    expect(readme).toContain('XUI_REUSE_SERVERS')
  })
})
