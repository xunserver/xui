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

describe('release workflow', () => {
  const yaml = readRepoText('.github/workflows/release.yml')

  it('is manually dispatched only and defaults to a dry run', () => {
    expect(yaml).toContain('workflow_dispatch:')
    expect(yaml).not.toContain('push:')
    expect(yaml).not.toContain('pull_request:')
    expect(yaml).toContain('dry_run:')
    expect(yaml).toContain('type: boolean')
    expect(yaml).toContain('default: true')
  })

  it('exposes only the dist-tag selector for the single package', () => {
    expect(yaml).toContain('dist_tag:')
    expect(yaml).toContain('- rc')
    expect(yaml).toContain('- latest')
    expect(yaml).not.toContain('publish_core')
    expect(yaml).not.toContain('publish_data_grid')
  })

  it('only runs the release job on main under the npm-publish environment', () => {
    expect(yaml).toContain("if: github.ref == 'refs/heads/main'")
    expect(yaml).toContain('environment: npm-publish')
  })

  it('keeps write permission inside the tag job', () => {
    expect(yaml).toContain('contents: read')
    expect(yaml).toContain('id-token: write')

    const tagStart = yaml.indexOf('\n  tag:')
    expect(tagStart).toBeGreaterThan(-1)
    expect(yaml.slice(0, tagStart)).not.toContain('contents: write')
    expect(yaml.slice(tagStart)).toContain('contents: write')
  })

  it('installs an npm CLI that supports trusted publishing', () => {
    expect(yaml).toContain('npm install --global npm@11.5.1')
    expect(yaml).toContain('npm --version')
    expect(yaml).toContain('11.5.1')
  })

  it('packs one tarball and publishes it with npm, provenance, and public access', () => {
    for (const token of [
      'pnpm --filter @xunserver/xui pack',
      'npm publish "$TGZ"',
      '"${DRY[@]}"',
      '--provenance',
      '--access public',
      '--dry-run',
      '--tag',
      'expected exactly one package.json in the tarball',
    ]) {
      expect(yaml).toContain(token)
    }
    expect(yaml).not.toContain('pnpm publish')
    expect(yaml).not.toContain('@xunserver/xui/data-grid')
    expect(yaml).not.toContain('@xunserver/xui/theme.css')
    expect(yaml).not.toContain('@xunserver/xui/tailwind')
  })

  it('locks the dry-run flag into the publish command', () => {
    expect(yaml).toContain(
      'if [ "${{ inputs.dry_run }}" = "true" ]; then DRY=(--dry-run); fi',
    )
    const publishCommands = yaml
      .split('\n')
      .filter((line) => line.trim().startsWith('npm publish'))
    expect(publishCommands).toHaveLength(1)
    expect(publishCommands[0]).toContain('npm publish "$TGZ" "${DRY[@]}"')
  })

  it('does not version packages in the workflow', () => {
    expect(yaml).not.toContain('changeset version')
  })

  it('runs the release gates and registry preflight before publishing', () => {
    for (const token of [
      'pnpm verify',
      'pnpm test:visual',
      'pnpm test:artifact',
      'pnpm contracts:check',
      'pnpm verify:release',
      'npm view',
    ]) {
      expect(yaml).toContain(token)
    }
  })

  it('builds the trading terminal before browser tests', () => {
    const terminalBuild = yaml.indexOf('- name: Terminal build')
    const browserTests = yaml.indexOf('- name: Browser tests')
    expect(terminalBuild).toBeGreaterThan(-1)
    expect(browserTests).toBeGreaterThan(-1)
    expect(terminalBuild).toBeLessThan(browserTests)
  })

  it('runs the contract and packed release gates before publishing', () => {
    const contractGate = yaml.indexOf('- name: Contract freeze check')
    const releaseGate = yaml.indexOf('- name: Release gate on packed artifacts')
    const pack = yaml.indexOf('- name: Pack and validate tarball')
    const publish = yaml.indexOf('- name: Publish @xunserver/xui')

    expect(contractGate).toBeGreaterThan(-1)
    expect(releaseGate).toBeGreaterThan(-1)
    expect(pack).toBeGreaterThan(-1)
    expect(publish).toBeGreaterThan(-1)
    expect(contractGate).toBeLessThan(publish)
    expect(releaseGate).toBeLessThan(publish)
    expect(pack).toBeLessThan(publish)
  })

  it('validates the committed version against the dist tag', () => {
    expect(yaml).toContain('Validate committed version')
    expect(yaml).toContain('^[0-9]+\\.[0-9]+\\.[0-9]+-rc\\.[0-9]+$')
    expect(yaml).toContain('^[0-9]+\\.[0-9]+\\.[0-9]+$')
    expect(yaml).not.toContain("elif [ \"$VERSION\" != \"1.0.0\" ]")
  })

  it('fails closed when the registry or tag check errors', () => {
    const start = yaml.indexOf('- name: Preflight registry and tag')
    const publish = yaml.indexOf('- name: Pack and publish')
    const preflight = yaml.slice(start, publish)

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
    expect(preflight).toContain('refs/tags/v$VERSION')
    expect(preflight).toMatch(/::error::\$TARGET is already published[\s\S]*?exit 1/)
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

  it('creates one tag and release only after a real publish', () => {
    const tagStart = yaml.indexOf('\n  tag:')
    expect(tagStart).toBeGreaterThan(-1)

    const tagJob = yaml.slice(tagStart)
    expect(tagJob).toContain('needs: release')
    expect(tagJob).toContain('if: success() && inputs.dry_run == false')
    expect(tagJob).toContain('contents: write')
    expect(tagJob).toContain('gh release create')
    expect(tagJob).toContain('secrets.GITHUB_TOKEN')
    expect(tagJob).toContain('v$VERSION')
    expect(tagJob).not.toContain('data-grid-v')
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

  it('lints workflows in CI', () => {
    expect(readRepoText('.github/workflows/ci.yml')).toContain('actionlint@v1.7.7')
  })
})

describe('release metadata', () => {
  it('wires the artifact test script', () => {
    const root = readRepoJson<RootPackage>('package.json')
    expect(root.scripts['test:artifact']).toBe('vitest run tests/package-artifact')
  })

  it('declares repository, publish, license, and engine fields', () => {
    const pkg = readRepoJson<Pkg>('packages/xui/package.json')
    expect(pkg.name).toBe('@xunserver/xui')
    expect(pkg.repository?.url).toBe('git+https://github.com/xunserver/xui.git')
    expect(pkg.repository?.directory).toBe('packages/xui')
    expect(pkg.license).toBe('MIT')
    expect(pkg.files).toEqual(expect.arrayContaining(['LICENSE', 'README.md']))
    expect(pkg.publishConfig?.access).toBe('public')
    expect(pkg.publishConfig?.provenance).toBe(true)
    expect(pkg.engines?.node).toBe('>=22.13.0')
    expect(Object.keys(pkg.peerDependencies ?? {}).length).toBeGreaterThan(0)
  })

  it('ships a LICENSE identical to the root license', () => {
    const licensePath = 'packages/xui/LICENSE'
    expect(existsSync(path.join(repoRoot(), licensePath))).toBe(true)
    expect(readRepoText(licensePath)).toBe(readRepoText('LICENSE'))
  })
})

describe('release runbook', () => {
  const document = readRepoText('docs/release/RELEASE.md')

  it('documents the single package, RC, 1.0.0, and rollback flow', () => {
    for (const token of [
      '@xunserver/xui',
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
    expect(document).not.toContain('@xunserver/xui/theme.css` |')
    expect(document).not.toContain('四个包')
    expect(document).not.toContain('独立的 0.x')
  })

  it('documents the first publish and OIDC configuration requirements', () => {
    for (const token of [
      '首次发布',
      'npm 11.5.1',
      'Node',
      'id-token: write',
      'repository.url',
      '--access public',
      'OIDC',
      '2 天',
    ]) {
      expect(document).toContain(token)
    }
    expect(document).toMatch(/package settings|包设置/)
    expect(document).toMatch(/手动|manual/i)
  })

  it('documents the three first-publish paths and their ownership', () => {
    for (const token of [
      '本地 2FA 直发',
      'npm stage publish',
      'npm stage approve',
      '0.0.0-stage',
      '--no-provenance',
      '--provenance=false',
      '--tag rc',
      'tag/Release 归属',
      '1.0.0-rc.1',
    ]) {
      expect(document).toContain(token)
    }
    expect(document).toContain('github-pages')
    expect(document).toContain('protected: false')
  })

  it('documents staged tag/provenance verification and direct publish permission', () => {
    expect(document).toContain(
      'npm stage publish "$PACK_DIR"/*.tgz --access public --tag rc --no-provenance --dry-run',
    )
    expect(document).toContain(
      'You must specify a tag using --tag when publishing a prerelease version.',
    )
    expect(document).toMatch(/必须显式勾选允许\*\*直接[\s\S]*?npm publish/)
    expect(document).toMatch(/npm stage publish[\s\S]*?默认允许/)
    expect(document).toContain('不能证明 scope 所有权')
    expect(document).toContain('`npm-publish` 单项对照')
  })

  it('documents the dry-run boundary and the 1.0.1 patch recovery', () => {
    for (const token of [
      'dry-run 只验证',
      '跳过',
      'npm 11.5.1',
      '1.0.1',
      'pnpm changeset',
      '版本门禁',
    ]) {
      expect(document).toContain(token)
    }
    expect(document).toMatch(/已存在的版本[\s\S]*真实模式直接失败/)
  })

  it('documents version packages, dry run, and tarball verification', () => {
    for (const token of [
      'pnpm changeset pre enter rc',
      'pnpm changeset pre exit',
      'dry_run',
      'pnpm pack',
      'npm publish',
      'pnpm verify:release',
      'test:artifact',
      'tsc',
      'SSR',
    ]) {
      expect(document).toContain(token)
    }
  })

  it('documents rollback and post-publish smoke checks', () => {
    for (const token of [
      'npm deprecate',
      'npm dist-tag add',
      'npm unpublish',
      'npm audit signatures',
      'npm view @xunserver/xui dist-tags',
    ]) {
      expect(document).toContain(token)
    }
  })

  it('does not print or require credentials', () => {
    expect(document).not.toContain('NPM_TOKEN')
    expect(document).not.toMatch(/npm_[A-Za-z0-9]{20,}/)
    expect(document).not.toContain('publish_data_grid')
  })
})
