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

  it('defaults to a dry run and exposes publish selectors', () => {
    const inputs = yaml.slice(yaml.indexOf('inputs:'), yaml.indexOf('permissions:'))

    const dryRun = inputs.slice(inputs.indexOf('dry_run:'), inputs.indexOf('publish_core:'))
    expect(dryRun).toContain('type: boolean')
    expect(dryRun).toContain('default: true')

    const core = inputs.slice(
      inputs.indexOf('publish_core:'),
      inputs.indexOf('publish_data_grid:'),
    )
    expect(core).toContain('type: boolean')
    expect(core).toContain('default: true')

    const grid = inputs.slice(inputs.indexOf('publish_data_grid:'))
    expect(grid).toContain('type: boolean')
    expect(grid).toContain('default: false')
  })

  it('requires at least one publish target', () => {
    const start = yaml.indexOf('- name: Validate publish selection')
    expect(start).toBeGreaterThan(-1)

    const block = yaml.slice(start, yaml.indexOf('- name:', start + 10))
    expect(block).toContain('publish_core')
    expect(block).toContain('publish_data_grid')
    expect(block).toContain('separate runs')
    expect(block).toContain('::error::')
  })

  it('only runs the release job on main', () => {
    expect(yaml).toContain("if: github.ref == 'refs/heads/main'")
  })

  it('keeps write permission inside the tag job', () => {
    expect(yaml).toContain('contents: read')
    expect(yaml).toContain('id-token: write')

    const tagStart = yaml.indexOf('\n  tag:')
    expect(tagStart).toBeGreaterThan(-1)
    expect(yaml.slice(0, tagStart)).not.toContain('contents: write')
    expect(yaml.slice(tagStart)).toContain('contents: write')
  })

  it('publishes packed tarballs with npm and provenance', () => {
    for (const token of [
      'pnpm pack',
      'npm publish "$tgz"',
      '"${DRY[@]}"',
      '--provenance',
      '--dry-run',
      '--tag',
    ]) {
      expect(yaml).toContain(token)
    }
    expect(yaml).not.toContain('pnpm publish')
    expect(yaml).not.toContain('--filter "$pkg" publish')
    expect(yaml).toContain('environment: npm-publish')
  })

  it('locks dry-run flags into every publish command', () => {
    const dryRunAssignment =
      'if [ "${{ inputs.dry_run }}" = "true" ]; then DRY=(--dry-run); fi'
    expect(yaml.split(dryRunAssignment)).toHaveLength(3)

    const publishCommands = yaml
      .split('\n')
      .filter((line) => line.trim().startsWith('npm publish'))
    expect(publishCommands).toHaveLength(2)
    for (const command of publishCommands) {
      expect(command).toContain('npm publish "$tgz" "${DRY[@]}"')
    }
  })

  it('does not version packages in the workflow', () => {
    expect(yaml).not.toContain('changeset version')
    const runbook = readRepoText('docs/release/RELEASE.md')
    expect(runbook).toContain('changeset pre enter rc')
    expect(runbook).toContain(
      '临时把 @xui/data-grid 加入 .changeset/config.json 的 ignore',
    )
    expect(runbook).toContain('恢复为原来的四个 fixture')
    expect(runbook).toContain('changesets 3.0.3')
  })

  it('requires a temporary data-grid ignore in the 1.0.0 Version Packages PR', () => {
    const runbook = readRepoText('docs/release/RELEASE.md')
    const start = runbook.indexOf('### 4.4 转为正式版')
    expect(start).toBeGreaterThan(-1)

    const section = runbook.slice(start, runbook.indexOf('\n## 5.', start))
    expect(section).toContain('pnpm changeset pre exit')
    expect(section).toContain('1.0.0')
    expect(section).toContain('临时把 @xui/data-grid')
    expect(section).toContain('updateInternalDependencies: patch')
    expect(section).toContain('无条件')
  })

  it('runs the release gates and registry preflight before publishing', () => {
    expect(yaml).toContain('pnpm test:visual')
    expect(yaml).toContain('pnpm test:artifact')
    expect(yaml).toContain('npm view')
  })

  it('builds the trading terminal before browser tests', () => {
    expect(yaml).toContain('pnpm terminal:build')

    const terminalBuild = yaml.indexOf('- name: Terminal build')
    const browserTests = yaml.indexOf('- name: Browser tests')

    expect(terminalBuild).toBeGreaterThan(-1)
    expect(browserTests).toBeGreaterThan(-1)
    expect(terminalBuild).toBeLessThan(browserTests)
  })

  it('runs the contract freeze and packed release gates before publishing', () => {
    expect(yaml).toContain('pnpm contracts:check')
    expect(yaml).toContain('pnpm verify:release')
    expect(yaml).toContain('timeout-minutes: 60')

    const contractGate = yaml.indexOf('- name: Contract freeze check')
    const releaseGate = yaml.indexOf('- name: Release gate on packed artifacts')
    const firstPublish = yaml.indexOf('- name: Publish')

    expect(contractGate).toBeGreaterThan(-1)
    expect(releaseGate).toBeGreaterThan(-1)
    expect(firstPublish).toBeGreaterThan(-1)
    expect(contractGate).toBeLessThan(firstPublish)
    expect(releaseGate).toBeLessThan(firstPublish)
  })

  it('enforces Core-first data-grid releases and free tags', () => {
    const start = yaml.indexOf('- name: Preflight registry check')
    const publishStart = yaml.indexOf('- name: Publish Core packages')
    expect(start).toBeGreaterThan(-1)
    expect(publishStart).toBeGreaterThan(start)

    const preflight = yaml.slice(start, publishStart)
    expect(preflight).toContain('npm view "@xui/react@')
    expect(preflight).toContain('Publish Core first')
    expect(preflight).toContain('git ls-remote --tags')
    expect(preflight).toContain('refs/tags/v$CORE_VERSION')
    expect(preflight).toContain('data-grid-v$GRID_VERSION')
  })

  it('fails closed when the registry or tag check errors', () => {
    const start = yaml.indexOf('- name: Preflight registry check')
    const publishStart = yaml.indexOf('- name: Publish Core packages')
    const preflight = yaml.slice(start, publishStart)

    for (const token of ['E404', 'set +e', 'Registry check failed', 'Tag check failed']) {
      expect(preflight).toContain(token)
    }
    expect(preflight).toContain('STATUS=$?')
    expect(preflight).toContain('version --json')
    expect(preflight).toContain('error?.code')
    expect(preflight).not.toContain("grep -Eqi 'E404")
    expect(preflight).toContain('2>"$ERR"')
    expect(preflight).toContain('::warning::')
    expect(preflight).toContain('git ls-remote --tags')

    expect(preflight).toMatch(
      /::error::\$target is already published[\s\S]*?exit 1/,
    )

    const depStart = preflight.indexOf('REACT_VERSION="$(node -p')
    const depEnd = preflight.indexOf('if [ "${{ inputs.publish_core }}"', depStart)
    expect(depStart).toBeGreaterThan(-1)
    expect(depEnd).toBeGreaterThan(depStart)

    const dependencyBlock = preflight.slice(depStart, depEnd)
    expect(dependencyBlock).toContain('DEP_STATUS=$?')
    expect(dependencyBlock).toContain('DEP_CODE=')
    expect(dependencyBlock).toContain('version --json')
    expect(dependencyBlock).toContain('E404')
    expect(dependencyBlock).toContain('Registry check failed')
    expect(dependencyBlock).toContain('Publish Core first')
  })

  it('validates committed versions against the dist tag', () => {
    expect(yaml).toContain('Validate committed versions')
    expect(yaml).toContain('1.0.0-rc')
    expect(yaml).toContain('1.0.0')
    expect(yaml).toContain('0.*')
  })

  it('pins third-party actions to commit SHAs', () => {
    const pinned = [
      ['actions/checkout', '11d5960a326750d5838078e36cf38b85af677262', 'v4.4.0'],
      ['pnpm/action-setup', 'b906affcce14559ad1aafd4ab0e942779e9f58b1', 'v4.3.0'],
      ['actions/setup-node', '49933ea5288caeca8642d1e84afbd3f7d6820020', 'v4.4.0'],
    ] as const
    for (const [action, sha, version] of pinned) {
      expect(yaml).toContain(`uses: ${action}@${sha} # ${version}`)
      expect(yaml).not.toContain(`${action}@v4`)
    }
    expect(yaml).not.toContain('changesets/action')
  })

  it('publishes only the three Core packages from the Core step', () => {
    const coreStart = yaml.indexOf('- name: Publish Core packages')
    const gridStart = yaml.indexOf('- name: Publish DataGrid beta')
    expect(coreStart).toBeGreaterThan(-1)
    expect(gridStart).toBeGreaterThan(coreStart)

    const coreBlock = yaml.slice(coreStart, gridStart)
    expect(coreBlock).toContain('if: ${{ inputs.publish_core }}')
    expect(coreBlock).toContain('@xui/theme')
    expect(coreBlock).toContain('@xui/react')
    expect(coreBlock).toContain('@xui/tailwind')
    expect(coreBlock).not.toContain('@xui/data-grid')
  })

  it('publishes data-grid separately under the beta tag', () => {
    const gridStart = yaml.indexOf('- name: Publish DataGrid beta')
    expect(gridStart).toBeGreaterThan(-1)

    const gridBlock = yaml.slice(gridStart, yaml.indexOf('\n  tag:'))
    expect(gridBlock).toContain('if: ${{ inputs.publish_data_grid }}')
    expect(gridBlock).toContain('pack_and_publish @xui/data-grid beta')
    expect(gridBlock).toContain('npm publish "$tgz"')
  })

  it('lints workflows in CI', () => {
    const ci = readRepoText('.github/workflows/ci.yml')
    expect(ci).toContain('actionlint@v1.7.7')
  })

  it('creates tags and releases only after a real publish', () => {
    const tagStart = yaml.indexOf('\n  tag:')
    expect(tagStart).toBeGreaterThan(-1)

    const tagJob = yaml.slice(tagStart)
    expect(tagJob).toContain('needs: release')
    expect(tagJob).toContain('if: success() && inputs.dry_run == false')
    expect(tagJob).toContain('contents: write')
    expect(tagJob).toContain('gh release create')
    expect(tagJob).toContain('secrets.GITHUB_TOKEN')
    expect(tagJob).toContain('v$VERSION')
    expect(tagJob).toContain('data-grid-v$VERSION')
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
    expect(root.scripts['test:artifact']).toBe('vitest run tests/package-artifact')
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

  it('documents the Version Packages order and tarball verification', () => {
    const document = readRepoText('docs/release/RELEASE.md')
    expect(document).toContain('Phase 8 视觉基线合并')
    expect(document).toContain('Phase 11 Version Packages PR')
    expect(document).toContain('Release workflow')
    expect(document).toContain('test:artifact')
    expect(document).toContain('tsc')
    expect(document).toContain('SSR/RSC')
  })

  it('documents Core-first data-grid publishing and manual tag recovery', () => {
    const document = readRepoText('docs/release/RELEASE.md')
    expect(document).toContain('publish Core first')
    expect(document).toContain('@xui/react@<version>')
    expect(document).toContain('git tag v<version>')
    expect(document).toContain('gh release create v<version>')
  })

  it('documents the fail-closed preflight', () => {
    const document = readRepoText('docs/release/RELEASE.md')
    expect(document).toContain('fail-closed')
    expect(document).toContain('404')
  })

  it('documents the independent data-grid publish path', () => {
    const document = readRepoText('docs/release/RELEASE.md')
    expect(document).toContain('publish_core=false')
    expect(document).toContain('publish_data_grid=true')
    expect(document).toContain('--tag beta')
  })

  it('documents tarball publishing, separate runs, and build prerequisites', () => {
    const document = readRepoText('docs/release/RELEASE.md')
    expect(document).toContain('pnpm pack')
    expect(document).toContain('npm publish')
    expect(document).toContain('分两次运行')
    expect(document).toContain('先发 Core')
    expect(document).toContain('必须先执行 `pnpm build`')
    expect(document).toContain('复验')
    expect(document).toContain('warning')
  })

  it('documents partial Core publish recovery and lockfile commits', () => {
    const document = readRepoText('docs/release/RELEASE.md')
    expect(document).toContain('Core 串行发布部分失败')
    expect(document).toContain('判断发到哪一步')
    expect(document).toContain('npm view "@xui/theme@<version>" version --json')
    expect(document).toContain('不要直接整轮重跑')
    expect(document).toContain('pnpm-lock.yaml')
    expect(document).toContain('pnpm install --frozen-lockfile')
    expect(document.match(/git add \.changeset packages pnpm-lock\.yaml/g)).toHaveLength(2)
  })
})
