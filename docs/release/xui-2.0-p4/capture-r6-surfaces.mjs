#!/usr/bin/env node
// Captures affected DataGrid surfaces at the round-six product SHA and records visual/CV state.
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const workspace = path.resolve(scriptDir, '..', '..', '..')
const require = createRequire(path.join(workspace, 'package.json'))
const { chromium } = require('@playwright/test')
const args = {}
for (let index = 2; index < process.argv.length; index += 1) {
  const token = process.argv[index]
  if (!token.startsWith('--')) continue
  const key = token.slice(2)
  const next = process.argv[index + 1]
  if (next === undefined || next.startsWith('--')) args[key] = 'true'
  else {
    args[key] = next
    index += 1
  }
}
for (const key of ['docsBase', 'terminalBase', 'outDir', 'productSha']) if (args[key] === undefined) throw new Error(`missing --${key}`)
const outDir = path.resolve(args.outDir)
mkdirSync(outDir, { recursive: true })
const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex')
const shots = []
const checks = []
const browser = await chromium.launch()
const browserVersion = browser.version()
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce', locale: 'en-US', timezoneId: 'UTC' })
await context.addInitScript(() => {
  localStorage.setItem('x-docs-theme', 'trading-dark')
  localStorage.setItem('x-docs-density', 'default')
  localStorage.setItem('x-docs-lang', 'zh')
})
const page = await context.newPage()
const pageErrors = []
const consoleErrors = []
page.on('pageerror', (error) => pageErrors.push(error.message))
page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()) })
const capture = async (name, locator) => {
  const buffer = await locator.screenshot({ animations: 'disabled', caret: 'hide' })
  const file = `${name}.png`
  writeFileSync(path.join(outDir, file), buffer)
  shots.push({ file, bytes: buffer.length, sha256: sha256(buffer) })
  return file
}
// Docs scene B stress: top, middle, last, focused cell.
await page.goto(`${args.docsBase}/design-system/#grid-stress`, { waitUntil: 'load' })
await page.getByTestId('p4-grid-stress-showcase').waitFor({ state: 'visible', timeout: 20000 })
await page.getByTestId('p4-stress-grid').waitFor({ state: 'visible', timeout: 20000 })
const stressSection = page.getByTestId('p4-grid-stress-showcase')
await page.waitForTimeout(400)
await capture('r6-docs-stress-top-1440x900', stressSection)
const gridState = await page.evaluate(() => {
  const rows = [...document.querySelectorAll('[data-testid="p4-stress-grid"] .x-data-grid-row')]
  return {
    mountedRows: rows.length,
    cvAutoRows: rows.filter((row) => getComputedStyle(row).contentVisibility === 'auto').length,
    cvVisibleRows: rows.filter((row) => getComputedStyle(row).contentVisibility === 'visible').length,
  }
})
checks.push({ name: 'docs-stress-visible-cv', ...gridState })
await page.getByTestId('p4-stress-goto-50000').click()
await page.waitForTimeout(400)
await capture('r6-docs-stress-middle-1440x900', stressSection)
await page.getByTestId('p4-stress-goto-99999').click()
await page.waitForTimeout(500)
await capture('r6-docs-stress-last-1440x900', stressSection)
await page.getByTestId('p4-stress-focus-cell').click()
await page.waitForTimeout(300)
await capture('r6-docs-stress-focus-1440x900', stressSection)
// Docs scene A top.
await page.goto(`${args.docsBase}/design-system/#grid`, { waitUntil: 'load' })
await page.getByTestId('p4-grid-basic').waitFor({ state: 'visible', timeout: 20000 })
await page.waitForTimeout(300)
await capture('r6-docs-scene-a-top-1440x900', page.getByTestId('p4-grid-basic-block'))
// Terminal static orders grid in two skins.
for (const skin of ['trading-dark', 'company']) {
  await page.goto(`${args.terminalBase}/?static=1&skin=${skin}&density=default`, { waitUntil: 'load' })
  await page.waitForTimeout(600)
  await capture(`r6-terminal-orders-${skin}-1440x900`, page.locator('body'))
}
await context.close()
await browser.close()
const manifest = {
  schemaVersion: 1,
  kind: 'round6-surface-captures',
  productSha: args.productSha,
  capturedAt: new Date().toISOString(),
  browserVersion,
  docsBase: args.docsBase,
  terminalBase: args.terminalBase,
  viewport: { width: 1440, height: 900, deviceScaleFactor: 1 },
  shots,
  checks,
  pageErrors,
  consoleErrors,
}
writeFileSync(path.join(outDir, 'screenshot-manifest.json'), JSON.stringify(manifest, null, 2))
console.log(JSON.stringify({ shots: shots.length, checks, pageErrors, consoleErrors }))
