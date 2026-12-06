import { readFileSync } from 'node:fs'
import path from 'node:path'
import { repoRoot } from './helpers.ts'

export type TokenMap = Map<string, string>

export function readCss(relativePath: string): string {
  return readFileSync(path.join(repoRoot(), relativePath), 'utf8')
}

export function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

export function ruleBodies(css: string, selectorFragment: string): string[] {
  const bodies: string[] = []
  let from = 0
  while (true) {
    const index = css.indexOf(selectorFragment, from)
    if (index === -1) break
    const open = css.indexOf('{', index)
    if (open === -1) break
    const close = css.indexOf('}', open)
    if (close === -1) break
    bodies.push(css.slice(open + 1, close))
    from = close + 1
  }
  return bodies
}

export function parseCustomProperties(css: string): TokenMap {
  const tokens: TokenMap = new Map()
  for (const match of css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    tokens.set(match[1]!, match[2]!.trim())
  }
  return tokens
}

export function themeTokens(relativePath: string, selector: string): TokenMap {
  const bodies = ruleBodies(readCss(relativePath), selector)
  if (bodies.length === 0) {
    throw new Error(`no rule for ${selector} in ${relativePath}`)
  }
  const tokens: TokenMap = new Map()
  for (const body of bodies) {
    for (const [name, value] of parseCustomProperties(body)) {
      tokens.set(name, value)
    }
  }
  return tokens
}

export function resolveToken(name: string, ...maps: TokenMap[]): string {
  for (const map of maps) {
    const value = map.get(name)
    if (value === undefined) continue
    const reference = value.match(/^var\((--[\w-]+)\)$/)
    return reference ? resolveToken(reference[1]!, ...maps) : value
  }
  throw new Error(`token not found: ${name}`)
}

export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const foreground = relativeLuminance(foregroundHex)
  const background = relativeLuminance(backgroundHex)
  const [light, dark] = foreground > background ? [foreground, background] : [background, foreground]
  return (light + 0.05) / (dark + 0.05)
}

function relativeLuminance(hex: string): number {
  const value = hex.trim().replace(/^#/, '')
  if (!/^[0-9a-fA-F]{6}$/.test(value)) {
    throw new Error(`expected a 6-digit hex color, got ${hex}`)
  }
  const channels = [0, 2, 4].map((offset) => Number.parseInt(value.slice(offset, offset + 2), 16) / 255)
  const linear = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  )
  return 0.2126 * linear[0]! + 0.7152 * linear[1]! + 0.0722 * linear[2]!
}
