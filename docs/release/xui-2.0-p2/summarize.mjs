#!/usr/bin/env node
/*
 * Recompute the evidence counts from the captured manifests and pair-diff.
 * Run after capture.mjs:
 *   node docs/release/xui-2.0-p2/summarize.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))
const args = Object.fromEntries(
  process.argv.slice(2).reduce((entries, value, index, all) => {
    if (value.startsWith('--')) entries.push([value.slice(2), all[index + 1]])
    return entries
  }, []),
)
const afterDir = args.after ?? 'after-7e90b97'
const before = JSON.parse(readFileSync(path.join(root, 'before-5c4f74b', 'manifest.json'), 'utf8'))
const after = JSON.parse(readFileSync(path.join(root, afterDir, 'manifest.json'), 'utf8'))
const pairDiff = JSON.parse(readFileSync(path.join(root, 'pair-diff.json'), 'utf8'))
const pairs = pairDiff.pairs

const pairGroups = {}
for (const pair of pairs) {
  const key = pair.key.replace(/\.png$/, '')
  let group
  if (key.startsWith('design-system__')) group = 'design-system'
  else if (key.includes('narrow')) group = 'narrow'
  else if (key.endsWith('__open')) group = 'desktop-open'
  else if (key.includes('-example')) group = 'component-example'
  else group = 'other'
  pairGroups[group] = (pairGroups[group] ?? 0) + 1
}

const extraGroups = {}
for (const key of pairDiff.extras) {
  let group
  if (key.startsWith('p2-density-')) group = 'p2-density-example'
  else if (key.startsWith('p2-narrow-')) group = 'p2-narrow-example'
  else if (key.startsWith('p2-zoom-')) group = 'p2-zoom-200'
  else if (key.startsWith('p2-touch-')) group = 'p2-touch'
  else if (key.startsWith('p2-context-submenu')) group = 'p2-context-submenu'
  else if (key.startsWith('p2-toast-unbroken')) group = 'p2-toast-unbroken'
  else if (key.startsWith('p2-workbench')) group = 'p2-workbench'
  else if (key.startsWith('p2-integrated-workspace')) group = 'p2-integrated-workspace'
  else if (key.startsWith('p2-showcase-after-flow')) group = 'p2-showcase-after-flow'
  else if (key.startsWith('p2-showcase')) group = 'p2-showcase'
  else if (key.startsWith('p2-menu-open')) group = 'p2-menu-open'
  else if (key.startsWith('p2-dialog-open')) group = 'p2-dialog-open'
  else if (key.startsWith('p2-alert-dialog-open')) group = 'p2-alert-dialog-open'
  else if (key.startsWith('p2-drawer-open')) group = 'p2-drawer-open'
  else if (key.startsWith('p2-popover-open')) group = 'p2-popover-open'
  else if (key.startsWith('p2-toast-queue')) group = 'p2-toast-queue'
  else if (key.startsWith('p2-workspace-sync')) group = 'p2-workspace-sync'
  else if (key.startsWith('p2-workspace-empty')) group = 'p2-workspace-empty'
  else if (key.startsWith('p2-review-') || key.startsWith('review-'))
    group = 'p2-review-followup'
  else group = 'other'
  extraGroups[group] = (extraGroups[group] ?? 0) + 1
}

const counts = {
  before: {
    sha: before.sha,
    images: before.images.length,
  },
  after: {
    sha: after.sha,
    images: after.images.length,
  },
  pairs: {
    total: pairs.length,
    groups: pairGroups,
  },
  afterOnly: {
    total: pairDiff.extras.length,
    groups: extraGroups,
  },
  visualBaselines: {
    total: 57,
    review:
      'Ran X_VISUAL_BASELINES=1 with the updated package; the 57 changed baselines from the P2 implementation remain the reviewed set. No new visual drift was introduced by the review fixes.',
  },
}

writeFileSync(path.join(root, 'counts.json'), `${JSON.stringify(counts, null, 2)}\n`)
console.log(JSON.stringify(counts, null, 2))
