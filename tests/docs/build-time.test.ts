import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import { repoRoot } from '../architecture/helpers.ts'
import {
  BUILD_TIME_ENV,
  BUILD_TIME_SOURCE,
  BUILD_TIME_SOURCE_ENV,
  createBuildPlan,
  createBuildTime,
} from '../../scripts/docs/build-site.mjs'

const root = repoRoot()
const dist = path.join(root, 'apps/docs/dist')
const buildPresent = existsSync(path.join(dist, 'index.html'))
const configFile = path.join(root, 'apps/docs/vite.config.ts')
const configRoot = path.join(root, 'apps/docs')
const requireFromDocs = createRequire(path.join(root, 'apps/docs/package.json'))
const { loadConfigFromFile } = (await import(
  pathToFileURL(requireFromDocs.resolve('vite')).href
)) as {
  loadConfigFromFile: (
    configEnv: { command: 'serve' | 'build'; mode: string },
    configFile?: string,
    configRoot?: string,
    logLevel?: 'info' | 'warn' | 'error' | 'silent',
  ) => Promise<{ config: { define?: Record<string, string> } } | null>
}

describe('docs build time', () => {
  it('generates one UTC ISO timestamp and shares it across client and SSR builds', () => {
    const fixed = new Date('2026-12-16T01:02:03.456Z')
    const buildTime = createBuildTime(() => fixed)
    expect(buildTime).toBe('2026-12-16T01:02:03.456Z')
    expect(buildTime.endsWith('Z')).toBe(true)
    expect(new Date(buildTime).toISOString()).toBe(buildTime)

    const plan = createBuildPlan({ now: () => fixed, baseEnv: { PATH: '/bin' } })
    expect(plan.buildTime).toBe(buildTime)
    expect(plan.steps.map((step) => step.name)).toEqual([
      'artifacts',
      'client',
      'ssr',
      'prerender',
    ])
    const client = plan.steps.find((step) => step.name === 'client')
    const ssr = plan.steps.find((step) => step.name === 'ssr')
    expect(client).toBeDefined()
    expect(ssr).toBeDefined()
    expect(client?.env[BUILD_TIME_ENV]).toBe(buildTime)
    expect(ssr?.env[BUILD_TIME_ENV]).toBe(buildTime)
    expect(client?.env[BUILD_TIME_ENV]).toBe(ssr?.env[BUILD_TIME_ENV])
    expect(client?.env[BUILD_TIME_SOURCE_ENV]).toBe(BUILD_TIME_SOURCE)
    expect(ssr?.env[BUILD_TIME_SOURCE_ENV]).toBe(BUILD_TIME_SOURCE)
    expect(client?.args).toEqual(['build'])
    expect(ssr?.args).toEqual([
      'build',
      '--ssr',
      'src/entry-server.tsx',
      '--outDir',
      'dist-ssr',
      '--emptyOutDir',
    ])
  })

  it('reads the shared timestamp in build mode and labels dev mode explicitly', async () => {
    const savedTime = process.env[BUILD_TIME_ENV]
    const savedSource = process.env[BUILD_TIME_SOURCE_ENV]
    try {
      delete process.env[BUILD_TIME_ENV]
      delete process.env[BUILD_TIME_SOURCE_ENV]
      const dev = await loadConfigFromFile(
        { command: 'serve', mode: 'development' },
        configFile,
        configRoot,
      )
      expect(JSON.parse(String(dev?.config.define?.__SITE_BUILD_TIME__))).toMatch(
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
      )
      expect(dev?.config.define?.__SITE_BUILD_TIME_SOURCE__).toBe(
        JSON.stringify('vite dev server start'),
      )

      await expect(
        loadConfigFromFile(
          { command: 'build', mode: 'production' },
          configFile,
          configRoot,
          'silent',
        ),
      ).rejects.toThrow(/X_DOCS_BUILD_TIME/)

      process.env[BUILD_TIME_ENV] = '2026-12-16T01:02:03.456Z'
      process.env[BUILD_TIME_SOURCE_ENV] = BUILD_TIME_SOURCE
      const build = await loadConfigFromFile(
        { command: 'build', mode: 'production' },
        configFile,
        configRoot,
      )
      expect(build?.config.define?.__SITE_BUILD_TIME__).toBe(
        JSON.stringify('2026-12-16T01:02:03.456Z'),
      )
      expect(build?.config.define?.__SITE_BUILD_TIME_SOURCE__).toBe(
        JSON.stringify(BUILD_TIME_SOURCE),
      )
    } finally {
      if (savedTime === undefined) delete process.env[BUILD_TIME_ENV]
      else process.env[BUILD_TIME_ENV] = savedTime
      if (savedSource === undefined) delete process.env[BUILD_TIME_SOURCE_ENV]
      else process.env[BUILD_TIME_SOURCE_ENV] = savedSource
    }
  })

  it.skipIf(!buildPresent)('keeps the generated timestamp out of machine files and agrees across pages', () => {
    const publicManifest = readFileSync(
      path.join(root, 'apps/docs/public/components.json'),
      'utf8',
    )
    expect(publicManifest).not.toContain('X_DOCS_BUILD_TIME')
    expect(publicManifest).not.toContain(BUILD_TIME_SOURCE)
    expect(publicManifest).not.toMatch(/2026-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z/)
    for (const name of ['llms.txt', 'llms-en.txt']) {
      expect(readFileSync(path.join(root, 'apps/docs/public', name), 'utf8')).not.toContain(
        BUILD_TIME_SOURCE,
      )
    }

    const zhHome = readFileSync(path.join(dist, 'index.html'), 'utf8')
    const enHome = readFileSync(path.join(dist, 'en/index.html'), 'utf8')
    const zhDate = /\d{4}-\d{2}-\d{2}/.exec(zhHome)?.[0]
    const enDate = /\d{4}-\d{2}-\d{2}/.exec(enHome)?.[0]
    expect(zhDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(enDate).toBe(zhDate)

    const assets = readdirSync(path.join(dist, 'assets'))
      .filter((name) => name.endsWith('.js'))
      .map((name) => readFileSync(path.join(dist, 'assets', name), 'utf8'))
      .join('\n')
    const bundleTime = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z/.exec(assets)?.[0]
    if (bundleTime !== undefined) expect(bundleTime.slice(0, 10)).toBe(zhDate)
  })

  it('uses env.d.ts declarations for the build time identifiers', () => {
    const types = readFileSync(path.join(root, 'apps/docs/src/env.d.ts'), 'utf8')
    expect(types).toContain('declare const __SITE_BUILD_TIME__: string')
    expect(types).toContain('declare const __SITE_BUILD_TIME_SOURCE__: string')
  })
})
