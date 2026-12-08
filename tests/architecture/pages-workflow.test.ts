import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { readRepoText } from './helpers.ts'

const workflowPath = '.github/workflows/pages.yml'

type WorkflowStep = {
  name?: string
  uses?: string
  with?: Record<string, unknown>
}

type WorkflowJob = {
  if?: string
  permissions?: Record<string, string>
  'timeout-minutes'?: number
  steps?: WorkflowStep[]
}

type Workflow = {
  permissions?: Record<string, string>
  concurrency?: { group?: string; 'cancel-in-progress'?: boolean }
  on: {
    push?: { branches?: string[]; paths?: string[] }
    workflow_dispatch?: unknown
    pull_request?: unknown
  }
  jobs: {
    build: WorkflowJob
    deploy: WorkflowJob
  }
}

function readWorkflow(): Workflow {
  return parse(readRepoText(workflowPath)) as Workflow
}

describe('pages workflow', () => {
  it('deploys on pushes to main and manual dispatch only', () => {
    const workflow = readWorkflow()
    expect(workflow.on.push?.branches).toEqual(['main'])
    expect(workflow.on.push?.paths).toEqual([
      'apps/docs/**',
      'docs/**',
      'examples/**',
      'packages/**',
      'scripts/**',
      'package.json',
      'pnpm-lock.yaml',
      '.github/workflows/pages.yml',
    ])
    expect(workflow.on.workflow_dispatch).toBeDefined()
    expect(workflow.on.pull_request).toBeUndefined()
  })

  it('scopes Pages permissions to the deploy job', () => {
    const workflow = readWorkflow()
    expect(workflow.permissions).toEqual({ contents: 'read' })
    expect(workflow.jobs.build.permissions).toEqual({ contents: 'read' })
    expect(workflow.jobs.deploy.permissions).toEqual({
      contents: 'read',
      pages: 'write',
      'id-token': 'write',
    })
  })

  it('deploys only from main', () => {
    const workflow = readWorkflow()
    expect(workflow.jobs.deploy.if).toBe("github.ref == 'refs/heads/main'")
  })

  it('builds the unified site and uploads the fixed output directory', () => {
    const workflow = readWorkflow()
    const buildSteps = workflow.jobs.build.steps ?? []
    expect(buildSteps.some((step) => step.run === 'pnpm site:build')).toBe(true)
    expect(buildSteps.some((step) => step.name === 'Locate site output')).toBe(false)

    const upload = buildSteps.find((step) =>
      step.uses?.startsWith('actions/upload-pages-artifact@'),
    )
    expect(upload?.with?.path).toBe('site-dist')

    const raw = readRepoText(workflowPath)
    expect(raw).not.toContain('SITE_DIR')
    expect(raw).not.toContain('::error::')
  })

  it('uses a non-cancelling concurrency group', () => {
    const workflow = readWorkflow()
    expect(workflow.concurrency?.group).toBe('pages')
    expect(workflow.concurrency?.['cancel-in-progress']).toBe(false)
  })

  it('runs each job with a timeout', () => {
    const workflow = readWorkflow()
    expect(workflow.jobs.build['timeout-minutes']).toBeGreaterThan(0)
    expect(workflow.jobs.deploy['timeout-minutes']).toBeGreaterThan(0)
  })

  it('pins third-party actions to immutable commit SHAs', () => {
    const raw = readRepoText(workflowPath)
    const pins = [
      'actions/checkout@11d5960a326750d5838078e36cf38b85af677262 # v4.4.0',
      'pnpm/action-setup@b906affcce14559ad1aafd4ab0e942779e9f58b1 # v4.3.0',
      'actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020 # v4.4.0',
      'actions/configure-pages@983d7736d9b0ae728b81ab479565c72886d7745b # v5.0.0',
      'actions/upload-pages-artifact@56afc609e74202658d3ffba0e8f6dda462b719fa # v3.0.1',
      'actions/deploy-pages@d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e # v4.0.5',
    ]
    for (const pin of pins) {
      expect(raw).toContain(`uses: ${pin}`)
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
      expect(raw).not.toMatch(new RegExp(`uses: ${escaped}@v\\d`))
    }
  })

  it('does not publish artifacts or consume secrets', () => {
    const raw = readRepoText(workflowPath)
    expect(raw).not.toContain('npm publish')
    expect(raw).not.toContain('NPM_TOKEN')
    expect(raw).not.toContain('secrets.')
  })

  it('documents the canonical custom-domain URL in the README', () => {
    expect(readRepoText('README.md')).toContain('https://xunserver.cn/xui/')
  })
})
