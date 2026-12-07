import { describe, expect, it } from 'vitest'
import { readRepoText } from './helpers.ts'

describe('ci workflow', () => {
  it('runs verify and browser tests on Node 22 with pnpm 11', () => {
    const yaml = readRepoText('.github/workflows/ci.yml')
    expect(yaml).toContain('node-version: 22')
    expect(yaml).toContain('version: 11.25.0')
    expect(yaml).toContain('pnpm install --frozen-lockfile')
    expect(yaml).toContain('pnpm exec playwright install chromium --with-deps')
    expect(yaml).toContain('pnpm verify')
    expect(yaml).toContain('pnpm docs:check')
    expect(yaml).toContain('pnpm test:docs')
    expect(yaml).toContain('pnpm bench:data-grid:check')
    expect(yaml).toContain('pnpm test:browser')
    expect(yaml).toContain('permissions:')
    expect(yaml).toContain('concurrency:')
    expect(yaml).toContain('timeout-minutes:')
    expect(yaml).toContain('actions/upload-artifact@v4')
    expect(yaml).toContain('if: failure()')
  })
})
