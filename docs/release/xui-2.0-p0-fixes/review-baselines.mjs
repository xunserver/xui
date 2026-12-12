#!/usr/bin/env node
/*
 * Review committed visual baselines between two Git revisions.
 *
 * Usage:
 *   pnpm exec node docs/release/xui-2.0-p0-fixes/review-baselines.mjs \
 *     --from 039f577 --to <sha> \
 *     --reason "P0 palette and component recipe" \
 *     --out docs/release/xui-2.0-p0-fixes/baseline-review-039f577-<sha>
 *
 * Pass --to worktree to read the destination files from the working tree
 * before committing them.
 *
 * Output: <out>.json and <out>.md with the exact file list, per-file pixel
 * stats (changed pixels, ratio, bounding box, top diff colors), size changes
 * and anomaly flags. Diffs are computed in Chromium canvas RGBA, not by file
 * hash alone.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const args = Object.fromEntries(
  process.argv.slice(2).reduce((entries, value, index, all) => {
    if (value.startsWith('--')) entries.push([value.slice(2), all[index + 1]])
    return entries
  }, []),
)
const from = args.from
const to = args.to ?? 'HEAD'
const reason = args.reason ?? 'visual baseline update'
const out = args.out
if (!from || !out) {
  console.error('--from and --out are required')
  process.exit(1)
}

const worktree = to === 'worktree'
const revParse = (ref) => {
  try {
    return execFileSync('git', ['rev-parse', ref], { encoding: 'utf8' }).trim()
  } catch {
    return ref
  }
}
const fromSha = revParse(from)
const toSha = worktree ? 'worktree' : revParse(to)

const diffNames = (extra = []) =>
  execFileSync(
    'git',
    ['diff', '--name-only', ...extra, `${from}..${worktree ? 'HEAD' : to}`, '--', 'tests/visual/__screenshots__'],
    { encoding: 'utf8' },
  )
    .trim()
    .split('\n')
    .filter(Boolean)

let original = diffNames()
if (worktree) {
  const changed = execFileSync('git', ['status', '--porcelain', '--', 'tests/visual/__screenshots__'], {
    encoding: 'utf8',
  })
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((line) => line.slice(3).trim())
  original = [...new Set([...original, ...changed])].sort()
}
const added = new Set(diffNames(['--diff-filter=A']))

function show(ref, file) {
  if (ref === 'worktree') {
    try {
      return readFileSync(file)
    } catch {
      return null
    }
  }
  try {
    return execFileSync('git', ['show', `${ref}:${file}`], { maxBuffer: 20 * 1024 * 1024 })
  } catch {
    return null
  }
}

const browser = await chromium.launch()
const page = await browser.newPage()

const files = []
for (const file of original) {
  const before = added.has(file) ? null : show(from, file)
  const after = worktree ? show('worktree', file) : show(to, file)
  if (before === null || after === null) {
    files.push({ file, project: file.split('/')[3] ?? 'unknown', status: before === null ? 'added' : 'deleted', reason })
    continue
  }
  const stats = await page.evaluate(
    async ({ before, after }) => {
      const load = (base64) =>
        new Promise((resolve, reject) => {
          const image = new Image()
          image.onload = () => resolve(image)
          image.onerror = reject
          image.src = `data:image/png;base64,${base64}`
        })
      const [first, second] = await Promise.all([load(before), load(after)])
      const width = Math.max(first.naturalWidth, second.naturalWidth)
      const height = Math.max(first.naturalHeight, second.naturalHeight)
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext('2d', { willReadFrequently: true })
      context.drawImage(first, 0, 0)
      const a = context.getImageData(0, 0, width, height).data
      context.clearRect(0, 0, width, height)
      context.drawImage(second, 0, 0)
      const b = context.getImageData(0, 0, width, height).data
      let changed = 0
      let minX = width
      let minY = height
      let maxX = -1
      let maxY = -1
      const colors = new Map()
      for (let index = 0; index < a.length; index += 4) {
        if (a[index] === b[index] && a[index + 1] === b[index + 1] && a[index + 2] === b[index + 2] && a[index + 3] === b[index + 3]) continue
        changed += 1
        const pixel = index / 4
        const x = pixel % width
        const y = Math.floor(pixel / width)
        minX = Math.min(minX, x)
        minY = Math.min(minY, y)
        maxX = Math.max(maxX, x)
        maxY = Math.max(maxY, y)
        const key = `${b[index]},${b[index + 1]},${b[index + 2]},${b[index + 3]}`
        colors.set(key, (colors.get(key) ?? 0) + 1)
      }
      return {
        width,
        height,
        sizeBefore: [first.naturalWidth, first.naturalHeight],
        sizeAfter: [second.naturalWidth, second.naturalHeight],
        changed,
        total: width * height,
        ratio: changed / (width * height),
        bbox: changed === 0 ? null : [minX, minY, maxX - minX + 1, maxY - minY + 1],
        colors: [...colors.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([color, count]) => ({ color: `rgba(${color})`, count })),
      }
    },
    { before: before.toString('base64'), after: after.toString('base64') },
  )
  const sizeChanged = stats.sizeBefore.join('x') !== stats.sizeAfter.join('x')
  // A wholesale change is expected when a theme palette changes. An anomaly is
  // a size change or a large localized change inside an otherwise unchanged
  // surface, which needs a per-file explanation.
  const wholesale = stats.ratio >= 0.9
  const anomaly = sizeChanged || (!wholesale && stats.changed >= 5000)
  files.push({
    file,
    project: file.split('/')[3] ?? 'unknown',
    status: 'changed',
    reason,
    sizeChanged,
    wholesale,
    anomaly,
    ...stats,
  })
}
await browser.close()

const groups = {}
for (const entry of files) {
  groups[entry.project] ??= { count: 0, changedPixels: 0, sizeChanges: 0, wholesale: 0, anomalies: 0 }
  groups[entry.project].count += 1
  groups[entry.project].changedPixels += entry.changed ?? 0
  groups[entry.project].sizeChanges += entry.sizeChanged ? 1 : 0
  groups[entry.project].wholesale += entry.wholesale ? 1 : 0
  groups[entry.project].anomalies += entry.anomaly ? 1 : 0
}
const report = {
  from,
  fromSha,
  to,
  toSha,
  reason,
  command: `node docs/release/xui-2.0-p0-fixes/review-baselines.mjs --from ${from} --to ${to} --out ${out} --reason "${reason}"`,
  count: files.length,
  groups,
  files,
}
writeFileSync(`${out}.json`, JSON.stringify(report, null, 2) + '\n')

const rows = files.map((entry) =>
  entry.status === 'changed'
    ? `| \`${entry.file}\` | ${entry.project} | ${entry.changed} | ${(entry.ratio * 100).toFixed(2)}% | ${entry.sizeBefore.join('×')} → ${entry.sizeAfter.join('×')} | ${entry.bbox?.join(',') ?? '—'} | ${entry.colors?.map((color) => color.color).join('<br>') ?? '—'} | ${entry.wholesale ? 'wholesale' : 'localized'} | ${entry.anomaly ? '**yes**' : 'no'} | ${entry.reason} |`
    : `| \`${entry.file}\` | ${entry.project} | ${entry.status} | — | — | — | — | — | — | ${entry.reason} |`,
)
const markdown = [
  `# Visual baseline review: \`${from}..${to}\``,
  '',
  `- Resolved: \`${fromSha}\` → \`${toSha}\``,
  `- Files: **${files.length}**`,
  `- Reason: ${reason}`,
  `- Command: \`${report.command}\``,
  '',
  '## Groups',
  '',
  '| Project | Files | Changed pixels | Size changes | Wholesale | Anomalies |',
  '| --- | --- | --- | --- | --- | --- |',
  ...Object.entries(groups).map(
    ([project, value]) =>
      `| ${project} | ${value.count} | ${value.changedPixels} | ${value.sizeChanges} | ${value.wholesale} | ${value.anomalies} |`,
  ),
  '',
  '## Files',
  '',
  '| File | Project | Changed px | Ratio | Size before → after | BBox x,y,w,h | Top diff colors (after) | Scope | Anomaly | Reason |',
  '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  ...rows,
  '',
].join('\n')
writeFileSync(`${out}.md`, markdown)
console.log(`${files.length} files -> ${out}.json / ${out}.md`)
