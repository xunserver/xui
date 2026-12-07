import { describe, expect, it } from 'vitest'
import {
  PLAYWRIGHT_BASE_PORTS,
  PORT_OFFSET_MAX,
  PORT_OFFSET_STEP,
  parsePortOffset,
  portsForOffset,
} from '../../playwright.ports.js'
import { readRepoText } from './helpers.ts'
import config from '../../playwright.config.js'

describe('Playwright port isolation', () => {
  it('parses strict slot offsets', () => {
    expect(parsePortOffset(undefined)).toBe(0)
    expect(parsePortOffset('3000')).toBe(3000)
    expect(parsePortOffset('6000')).toBe(6000)
    expect(parsePortOffset('60000')).toBe(60000)
    expect(parsePortOffset('03000')).toBe(3000)
    for (const invalid of ['-1', '1.5', 'abc', '', '0x10', '1e3', '1000', '2000', '10001', '62000', '63000']) {
      expect(() => parsePortOffset(invalid)).toThrow(/XUI_PW_PORT_OFFSET/)
    }
  })

  it('keeps every pair of slots disjoint and within the port range', () => {
    const bases = Object.values(PLAYWRIGHT_BASE_PORTS)
    const span = Math.max(...bases) - Math.min(...bases)
    expect(new Set(bases).size).toBe(bases.length)
    expect(PORT_OFFSET_STEP).toBeGreaterThan(span)
    const slots = Array.from(
      { length: PORT_OFFSET_MAX / PORT_OFFSET_STEP + 1 },
      (_, index) => index * PORT_OFFSET_STEP,
    )
    const seen = new Set<number>()
    for (const offset of slots) {
      const ports = Object.values(portsForOffset(offset))
      expect(new Set(ports).size).toBe(ports.length)
      for (const port of ports) {
        expect(port).toBeLessThanOrEqual(65_535)
        expect(seen.has(port), `port ${port} reused by offset ${offset}`).toBe(false)
        seen.add(port)
      }
    }
  })

  it('avoids browser-restricted unsafe ports in every slot', () => {
    const unsafe = new Set([
      2049, 3659, 4045, 5060, 5061, 6000, 6566, 6665, 6666, 6667, 6668, 6669, 6697, 10080,
    ])
    for (let offset = 0; offset <= PORT_OFFSET_MAX; offset += PORT_OFFSET_STEP) {
      for (const port of Object.values(portsForOffset(offset))) {
        expect(unsafe.has(port), `unsafe port ${port} at offset ${offset}`).toBe(false)
      }
    }
  })

  it('keeps project baseURLs aligned with webServer URLs', () => {
    const serverUrls = new Set(
      (config.webServer as Array<{ url: string }>).map((server) => new URL(server.url).port),
    )
    for (const project of config.projects ?? []) {
      const baseURL = project.use?.baseURL
      expect(baseURL, project.name).toBeTruthy()
      expect(serverUrls.has(new URL(baseURL as string).port), project.name).toBe(true)
    }
  })

  it('does not reuse an existing server unless explicitly opted in', () => {
    const servers = config.webServer as Array<{ reuseExistingServer?: boolean }>
    expect(servers.length).toBeGreaterThan(0)
    for (const server of servers) expect(server.reuseExistingServer).toBe(false)
  })

  it('sets the CI offset to 0', () => {
    expect(readRepoText('.github/workflows/ci.yml')).toContain('XUI_PW_PORT_OFFSET: "0"')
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
