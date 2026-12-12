import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { readRepoJson, readRepoText, repoRoot } from './helpers.ts'

type Pkg = {
  name: string
  repository?: {
    type: string
    url: string
    directory?: string
  }
}

describe('publish metadata', () => {
  it('points the single package at its repository directory', () => {
    const pkg = readRepoJson<Pkg>('packages/xui/package.json')
    expect(pkg.name).toBe('@xunserver/xui')
    expect(pkg.repository?.type).toBe('git')
    expect(pkg.repository?.url).toBe('git+https://github.com/xunserver/xui.git')
    expect(pkg.repository?.directory).toBe('packages/xui')
  })

  it('ships the repository LICENSE', () => {
    const license = 'packages/xui/LICENSE'
    expect(existsSync(path.join(repoRoot(), license))).toBe(true)
    expect(readRepoText(license)).toBe(readRepoText('LICENSE'))
  })
})
