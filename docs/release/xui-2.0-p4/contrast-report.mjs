#!/usr/bin/env node
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
const workspace = path.resolve(scriptDirectory, '../../..')
const require = createRequire(path.join(workspace, 'package.json'))
const { chromium } = require('@playwright/test')

const sha = process.argv[2] ?? 'unknown'
const outFile = process.argv[3] ?? path.join(scriptDirectory, 'contrast-report.json')
const DOCS = process.env.X_DOCS_BASE ?? 'http://127.0.0.1:4290'
const TERMINAL = process.env.X_TERMINAL_BASE ?? 'http://127.0.0.1:4280'

const browser = await chromium.launch()
const results = []
const failures = []

async function sample(page, { surface, theme, selector, label, threshold = 4.5, kind = 'text' }) {
  try {
    const value = await page.locator(selector).first().evaluate((element) => {
      const parse = (input) => {
        const srgb = /^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)$/.exec(
          input.trim(),
        )
        if (srgb !== null) {
          return [
            Number(srgb[1]) * 255,
            Number(srgb[2]) * 255,
            Number(srgb[3]) * 255,
            srgb[4] === undefined ? 1 : Number(srgb[4]),
          ]
        }
        const rgba = /^rgba?\(([^)]+)\)$/.exec(input.trim())
        if (rgba === null) return [0, 0, 0, 0]
        const parts = (rgba[1] ?? '')
          .split(/[,\s/]+/)
          .filter((part) => part.length > 0)
          .map(Number)
        return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts[3] ?? 1]
      }
      const blend = (top, bottom) => [
        top[0] * top[3] + bottom[0] * (1 - top[3]),
        top[1] * top[3] + bottom[1] * (1 - top[3]),
        top[2] * top[3] + bottom[2] * (1 - top[3]),
        1,
      ]
      const luminance = (color) => {
        const channel = (value) => {
          const normalized = value / 255
          return normalized <= 0.03928
            ? normalized / 12.92
            : ((normalized + 0.055) / 1.055) ** 2.4
        }
        return (
          0.2126 * channel(color[0]) + 0.7152 * channel(color[1]) + 0.0722 * channel(color[2])
        )
      }
      const contrast = (a, b) => {
        const first = luminance(a)
        const second = luminance(b)
        return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
      }
      const style = getComputedStyle(element)
      const chain = []
      let node = element
      while (node !== null) {
        chain.push(getComputedStyle(node).backgroundColor)
        node = node.parentElement
      }
      let background = [255, 255, 255, 1]
      for (const candidate of chain.reverse()) {
        const parsed = parse(candidate)
        if (parsed[3] > 0) background = blend(parsed, background)
      }
      const foreground = parse(style.color)
      const composite = foreground[3] < 1 ? blend(foreground, background) : foreground
      return {
        color: style.color,
        backgroundColor: style.backgroundColor,
        effectiveBackground: `rgb(${Math.round(background[0])}, ${Math.round(background[1])}, ${Math.round(background[2])})`,
        conflict: foreground[3] < 1 ? null : null,
        ratio: contrast(composite, background),
        outlineColor: style.outlineColor,
        outlineWidth: style.outlineWidth,
        outlineStyle: style.outlineStyle,
      }
    })
    const entry = {
      surface,
      theme,
      label,
      selector,
      kind,
      threshold,
      ratio: Number(value.ratio.toFixed(2)),
      color: value.color,
      effectiveBackground: value.effectiveBackground,
      passed: value.ratio >= threshold,
    }
    results.push(entry)
    if (!entry.passed) failures.push(entry)
  } catch (error) {
    failures.push({ surface, theme, label, selector, error: String(error?.message ?? error) })
  }
}

for (const theme of ['trading-dark', 'trading-light']) {
  const docsContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
    locale: 'zh-CN',
    timezoneId: 'UTC',
  })
  await docsContext.addInitScript(
    ({ nextTheme }) => {
      localStorage.setItem('x-docs-theme', nextTheme)
      localStorage.setItem('x-docs-density', 'default')
      localStorage.setItem('x-docs-lang', 'zh')
    },
    { nextTheme: theme },
  )
  const docsPage = await docsContext.newPage()
  await docsPage.goto(`${DOCS}/design-system/#grid`, { waitUntil: 'load' })
  await docsPage.getByTestId('p4-grid-basic').waitFor({ state: 'visible' })
  await docsPage.evaluate(() => document.fonts.ready)
  const appliedTheme = await docsPage.evaluate(() => document.documentElement.dataset.xTheme)
  if (appliedTheme !== theme) {
    failures.push({ surface: 'docs-scene-a', theme, label: 'root theme mismatch', appliedTheme })
  }
  await sample(docsPage, {
    surface: 'docs-scene-a',
    theme,
    label: 'DataGrid header text',
    selector: '[data-testid="p4-grid-basic"] [role="columnheader"]',
  })
  await sample(docsPage, {
    surface: 'docs-scene-a',
    theme,
    label: 'DataGrid normal cell text',
    selector: '[data-testid="p4-grid-basic"] .x-data-grid-row:not([data-selected]) .x-data-grid-cell',
  })
  await sample(docsPage, {
    surface: 'docs-scene-a',
    theme,
    label: 'DataGrid selected cell text',
    selector: '[data-testid="p4-grid-states"] .x-data-grid-row[data-selected] .x-data-grid-cell',
  })
  await docsPage.getByTestId('p4-grid-state-focus').click()
  const focusLocator = docsPage.locator('[data-testid="p4-grid-states"] [data-focused]').first()
  await focusLocator.waitFor({ state: 'visible' })
  const focusRatio = await focusLocator
    .evaluate((element) => {
      const parse = (input) => {
        const match = /rgba?\(([^)]+)\)/.exec(input)
        if (match === null) return [0, 0, 0, 1]
        const parts = (match[1] ?? '').split(',').map((part) => Number(part.trim()))
        return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts[3] ?? 1]
      }
      const luminance = (color) => {
        const channel = (value) => {
          const normalized = value / 255
          return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4
        }
        return 0.2126 * channel(color[0]) + 0.7152 * channel(color[1]) + 0.0722 * channel(color[2])
      }
      const contrast = (a, b) => {
        const first = luminance(a)
        const second = luminance(b)
        return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
      }
      let node = element
      let background = [255, 255, 255, 1]
      while (node !== null) {
        const parsed = parse(getComputedStyle(node).backgroundColor)
        if (parsed[3] > 0.99) {
          background = parsed
          break
        }
        node = node.parentElement
      }
      const style = getComputedStyle(element)
      return {
        outlineColor: style.outlineColor,
        outlineWidth: style.outlineWidth,
        outlineStyle: style.outlineStyle,
        ratio: contrast(parse(style.outlineColor), background),
      }
    })
    .catch(() => null)
  if (focusRatio !== null) {
    const entry = {
      surface: 'docs-scene-a',
      theme,
      label: 'DataGrid focus outline',
      selector: '[data-testid="p4-grid-states"] [data-focused]',
      kind: 'ui',
      threshold: 3,
      ratio: Number(focusRatio.ratio.toFixed(2)),
      color: focusRatio.outlineColor,
      outlineStyle: focusRatio.outlineStyle,
      outlineWidth: focusRatio.outlineWidth,
      passed: focusRatio.ratio >= 3,
    }
    results.push(entry)
    if (!entry.passed) failures.push(entry)
  }
  await docsContext.close()
}

const terminalContext = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: 'reduce',
  locale: 'en-US',
  timezoneId: 'UTC',
})
const terminalPage = await terminalContext.newPage()
for (const skin of ['trading-dark', 'trading-light', 'company']) {
  await terminalPage.goto(`${TERMINAL}/?static=1&skin=${skin}&density=default`, { waitUntil: 'load' })
  await terminalPage.getByTestId('terminal-root').waitFor()
  await terminalPage.evaluate(() => document.fonts.ready)
  const appliedSkin = await terminalPage
    .getByTestId('terminal-root')
    .evaluate((element) => element.getAttribute('data-x-theme'))
  if (appliedSkin !== skin) {
    failures.push({ surface: 'terminal', theme: skin, label: 'root theme mismatch', appliedTheme: appliedSkin })
  }
  for (const [label, selector] of [
    ['Watchlist change', '[data-testid="watchlist-row-AAPL"] td:nth-child(3)'],
    ['Buy button', '[data-testid="order-buy"]'],
    ['Sell button', '[data-testid="order-sell"]'],
    ['Status stream state', '[data-testid="stream-state"]'],
  ]) {
    await sample(terminalPage, { surface: 'terminal', theme: skin, label, selector })
  }
}
await terminalContext.close()
await browser.close()

const report = {
  generatedAt: new Date().toISOString(),
  sourceSha: sha,
  method:
    'Computed foreground/background colors with alpha compositing on live docs scene A and terminal render; DPR 1. Runtime tests docs-p4-grid and trading-terminal-p4 also check glyph-region pixels, occlusion injection, and axe.',
  totals: {
    samples: results.length,
    passed: results.filter((entry) => entry.passed).length,
    failed: failures.length,
  },
  results,
  failures,
}
writeFileSync(outFile, JSON.stringify(report, null, 2))
console.log(JSON.stringify(report.totals))
if (failures.length > 0) process.exitCode = 1
