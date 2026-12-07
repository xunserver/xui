import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, rmSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from '../architecture/helpers.ts'

type PackedManifest = {
  dependencies?: Record<string, string>
}

describe('data-grid packed manifest', () => {
  // The release workflow publishes this packed tarball, so the manifest must
  // not leak workspace: protocols to consumers.
  it('rewrites the workspace dependency to a normal semver range', () => {
    const root = repoRoot()
    const destination = mkdtempSync(path.join(os.tmpdir(), 'xui-grid-pack-'))

    try {
      execFileSync(
        'pnpm',
        ['--filter', '@xui/data-grid', 'pack', '--json', '--pack-destination', destination],
        { cwd: root, stdio: 'ignore' },
      )

      const tarball = readdirSync(destination).find((name) => name.endsWith('.tgz'))
      expect(tarball).toBeDefined()

      const manifest = JSON.parse(
        execFileSync('tar', ['-xOf', path.join(destination, tarball!), 'package/package.json'], {
          encoding: 'utf8',
        }),
      ) as PackedManifest

      const range = manifest.dependencies?.['@xui/react']
      expect(range).toBeDefined()
      expect(range).not.toContain('workspace:')
      expect(range).toMatch(/^[~^]?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/)
    } finally {
      rmSync(destination, { recursive: true, force: true })
    }
  }, 60_000)
})
