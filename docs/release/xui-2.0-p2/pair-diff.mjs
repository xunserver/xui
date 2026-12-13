#!/usr/bin/env node
/*
 * Recompute pair-diff.json from a before and after capture directory.
 * Pairs are keyed by the file name after the capture prefix, so
 * `before-5c4f74b__alert-example__...png` matches
 * `after-<sha>__alert-example__...png`.
 *
 * Usage:
 *   node docs/release/xui-2.0-p2/pair-diff.mjs \
 *     [--before docs/release/xui-2.0-p2/before-5c4f74b] \
 *     [--after docs/release/xui-2.0-p2/after-<sha>] \
 *     [--out docs/release/xui-2.0-p2/pair-diff.json]
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))
const args = Object.fromEntries(
  process.argv.slice(2).reduce((entries, value, index, all) => {
    if (value.startsWith('--')) entries.push([value.slice(2), all[index + 1]])
    return entries
  }, []),
)
const beforeDir = path.resolve(args.before ?? path.join(root, 'before-5c4f74b'))
const afterDir = path.resolve(args.after ?? path.join(root, 'after-7e90b97'))
const outFile = path.resolve(args.out ?? path.join(root, 'pair-diff.json'))

function keyOf(file) {
  const marker = file.indexOf('__')
  if (marker === -1) throw new Error(`unexpected capture name: ${file}`)
  return file.slice(marker + 2)
}

function decodePng(buffer) {
  if (buffer.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG')
  let offset = 8
  let width = 0
  let height = 0
  let bitDepth = 0
  let colorType = 0
  const idat = []
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset)
    const type = buffer.toString('ascii', offset + 4, offset + 8)
    const data = buffer.subarray(offset + 8, offset + 8 + length)
    offset += 12 + length
    if (type === 'IHDR') {
      width = data.readUInt32BE(0)
      height = data.readUInt32BE(4)
      bitDepth = data[8]
      colorType = data[9]
    } else if (type === 'IDAT') {
      idat.push(data)
    } else if (type === 'IEND') {
      break
    }
  }
  if (bitDepth !== 8) throw new Error(`unsupported bit depth ${bitDepth}`)
  const channels =
    colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 4 ? 2 : colorType === 0 ? 1 : 0
  if (channels === 0) throw new Error(`unsupported color type ${colorType}`)
  const raw = inflateSync(Buffer.concat(idat))
  const stride = width * channels
  const pixels = Buffer.alloc(height * stride)
  let previous = Buffer.alloc(stride)
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)]
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1))
    const row = pixels.subarray(y * stride, (y + 1) * stride)
    for (let x = 0; x < stride; x += 1) {
      const left = x >= channels ? row[x - channels] : 0
      const up = previous[x]
      const upLeft = x >= channels ? previous[x - channels] : 0
      let value = line[x]
      if (filter === 1) value += left
      else if (filter === 2) value += up
      else if (filter === 3) value += (left + up) >> 1
      else if (filter === 4) {
        const p = left + up - upLeft
        const pa = Math.abs(p - left)
        const pb = Math.abs(p - up)
        const pc = Math.abs(p - upLeft)
        value += pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft
      } else if (filter !== 0) {
        throw new Error(`unsupported filter ${filter}`)
      }
      row[x] = value & 0xff
    }
    previous = row
  }
  return { width, height, channels, pixels }
}

function compare(firstPath, secondPath) {
  const firstBuffer = readFileSync(firstPath)
  const secondBuffer = readFileSync(secondPath)
  if (firstBuffer.equals(secondBuffer)) {
    return { ratio: 0, bbox: null }
  }
  const first = decodePng(firstBuffer)
  const second = decodePng(secondBuffer)
  if (first.channels !== second.channels) {
    throw new Error(`channel mismatch: ${firstPath} vs ${secondPath}`)
  }
  // Screenshots grow or shrink between states (for example taller Alert
  // padding). Compare the union so extra rows count as changed instead of
  // skipping the pair.
  const width = Math.max(first.width, second.width)
  const height = Math.max(first.height, second.height)
  const channels = first.channels
  // Screenshot reruns can differ by a few channel units on the same pixels
  // (font rasterization and PNG encoders). A small absolute threshold keeps
  // those pairs at 0 while still flagging layout, color, and size changes.
  const threshold = Number(process.env.PAIR_DIFF_THRESHOLD ?? 8)
  let diff = 0
  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1
  const sample = (image, x, y, channel) => {
    if (x >= image.width || y >= image.height) return null
    return image.pixels[(y * image.width + x) * channels + channel]
  }
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let changed = x >= first.width || y >= first.height || x >= second.width || y >= second.height
      if (!changed) {
        for (let channel = 0; channel < channels; channel += 1) {
          const a = sample(first, x, y, channel)
          const b = sample(second, x, y, channel)
          if (a === null || b === null || Math.abs(a - b) > threshold) {
            changed = true
            break
          }
        }
      }
      if (changed) {
        diff += 1
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }
  return {
    ratio: diff / (width * height),
    bbox: maxX === -1 ? null : [minX, minY, maxX - minX + 1, maxY - minY + 1],
  }
}

function imageSizes(manifest) {
  return new Map(manifest.images.map((image) => [keyOf(image.file), [image.width, image.height]]))
}

const before = JSON.parse(readFileSync(path.join(beforeDir, 'manifest.json'), 'utf8'))
const after = JSON.parse(readFileSync(path.join(afterDir, 'manifest.json'), 'utf8'))
const beforeFiles = new Map(before.images.map((image) => [keyOf(image.file), image.file]))
const afterFiles = new Map(after.images.map((image) => [keyOf(image.file), image.file]))
const beforeSizes = imageSizes(before)
const afterSizes = imageSizes(after)
const pairs = []
for (const [key, beforeFile] of beforeFiles) {
  const afterFile = afterFiles.get(key)
  if (afterFile === undefined) continue
  const result = compare(path.join(beforeDir, beforeFile), path.join(afterDir, afterFile))
  pairs.push({
    key,
    old: beforeSizes.get(key),
    new: afterSizes.get(key),
    ratio: result.ratio,
    bbox: result.bbox,
  })
}
pairs.sort((first, second) => first.key.localeCompare(second.key))
const extras = [...afterFiles.keys()].filter((key) => !beforeFiles.has(key)).sort()
writeFileSync(outFile, `${JSON.stringify({ pairs, extras }, null, 2)}\n`)
console.log(
  `pairs ${pairs.length}, extras ${extras.length}, before ${before.images.length}, after ${after.images.length}`,
)

