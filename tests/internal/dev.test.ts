import { afterEach, describe, expect, it, vi } from 'vitest'
import { isDevelopment } from '../../packages/react/src/internal/dev.ts'

describe('isDevelopment', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('treats a missing process as development', () => {
    vi.stubGlobal('process', undefined)
    expect(isDevelopment()).toBe(true)
  })

  it('is false only when NODE_ENV is production', () => {
    vi.stubGlobal('process', { env: { NODE_ENV: 'production' } })
    expect(isDevelopment()).toBe(false)
  })

  it('is true for a non-production NODE_ENV', () => {
    vi.stubGlobal('process', { env: { NODE_ENV: 'test' } })
    expect(isDevelopment()).toBe(true)
  })
})
