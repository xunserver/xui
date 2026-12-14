#!/usr/bin/env node
/*
 * Pair the P3 before and after capture manifests by scene/theme/density/
 * viewport/state/language. New scenes exist only in the after manifest and
 * are reported separately instead of being treated as diffs.
 *
 * Usage:
 *   node docs/release/xui-2.0-p3/pair-diff.mjs \
 *     --before docs/release/xui-2.0-p3/before-ce807e4 \
 *     --after docs/release/xui-2.0-p3/after-<sha> \
 *     --out docs/release/xui-2.0-p3/pair-diff.json
 */
import { readFileSync, writeFileSync } from 'node:fs'

const args = Object.fromEntries(
  process.argv.slice(2).reduce((entries, value, index, all) => {
    if (value.startsWith('--')) entries.push([value.slice(2), all[index + 1]])
    return entries
  }, []),
)
const beforeDirectory = args.before
const afterDirectory = args.after
const out = args.out
if (!beforeDirectory || !afterDirectory || !out) {
  console.error('--before, --after, and --out are required')
  process.exit(1)
}

const keyOf = (image) =>
  [image.scene, image.theme, image.density, image.viewport, image.state, image.lang ?? 'zh'].join('|')

const before = JSON.parse(readFileSync(`${beforeDirectory}/manifest.json`, 'utf8'))
const after = JSON.parse(readFileSync(`${afterDirectory}/manifest.json`, 'utf8'))
const beforeByKey = new Map(before.images.map((image) => [keyOf(image), image]))
const afterByKey = new Map(after.images.map((image) => [keyOf(image), image]))

const pairs = []
const added = []
for (const [key, image] of afterByKey) {
  const previous = beforeByKey.get(key)
  if (previous === undefined) {
    added.push({ key, file: image.file, scene: image.scene, criterion: image.criterion })
    continue
  }
  pairs.push({
    key,
    scene: image.scene,
    criterion: image.criterion,
    before: previous.file,
    after: image.file,
    changed: previous.sha256 !== image.sha256,
    beforeBytes: previous.bytes,
    afterBytes: image.bytes,
    beforeSha256: previous.sha256,
    afterSha256: image.sha256,
  })
}
const removed = [...beforeByKey.entries()]
  .filter(([key]) => !afterByKey.has(key))
  .map(([key, image]) => ({ key, file: image.file, scene: image.scene }))

const report = {
  issue: 80,
  before: { sha: before.source.sha, version: before.source.version, images: before.images.length },
  after: { sha: after.source.sha, version: after.source.version, images: after.images.length },
  totals: {
    comparable: pairs.length,
    changed: pairs.filter((pair) => pair.changed).length,
    unchanged: pairs.filter((pair) => !pair.changed).length,
    added: added.length,
    removed: removed.length,
  },
  changedByScene: Object.fromEntries(
    [...new Set(pairs.filter((pair) => pair.changed).map((pair) => pair.scene))]
      .sort()
      .map((scene) => [
        scene,
        pairs.filter((pair) => pair.changed && pair.scene === scene).length,
      ]),
  ),
  pairs,
  added,
  removed,
}
writeFileSync(out, `${JSON.stringify(report, null, 2)}\n`)
console.log(
  `paired ${report.totals.comparable} images: ${report.totals.changed} changed, ${report.totals.unchanged} unchanged, ${report.totals.added} after-only, ${report.totals.removed} removed`,
)
