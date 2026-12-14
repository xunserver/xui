#!/usr/bin/env node
/*
 * P3 painted-color contrast report. Reads the resolved text and effective
 * background colors from the real preview build in both official themes.
 *
 * Usage:
 *   node docs/release/xui-2.0-p3/contrast-report.mjs \
 *     --base http://127.0.0.1:43212 \
 *     --out docs/release/xui-2.0-p3/contrast-report.json
 */
import { chromium } from '@playwright/test'
import { writeFileSync } from 'node:fs'

const args = Object.fromEntries(
  process.argv.slice(2).reduce((entries, value, index, all) => {
    if (value.startsWith('--')) entries.push([value.slice(2), all[index + 1]])
    return entries
  }, []),
)
const base = args.base ?? 'http://127.0.0.1:43212'
const out = args.out ?? 'docs/release/xui-2.0-p3/contrast-report.json'

function parseRgb(value) {
  const rgb = value.match(/rgba?\(([^)]+)\)/)
  if (rgb) return rgb[1].split(',').slice(0, 3).map(Number)
  const srgb = value.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/)
  if (srgb) return [Number(srgb[1]) * 255, Number(srgb[2]) * 255, Number(srgb[3]) * 255]
  throw new Error(`unsupported color: ${value}`)
}

function luminance([r, g, b]) {
  const linear = (channel) => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

function contrast(foreground, background) {
  const first = luminance(parseRgb(foreground))
  const second = luminance(parseRgb(background))
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

async function sample(page, route, selector, threshold, options = {}) {
  await page.goto(base + route)
  await page.waitForLoadState('load')
  const locator = page.locator(selector).first()
  await locator.waitFor()
  if (options.focus === true) await locator.focus()
  const property = options.property ?? 'color'
  const colors = await locator.evaluate((element, prop) => {
    const parse = (value) => {
      const rgb = value.match(/rgba?\(([^)]+)\)/)
      if (rgb) {
        const parts = rgb[1].split(',').map((part) => Number(part.trim()))
        return [parts[0], parts[1], parts[2], parts[3] ?? 1]
      }
      const srgb = value.match(
        /color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)/,
      )
      if (srgb) {
        return [
          Number(srgb[1]) * 255,
          Number(srgb[2]) * 255,
          Number(srgb[3]) * 255,
          srgb[4] === undefined ? 1 : Number(srgb[4]),
        ]
      }
      return null
    }
    const composite = (layers) => {
      let [r, g, b] = [0, 0, 0]
      for (let index = layers.length - 1; index >= 0; index -= 1) {
        const [sr, sg, sb, alpha] = layers[index]
        r = sr * alpha + r * (1 - alpha)
        g = sg * alpha + g * (1 - alpha)
        b = sb * alpha + b * (1 - alpha)
      }
      return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`
    }
    const computed = getComputedStyle(element)
    const rawText = prop === 'outlineColor' ? computed.outlineColor : computed.color
    const layers = []
    let node = element
    while (node !== null) {
      const value = getComputedStyle(node).backgroundColor
      if (value !== 'rgba(0, 0, 0, 0)' && value !== 'transparent') {
        const parsed = parse(value)
        if (parsed !== null) layers.push(parsed)
      }
      node = node.parentElement
    }
    return {
      text: rawText,
      background: composite(layers),
      rawText,
      rawBackground: layers.length > 0 ? getComputedStyle(element).backgroundColor : 'none',
      opacity: Number(computed.opacity),
    }
  }, property)
  const ratio = (() => {
    const foreground = parseRgb(colors.text)
    const background = parseRgb(colors.background)
    const opacity = Number.isFinite(colors.opacity) ? colors.opacity : 1
    const effective = foreground.map(
      (channel, index) => channel * opacity + background[index] * (1 - opacity),
    )
    return contrast(`rgb(${effective[0]}, ${effective[1]}, ${effective[2]})`, colors.background)
  })()
  return {
    route,
    selector,
    threshold,
    ratio: Number(ratio.toFixed(2)),
    pass: ratio >= threshold,
    foreground: colors.rawText,
    background: colors.rawBackground,
  }
}

const browser = await chromium.launch()
const results = []
for (const theme of ['trading-dark', 'trading-light']) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  await context.addInitScript((value) => {
    localStorage.setItem('x-docs-theme', value)
    localStorage.setItem('x-docs-density', 'default')
    localStorage.setItem('x-docs-lang', 'zh')
  }, theme)
  const page = await context.newPage()

  for (const tone of ['neutral', 'primary', 'success', 'warning', 'danger']) {
    results.push({
      theme,
      name: `badge-${tone}`,
      ...(await sample(
        page,
        '/design-system/#display',
        `#display .x-badge[data-tone="${tone}"]`,
        4.5,
      )),
    })
  }
  results.push({
    theme,
    name: 'table-text',
    ...(await sample(page, '/design-system/#data', '#data .x-table-body .x-table-cell', 4.5)),
  })
  results.push({
    theme,
    name: 'table-header',
    ...(await sample(page, '/design-system/#data', '#data .x-table-header .x-table-head', 4.5)),
  })
  results.push({
    theme,
    name: 'pagination-current',
    ...(await sample(page, '/design-system/#data', '#data .x-pagination-link[data-state="active"]', 4.5)),
  })
  results.push({
    theme,
    name: 'panel-header',
    ...(await sample(page, '/design-system/#workbench', '#workbench .p3w-panel .x-panel-header', 4.5)),
  })
  results.push({
    theme,
    name: 'breadcrumb-link',
    ...(await sample(page, '/design-system/#workbench', '#workbench .x-breadcrumb-link', 4.5)),
  })
  results.push({
    theme,
    name: 'nav-focus-ring',
    ...(await sample(
      page,
      '/design-system/#workbench',
      '#workbench .p3w-nav-item',
      3,
      { focus: true, property: 'outlineColor' },
    )),
  })
  results.push({
    theme,
    name: 'tabs-disabled',
    ...(await sample(
      page,
      '/components/tabs/',
      '#examples .x-tabs-trigger[data-disabled]',
      3,
    )),
  })
  await context.close()
}

await browser.close()
const report = {
  issue: 80,
  method:
    'Resolved computed text/outline and nearest opaque background colors from the preview build; ratios use WCAG 2.x relative luminance.',
  thresholds: { text: 4.5, nonText: 3 },
  failures: results.filter((entry) => !entry.pass),
  results,
}
writeFileSync(out, `${JSON.stringify(report, null, 2)}\n`)
console.log(
  `sampled ${results.length} color pairs: ${report.failures.length} below threshold`,
)
if (report.failures.length > 0) process.exitCode = 1
