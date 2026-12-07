import { describe, expect, it } from 'vitest'
import { readRepoText } from './helpers.ts'

const workflowPath = '.github/workflows/pages.yml'

describe('pages workflow', () => {
  it('deploys on pushes to main and manual dispatch only', () => {
    const yaml = readRepoText(workflowPath)
    expect(yaml).toContain('push:')
    expect(yaml).toContain('branches: [main]')
    for (const filter of [
      'apps/docs/**',
      'docs/**',
      'examples/**',
      'packages/**',
      'pnpm-lock.yaml',
      '.github/workflows/pages.yml',
    ]) {
      expect(yaml).toContain(`- '${filter}'`)
    }
    expect(yaml).toContain('workflow_dispatch:')
    expect(yaml).not.toContain('pull_request:')
  })

  it('uses minimal Pages permissions and a non-cancelling concurrency group', () => {
    const yaml = readRepoText(workflowPath)
    expect(yaml).toContain('contents: read')
    expect(yaml).toContain('pages: write')
    expect(yaml).toContain('id-token: write')
    expect(yaml).not.toContain('contents: write')
    expect(yaml).toContain('group: pages')
    expect(yaml).toContain('cancel-in-progress: false')
    expect(yaml).toContain('timeout-minutes:')
  })

  it('builds the unified site and deploys the Pages artifact', () => {
    const yaml = readRepoText(workflowPath)
    expect(yaml).toContain('pnpm site:build')
    expect(yaml).toContain('actions/configure-pages')
    expect(yaml).toContain('actions/upload-pages-artifact')
    expect(yaml).toContain('actions/deploy-pages')
    expect(yaml).toContain('environment:')
    expect(yaml).toContain('name: github-pages')
    expect(yaml).toContain('SITE_DIR')
    expect(yaml).toContain('::error::')
  })

  it('pins third-party actions to immutable commit SHAs', () => {
    const yaml = readRepoText(workflowPath)
    const pins = [
      'actions/checkout@11d5960a326750d5838078e36cf38b85af677262 # v4.4.0',
      'pnpm/action-setup@b906affcce14559ad1aafd4ab0e942779e9f58b1 # v4.3.0',
      'actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020 # v4.4.0',
      'actions/configure-pages@983d7736d9b0ae728b81ab479565c72886d7745b # v5.0.0',
      'actions/upload-pages-artifact@56afc609e74202658d3ffba0e8f6dda462b719fa # v3.0.1',
      'actions/deploy-pages@d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e # v4.0.5',
    ]
    for (const pin of pins) {
      expect(yaml).toContain(`uses: ${pin}`)
    }
    for (const action of [
      'actions/checkout',
      'pnpm/action-setup',
      'actions/setup-node',
      'actions/configure-pages',
      'actions/upload-pages-artifact',
      'actions/deploy-pages',
    ]) {
      const escaped = action.replace('/', '\\/')
      expect(yaml).not.toMatch(new RegExp(`uses: ${escaped}@v\\d`))
    }
  })

  it('does not publish artifacts or consume secrets', () => {
    const yaml = readRepoText(workflowPath)
    expect(yaml).not.toContain('npm publish')
    expect(yaml).not.toContain('NPM_TOKEN')
    expect(yaml).not.toContain('secrets.')
  })

  it('documents the canonical custom-domain URL in the README', () => {
    expect(readRepoText('README.md')).toContain('https://xunserver.cn/xui/')
  })
})
