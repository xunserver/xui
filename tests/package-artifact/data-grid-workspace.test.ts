import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, rmSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { repoRoot } from '../architecture/helpers.ts'

type PackedManifest = {
  name: string
  dependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
}

describe('packed manifest', () => {
  // The release workflow publishes this tarball, so it must contain one
  // manifest and no workspace protocols or internal package dependencies.
  it('contains exactly one manifest with no internal dependencies', () => {
    const root = repoRoot()
    const destination = mkdtempSync(path.join(os.tmpdir(), 'xui-pack-'))

    try {
      execFileSync(
        'pnpm',
        ['--filter', '@xunserver/xui', 'pack', '--json', '--pack-destination', destination],
        { cwd: root, stdio: 'ignore' },
      )

      const tarball = readdirSync(destination).find((name) => name.endsWith('.tgz'))
      expect(tarball).toBeDefined()

      const entries = execFileSync('tar', ['-tzf', path.join(destination, tarball!)], {
        encoding: 'utf8',
      })
        .split('\n')
        .filter(Boolean)
      expect(entries.filter((entry) => entry.endsWith('package.json'))).toEqual([
        'package/package.json',
      ])

      const manifest = JSON.parse(
        execFileSync('tar', ['-xOf', path.join(destination, tarball!), 'package/package.json'], {
          encoding: 'utf8',
        }),
      ) as PackedManifest
      expect(manifest.name).toBe('@xunserver/xui')
      for (const [name, range] of Object.entries({
        ...manifest.dependencies,
        ...manifest.peerDependencies,
      })) {
        expect(name.startsWith('@xui/'), name).toBe(false)
        expect(name === '@xunserver/xui', name).toBe(false)
        expect(String(range).startsWith('workspace:'), name).toBe(false)
      }
    } finally {
      rmSync(destination, { recursive: true, force: true })
    }
  }, 60_000)
})
