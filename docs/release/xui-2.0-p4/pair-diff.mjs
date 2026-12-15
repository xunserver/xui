#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
const evidenceRoot = path.resolve(scriptDirectory)
const beforeDir = process.argv[2] ?? path.join(evidenceRoot, 'before-5d2ce99')
const afterDir = process.argv[3] ?? path.join(evidenceRoot, 'after-48d05ed')
const outputFile = process.argv[4] ?? path.join(evidenceRoot, 'pair-diff.json')

const categories = [
  { id: 'grid', manifest: 'grid/grid-manifest.json', shots: 'grid/shots' },
  { id: 'terminal', manifest: 'terminal/terminal-manifest.json', shots: 'terminal/shots' },
  { id: 'terminal-d', manifest: 'terminal/terminal-d-manifest.json', shots: 'terminal/shots-d' },
]

function readManifest(root, relative) {
  try {
    return JSON.parse(readFileSync(path.join(root, relative), 'utf8'))
  } catch {
    return null
  }
}

function sha256(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex')
}

function pairCategory(category) {
  const beforeManifest = readManifest(beforeDir, category.manifest)
  const afterManifest = readManifest(afterDir, category.manifest)
  if (beforeManifest === null || afterManifest === null) {
    return { id: category.id, missing: true, before: beforeManifest !== null, after: afterManifest !== null }
  }
  const beforeImages = new Map(beforeManifest.images.map((image) => [image.name, image]))
  const afterImages = new Map(afterManifest.images.map((image) => [image.name, image]))
  const pairs = []
  const added = []
  const removed = []
  for (const [name, before] of beforeImages) {
    const after = afterImages.get(name)
    if (after === undefined) {
      removed.push(name)
      continue
    }
    const beforeHash =
      sha256(path.join(beforeDir, category.shots, before.file))
    const afterHash =
      sha256(path.join(afterDir, category.shots, after.file))
    pairs.push({
      key: name,
      before: before.file,
      after: after.file,
      beforeSha256: beforeHash,
      afterSha256: afterHash,
      changed: beforeHash !== afterHash,
      scene: before.scene ?? after.scene ?? null,
      skin: before.skin ?? after.skin ?? null,
      theme: before.theme ?? after.theme ?? null,
      density: before.density ?? after.density ?? null,
    })
  }
  for (const name of afterImages.keys()) {
    if (!beforeImages.has(name)) added.push(name)
  }
  pairs.sort((a, b) => a.key.localeCompare(b.key))
  const changedByScene = {}
  for (const pair of pairs) {
    if (!pair.changed) continue
    const key = pair.scene ?? 'unscoped'
    changedByScene[key] = (changedByScene[key] ?? 0) + 1
  }
  return {
    id: category.id,
    before: { sha: beforeManifest.sourceSha, images: beforeManifest.images.length },
    after: { sha: afterManifest.sourceSha, images: afterManifest.images.length },
    counts: {
      comparable: pairs.length,
      changed: pairs.filter((pair) => pair.changed).length,
      unchanged: pairs.filter((pair) => !pair.changed).length,
      added: added.length,
      removed: removed.length,
    },
    changedByScene,
    added,
    removed,
    pairs,
  }
}

const beforeRootManifest = readManifest(beforeDir, 'manifest.json')
const report = {
  generatedAt: new Date().toISOString(),
  issue: 81,
  before: {
    label: 'before-5d2ce99',
    sha: beforeRootManifest?.sourceSha ?? '5d2ce999990d53d77396937b6df602fb64682de9',
    source: 'external-consumer fixture and existing docs/terminal surfaces',
  },
  after: {
    label: path.basename(afterDir),
    sha: readManifest(afterDir, 'grid/grid-manifest.json')?.sourceSha ?? 'unknown',
    source: 'same capture scripts and fixture source rebuilt against integrated package',
  },
  categories: categories.map(pairCategory),
}
const overall = report.categories.reduce(
  (totals, category) => {
    if (category.counts === undefined) return totals
    totals.comparable += category.counts.comparable
    totals.changed += category.counts.changed
    totals.unchanged += category.counts.unchanged
    totals.added += category.counts.added
    totals.removed += category.counts.removed
    return totals
  },
  { comparable: 0, changed: 0, unchanged: 0, added: 0, removed: 0 },
)
report.totals = overall
const afterOnly = readManifest(afterDir, 'p4/p4-manifest.json')
report.afterOnly = {
  sha: afterOnly?.sourceSha ?? null,
  category: 'p4-after-only',
  images: afterOnly?.images?.length ?? 0,
  note: 'Scene A/B showcase, trading-light matrix, and layout-emulated 200% zoom do not exist at the baseline and are not paired with fabricated before images.',
}
writeFileSync(outputFile, JSON.stringify(report, null, 2))
console.log(JSON.stringify({ totals: report.totals, afterOnly: report.afterOnly }, null, 2))
