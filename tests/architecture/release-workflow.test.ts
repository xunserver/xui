import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { readRepoJson, readRepoText, repoRoot } from './helpers.ts'

type Pkg = {
  name: string
  license?: string
  repository?: {
    type?: string
    url?: string
    directory?: string
  }
  files?: string[]
  engines?: {
    node?: string
  }
  publishConfig?: {
    access?: string
    provenance?: boolean
  }
  peerDependencies?: Record<string, string>
}

type RootPackage = { scripts: Record<string, string> }

const packages = [
  { directory: 'packages/theme', hasPeers: false },
  { directory: 'packages/react', hasPeers: true },
  { directory: 'packages/tailwind', hasPeers: true },
  { directory: 'packages/data-grid', hasPeers: true },
] as const

describe('release workflow', () => {
  const yaml = readRepoText('.github/workflows/release.yml')

  it('is manually dispatched only', () => {
    expect(yaml).toContain('workflow_dispatch:')
    expect(yaml).not.toContain('push:')
    expect(yaml).not.toContain('pull_request:')
  })

  it('defaults to a dry run', () => {
    const dryRunInput = yaml.slice(
      yaml.indexOf('dry_run:'),
      yaml.indexOf('publish_data_grid:'),
    )
    expect(dryRunInput).toContain('type: boolean')
    expect(dryRunInput).toContain('default: true')
  })

  it('requests minimal permissions plus OIDC for provenance', () => {
    expect(yaml).toContain('contents: read')
    expect(yaml).toContain('id-token: write')
    expect(yaml).not.toContain('contents: write')
  })

  it('publishes with provenance, dry-run support, and dist-tags', () => {
    for (const token of ['--provenance', '--dry-run', '--tag', 'rc', 'latest']) {
      expect(yaml).toContain(token)
    }
    expect(yaml).toContain('environment: npm-publish')
  })

  it('runs the release gates before publishing', () => {
    expect(yaml).toContain('pnpm test:visual')
    expect(yaml).toContain('pnpm changeset version')
    expect(yaml).toContain('pnpm test:artifact')
  })

  it('publishes only the three Core packages from the Core step', () => {
    const coreStart = yaml.indexOf('- name: Publish Core packages')
    const gridStart = yaml.indexOf('- name: Publish DataGrid beta')
    expect(coreStart).toBeGreaterThan(-1)
    expect(gridStart).toBeGreaterThan(coreStart)

    const coreBlock = yaml.slice(coreStart, gridStart)
    expect(coreBlock).toContain('@xui/theme')
    expect(coreBlock).toContain('@xui/react')
    expect(coreBlock).toContain('@xui/tailwind')
    expect(coreBlock).not.toContain('@xui/data-grid')
  })

  it('publishes data-grid separately under the beta tag', () => {
    const gridStart = yaml.indexOf('- name: Publish DataGrid beta')
    expect(gridStart).toBeGreaterThan(-1)

    const gridBlock = yaml.slice(gridStart)
    expect(gridBlock).toContain('@xui/data-grid')
    expect(gridBlock).toContain('--tag beta')
    expect(gridBlock).toContain('0.*')
  })

  it('avoids token-based and wildcard publishing', () => {
    for (const forbidden of [
      'changeset publish',
      'pnpm -r publish',
      '--filter "./packages/**"',
      'NPM_TOKEN',
    ]) {
      expect(yaml).not.toContain(forbidden)
    }
    expect(yaml).not.toMatch(/secrets\.[A-Za-z0-9_]*NPM/i)
  })
})

describe('release metadata', () => {
  it('wires the artifact test script', () => {
    const root = readRepoJson<RootPackage>('package.json')
    expect(root.scripts['test:artifact']).toBe(
      'vitest run tests/package-artifact/packed-install.test.ts',
    )
  })

  it.each(packages)('$directory declares repository and publish fields', ({ directory, hasPeers }) => {
    const pkg = readRepoJson<Pkg>(`${directory}/package.json`)
    expect(pkg.repository?.url).toBe('git+https://github.com/xunserver/xui.git')
    expect(pkg.repository?.directory).toBe(directory)
    expect(pkg.license).toBe('MIT')
    expect(pkg.files).toEqual(expect.arrayContaining(['LICENSE', 'README.md']))
    expect(pkg.publishConfig?.access).toBe('public')
    expect(pkg.publishConfig?.provenance).toBe(true)
    expect(pkg.engines?.node).toBe('>=22.13.0')
    if (hasPeers) {
      expect(Object.keys(pkg.peerDependencies ?? {}).length).toBeGreaterThan(0)
    }
  })

  it.each(packages)('$directory ships a LICENSE identical to the root license', ({ directory }) => {
    const licensePath = `${directory}/LICENSE`
    expect(existsSync(path.join(repoRoot(), licensePath))).toBe(true)
    expect(readRepoText(licensePath)).toBe(readRepoText('LICENSE'))
  })
})

describe('release runbook', () => {
  it('documents the RC, 1.0.0, owner configuration, and rollback flow', () => {
    const document = readRepoText('docs/release/RELEASE.md')
    for (const token of [
      '1.0.0-rc',
      '1.0.0',
      'Trusted Publishing',
      'npm-publish',
      'branch protection',
      'dist-tag',
      'rollback',
    ]) {
      expect(document).toContain(token)
    }
  })
})
