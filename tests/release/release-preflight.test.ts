import { execFileSync } from 'node:child_process'
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { repoRoot } from '../architecture/helpers.ts'

type Step = { name?: string; id?: string; run?: string; env?: Record<string, string> }
type Workflow = { jobs: { release: { steps: Step[] } } }

const root = repoRoot()
const workflow = parse(
  readFileSync(path.join(root, '.github/workflows/release.yml'), 'utf8'),
) as Workflow
const steps = workflow.jobs.release.steps

function step(name: string): Step {
  const found = steps.find((candidate) => candidate.name === name)
  if (found === undefined || typeof found.run !== 'string') {
    throw new Error(`release workflow step not found: ${name}`)
  }
  return found
}

function expressions(
  script: string,
  values: {
    dryRun: boolean
    distTag?: 'rc' | 'latest'
    alreadyPublished?: boolean
    tarball?: string
  },
): string {
  return script
    .replaceAll('${{ inputs.dry_run }}', String(values.dryRun))
    .replaceAll('${{ inputs.dist_tag }}', values.distTag ?? 'rc')
    .replaceAll(
      '${{ steps.preflight.outputs.already_published }}',
      String(values.alreadyPublished ?? false),
    )
    .replaceAll('${{ steps.pack.outputs.tarball }}', values.tarball ?? '/tmp/fake.tgz')
}

function makeStubs(): { directory: string; npmLog: string } {
  const directory = mkdtempSync(path.join(os.tmpdir(), 'x-release-stubs-'))
  const npmLog = path.join(directory, 'npm.log')
  writeFileSync(
    path.join(directory, 'npm'),
    `#!/bin/sh
if [ "$1" = "view" ]; then
  case "\${STUB_NPM_MODE:-e404}" in
    published) printf '1.0.0-rc.0\\n'; exit 0 ;;
    e404) printf '{"error":{"code":"E404"}}\\n'; exit 1 ;;
    error) printf '{"error":{"code":"E500"}}\\n'; exit 1 ;;
  esac
fi
if [ "$1" = "publish" ]; then
  printf '%s\\n' "$*" >> "\${STUB_NPM_LOG:-/dev/null}"
  exit 0
fi
exit 0
`,
  )
  writeFileSync(
    path.join(directory, 'git'),
    `#!/bin/sh
if [ "$1" = "ls-remote" ]; then
  if [ -n "\${STUB_GIT_TAGS:-}" ]; then printf '%s\\n' "\$STUB_GIT_TAGS"; fi
  exit "\${STUB_GIT_EXIT:-0}"
fi
exit 0
`,
  )
  chmodSync(path.join(directory, 'npm'), 0o755)
  chmodSync(path.join(directory, 'git'), 0o755)
  return { directory, npmLog }
}

function runShell(script: string, cwd: string, environment: NodeJS.ProcessEnv) {
  try {
    const stdout = execFileSync('bash', ['-c', script], {
      cwd,
      env: environment,
      encoding: 'utf8',
      stdio: 'pipe',
    })
    return { status: 0, stdout, stderr: '' }
  } catch (error) {
    const failure = error as {
      status?: number
      stdout?: string
      stderr?: string
    }
    return {
      status: failure.status ?? 1,
      stdout: failure.stdout ?? '',
      stderr: failure.stderr ?? '',
    }
  }
}

function workspace(version: string): string {
  const directory = mkdtempSync(path.join(os.tmpdir(), 'x-release-workspace-'))
  mkdirSync(path.join(directory, 'packages/xui'), { recursive: true })
  writeFileSync(
    path.join(directory, 'packages/xui/package.json'),
    `${JSON.stringify({ name: '@xunserver/xui', version }, null, 2)}\n`,
  )
  return directory
}

describe('release preflight and dry-run guards', () => {
  const stubs = makeStubs()
  const preflight = step('Preflight registry and tag').run!
  const publish = step('Publish @xunserver/xui').run!

  afterAll(() => rmSync(stubs.directory, { recursive: true, force: true }))

  function runPreflight(input: {
    dryRun: boolean
    npmMode: 'published' | 'e404' | 'error'
    gitTags?: string
    gitExit?: number
  }) {
    const cwd = workspace('1.0.0-rc.1')
    const outputFile = path.join(cwd, 'github-output')
    writeFileSync(outputFile, '')
    try {
      const result = runShell(expressions(preflight, { dryRun: input.dryRun }), cwd, {
        ...process.env,
        PATH: `${stubs.directory}:${process.env.PATH}`,
        GITHUB_OUTPUT: outputFile,
        STUB_NPM_MODE: input.npmMode,
        STUB_NPM_LOG: stubs.npmLog,
        STUB_GIT_TAGS: input.gitTags ?? '',
        STUB_GIT_EXIT: String(input.gitExit ?? 0),
      })
      return {
        ...result,
        log: `${result.stdout}${result.stderr}`,
        output: readFileSync(outputFile, 'utf8'),
      }
    } finally {
      rmSync(cwd, { recursive: true, force: true })
    }
  }

  it('blocks a real publish when the version already exists', () => {
    const result = runPreflight({ dryRun: false, npmMode: 'published' })
    expect(result.status).toBe(1)
    expect(result.log).toContain('is already published')
  })

  it('lets a dry run validate packing when the version already exists', () => {
    const result = runPreflight({ dryRun: true, npmMode: 'published' })
    expect(result.status).toBe(0)
    expect(result.log).toContain('already published')
    expect(result.log).toContain('validate the tarball and parameters only')
    expect(result.output).toContain('already_published=true')
  })

  it('allows a real publish only when the registry returns E404', () => {
    const result = runPreflight({ dryRun: false, npmMode: 'e404' })
    expect(result.status).toBe(0)
    expect(result.output).toContain('already_published=false')
  })

  it('allows a dry run for an unpublished version and does not mark it published', () => {
    const result = runPreflight({ dryRun: true, npmMode: 'e404' })
    expect(result.status).toBe(0)
    expect(result.output).toContain('already_published=false')
    expect(result.log).toContain('No registry write or provenance signature is produced')
  })

  it('fails closed on registry errors other than E404', () => {
    const result = runPreflight({ dryRun: true, npmMode: 'error' })
    expect(result.status).toBe(1)
    expect(result.log).toContain('Registry check failed')
  })

  it('blocks a real publish when the tag already exists', () => {
    const result = runPreflight({
      dryRun: false,
      npmMode: 'e404',
      gitTags: 'refs/tags/v1.0.0-rc.1',
    })
    expect(result.status).toBe(1)
    expect(result.log).toContain('Tag v1.0.0-rc.1 already exists')
  })

  it('fails closed when the tag lookup errors', () => {
    const result = runPreflight({
      dryRun: true,
      npmMode: 'e404',
      gitExit: 1,
    })
    expect(result.status).toBe(1)
    expect(result.log).toContain('Tag check failed')
  })

  it('skips npm publish for an already-published version in dry-run mode', () => {
    const cwd = workspace('1.0.0-rc.1')
    writeFileSync(stubs.npmLog, '')
    try {
      const result = runShell(
        expressions(publish, {
          dryRun: true,
          alreadyPublished: true,
          distTag: 'rc',
        }),
        cwd,
        {
          ...process.env,
          PATH: `${stubs.directory}:${process.env.PATH}`,
          STUB_NPM_LOG: stubs.npmLog,
          TGZ: '/tmp/fake.tgz',
        },
      )
      expect(result.status).toBe(0)
      expect(result.stdout).toContain('skipping npm publish')
      expect(readFileSync(stubs.npmLog, 'utf8')).toBe('')
    } finally {
      rmSync(cwd, { recursive: true, force: true })
    }
  })

  it('runs npm publish with --dry-run for an unpublished version', () => {
    const cwd = workspace('1.0.0-rc.1')
    writeFileSync(stubs.npmLog, '')
    try {
      const result = runShell(
        expressions(publish, {
          dryRun: true,
          alreadyPublished: false,
          distTag: 'rc',
        }),
        cwd,
        {
          ...process.env,
          PATH: `${stubs.directory}:${process.env.PATH}`,
          STUB_NPM_LOG: stubs.npmLog,
          TGZ: '/tmp/fake.tgz',
        },
      )
      expect(result.status).toBe(0)
      const log = readFileSync(stubs.npmLog, 'utf8')
      expect(log).toContain('publish /tmp/fake.tgz')
      expect(log).toContain('--dry-run')
      expect(log).toContain('--provenance')
      expect(log).toContain('--access public')
      expect(log).toContain('--tag rc')
    } finally {
      rmSync(cwd, { recursive: true, force: true })
    }
  })

  it('skips npm publish for an existing stable version in dry-run mode', () => {
    const cwd = workspace('1.0.0')
    writeFileSync(stubs.npmLog, '')
    try {
      const result = runShell(
        expressions(publish, {
          dryRun: true,
          alreadyPublished: true,
          distTag: 'latest',
        }),
        cwd,
        {
          ...process.env,
          PATH: `${stubs.directory}:${process.env.PATH}`,
          STUB_NPM_LOG: stubs.npmLog,
          TGZ: '/tmp/fake.tgz',
        },
      )
      expect(result.status).toBe(0)
      expect(result.stdout).toContain('skipping npm publish')
      expect(readFileSync(stubs.npmLog, 'utf8')).toBe('')
    } finally {
      rmSync(cwd, { recursive: true, force: true })
    }
  })

  it('skips npm publish for the actual packed tarball when the version is already published', () => {
    const packDirectory = mkdtempSync(path.join(os.tmpdir(), 'x-release-actual-pack-'))
    try {
      execFileSync(
        'pnpm',
        ['--filter', '@xunserver/xui', 'pack', '--pack-destination', packDirectory],
        { cwd: root, stdio: 'ignore' },
      )
      const tarball = readdirSync(packDirectory).find((name) => name.endsWith('.tgz'))
      expect(tarball).toBeDefined()
      const manifests = execFileSync(
        'tar',
        ['-tzf', path.join(packDirectory, tarball!)],
        { encoding: 'utf8' },
      )
        .split('\n')
        .filter((entry) => entry.endsWith('package.json'))
      expect(manifests).toEqual(['package/package.json'])

      writeFileSync(stubs.npmLog, '')
      const result = runShell(
        expressions(publish, {
          dryRun: true,
          alreadyPublished: true,
          distTag: 'rc',
        }),
        root,
        {
          ...process.env,
          PATH: `${stubs.directory}:${process.env.PATH}`,
          STUB_NPM_LOG: stubs.npmLog,
          TGZ: path.join(packDirectory, tarball!),
        },
      )
      expect(result.status).toBe(0)
      expect(result.stdout).toContain('skipping npm publish')
      expect(readFileSync(stubs.npmLog, 'utf8')).toBe('')
    } finally {
      rmSync(packDirectory, { recursive: true, force: true })
    }
  }, 120_000)

  it('keeps a real publish free of --dry-run', () => {
    const cwd = workspace('1.0.0-rc.1')
    writeFileSync(stubs.npmLog, '')
    try {
      const result = runShell(
        expressions(publish, { dryRun: false, alreadyPublished: false, distTag: 'rc' }),
        cwd,
        {
          ...process.env,
          PATH: `${stubs.directory}:${process.env.PATH}`,
          STUB_NPM_LOG: stubs.npmLog,
          TGZ: '/tmp/fake.tgz',
        },
      )
      expect(result.status).toBe(0)
      expect(readFileSync(stubs.npmLog, 'utf8')).not.toContain('--dry-run')
    } finally {
      rmSync(cwd, { recursive: true, force: true })
    }
  })
})

describe('release version gate', () => {
  const validate = step('Validate committed version').run!

  function runValidate(version: string, distTag: 'rc' | 'latest') {
    const cwd = workspace(version)
    try {
      return runShell(expressions(validate, { dryRun: true, distTag }), cwd, process.env)
    } finally {
      rmSync(cwd, { recursive: true, force: true })
    }
  }

  it('accepts the current RC and subsequent RCs for the rc tag', () => {
    expect(runValidate('1.0.0-rc.0', 'rc').status).toBe(0)
    expect(runValidate('1.0.0-rc.1', 'rc').status).toBe(0)
  })

  it('rejects stable and patch versions for the rc tag', () => {
    expect(runValidate('1.0.0', 'rc').status).toBe(1)
    expect(runValidate('1.0.1', 'rc').status).toBe(1)
  })

  it('accepts 1.0.0 and a new patch version for the latest tag', () => {
    expect(runValidate('1.0.0', 'latest').status).toBe(0)
    expect(runValidate('1.0.1', 'latest').status).toBe(0)
  })

  it('rejects a prerelease for the latest tag', () => {
    expect(runValidate('1.0.0-rc.1', 'latest').status).toBe(1)
  })
})

describe('release workflow structure', () => {
  it('packs and validates separately from publishing', () => {
    const pack = step('Pack and validate tarball')
    expect(pack.run).toContain('expected exactly one package.json')
    expect(pack.run).not.toContain('npm publish')

    const publish = step('Publish @xunserver/xui')
    expect(publish.run).toContain('already_published')
    expect(publish.run).toContain('skipping npm publish')
  })
})
