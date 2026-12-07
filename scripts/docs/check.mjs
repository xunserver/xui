#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { computeArtifacts, repoRoot } from './build.mjs'

const { errors, files } = computeArtifacts()
if (errors.length > 0) {
  for (const error of errors) process.stderr.write(`docs: ${error}\n`)
  process.exit(1)
}

const differences = []
for (const [relative, expected] of Object.entries(files)) {
  const absolute = path.join(repoRoot, relative)
  const current = existsSync(absolute) ? readFileSync(absolute, 'utf8') : null
  if (current !== expected) differences.push({ relative, current, expected })
}

if (differences.length === 0) {
  process.stdout.write('docs artifacts are up to date\n')
  process.exit(0)
}

for (const difference of differences) {
  process.stderr.write(`\n--- ${difference.relative} (committed)\n+++ ${difference.relative} (generated)\n`)
  if (difference.current === null) {
    process.stderr.write('(missing committed artifact)\n')
    continue
  }
  const currentLines = difference.current.split('\n')
  const expectedLines = difference.expected.split('\n')
  const length = Math.max(currentLines.length, expectedLines.length)
  for (let index = 0; index < length; index += 1) {
    if (currentLines[index] !== expectedLines[index]) {
      process.stderr.write(`@@ line ${index + 1} @@\n`)
      process.stderr.write(`- ${currentLines[index] ?? ''}\n`)
      process.stderr.write(`+ ${expectedLines[index] ?? ''}\n`)
      break
    }
  }
}
process.stderr.write('\nGenerated docs artifacts are stale. Run `pnpm docs:build` and commit the regenerated files.\n')
process.exit(1)
