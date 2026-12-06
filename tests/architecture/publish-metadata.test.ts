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

const packages = [
  { name: '@xui/theme', directory: 'packages/theme' },
  { name: '@xui/react', directory: 'packages/react' },
  { name: '@xui/tailwind', directory: 'packages/tailwind' },
  { name: '@xui/data-grid', directory: 'packages/data-grid' },
] as const

describe('publish metadata', () => {
  it.each(packages)('$name points at its repository directory', ({ name, directory }) => {
    const pkg = readRepoJson<Pkg>(`${directory}/package.json`)
    expect(pkg.name).toBe(name)
    expect(pkg.repository?.type).toBe('git')
    expect(pkg.repository?.url).toBe('git+https://github.com/xunserver/xui.git')
    expect(pkg.repository?.directory).toBe(directory)
  })

  it.each(packages)('$name ships the repository LICENSE', ({ directory }) => {
    const license = `${directory}/LICENSE`
    expect(existsSync(path.join(repoRoot(), license))).toBe(true)
    expect(readRepoText(license)).toBe(readRepoText('LICENSE'))
  })
})
