#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
export const repoRoot = path.resolve(scriptDirectory, '../..')
export const docsApp = path.join(repoRoot, 'apps/docs')
export const BUILD_TIME_ENV = 'X_DOCS_BUILD_TIME'
export const BUILD_TIME_SOURCE_ENV = 'X_DOCS_BUILD_TIME_SOURCE'
export const BUILD_TIME_SOURCE = 'scripts/docs/build-site.mjs'

export function createBuildTime(now = () => new Date()) {
  return now().toISOString()
}

export function createBuildPlan({ now = () => new Date(), baseEnv = process.env } = {}) {
  const buildTime = createBuildTime(now)
  const buildEnv = {
    ...baseEnv,
    [BUILD_TIME_ENV]: buildTime,
    [BUILD_TIME_SOURCE_ENV]: BUILD_TIME_SOURCE,
  }
  const viteBin = path.join(
    docsApp,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'vite.cmd' : 'vite',
  )
  return {
    buildTime,
    steps: [
      {
        name: 'artifacts',
        command: process.execPath,
        args: [path.join(repoRoot, 'scripts/docs/build.mjs')],
        cwd: repoRoot,
        env: baseEnv,
      },
      {
        name: 'client',
        command: viteBin,
        args: ['build'],
        cwd: docsApp,
        env: buildEnv,
      },
      {
        name: 'ssr',
        command: viteBin,
        args: ['build', '--ssr', 'src/entry-server.tsx', '--outDir', 'dist-ssr', '--emptyOutDir'],
        cwd: docsApp,
        env: buildEnv,
      },
      {
        name: 'prerender',
        command: process.execPath,
        args: [path.join(repoRoot, 'scripts/docs/prerender.mjs')],
        cwd: repoRoot,
        env: baseEnv,
      },
    ],
  }
}

function collectJavaScript(directory) {
  const files = []
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name)
    if (entry.isDirectory()) files.push(...collectJavaScript(absolute))
    else if (entry.name.endsWith('.js')) files.push(absolute)
  }
  return files
}

function verifySharedBuildTime(buildTime) {
  for (const [label, directory] of [
    ['client', path.join(docsApp, 'dist')],
    ['ssr', path.join(docsApp, 'dist-ssr')],
  ]) {
    const found = collectJavaScript(directory).some((file) =>
      readFileSync(file, 'utf8').includes(buildTime),
    )
    if (!found) {
      throw new Error(`${label} build output is missing shared build time ${buildTime}`)
    }
  }
}

function runStep(step) {
  const result = spawnSync(step.command, step.args, {
    cwd: step.cwd,
    env: step.env,
    stdio: 'inherit',
  })
  if (result.error !== undefined) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}

const invokedDirectly =
  process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (invokedDirectly) {
  try {
    const plan = createBuildPlan()
    process.stdout.write(`docs build time ${plan.buildTime} (${BUILD_TIME_SOURCE})\n`)
    for (const step of plan.steps) {
      runStep(step)
      if (step.name === 'ssr') verifySharedBuildTime(plan.buildTime)
    }
  } catch (error) {
    process.stderr.write(`${error.stack ?? error.message}\n`)
    process.exit(1)
  }
}
