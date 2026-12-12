#!/usr/bin/env node
/*
 * Targeted #109 evidence: the real toolbar Combobox open state at 320/390 in
 * both languages and themes. Run against a built docs preview:
 *
 *   pnpm docs:build
 *   pnpm --filter @xunserver/xui-docs exec vite preview \
 *     --host 127.0.0.1 --port 43230 --strictPort
 *   node docs/release/xui-p1-109/capture.mjs \
 *     --base http://127.0.0.1:43230 \
 *     --out docs/release/xui-p1-109/after-<sha> \
 *     --prefix after-<sha> --sha <sha>
 */
import { chromium } from '@playwright/test'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'

const args = Object.fromEntries(
  process.argv.slice(2).reduce((entries, value, index, all) => {
    if (value.startsWith('--')) entries.push([value.slice(2), all[index + 1]])
    return entries
  }, []),
)
const base = args.base ?? 'http://127.0.0.1:43230'
const out = args.out
const prefix = args.prefix
const sha = args.sha ?? 'unknown'
if (!out || !prefix) {
  console.error('--out and --prefix are required')
  process.exit(1)
}
mkdirSync(out, { recursive: true })

const browser = await chromium.launch()
const browserVersion = `Playwright Chromium ${browser.version()}`
const images = []
for (const lang of ['zh', 'en']) {
  for (const width of [320, 390]) {
    for (const theme of ['trading-dark', 'trading-light']) {
      const context = await browser.newContext({
        viewport: { width, height: 844 },
        deviceScaleFactor: 1,
        reducedMotion: 'reduce',
      })
      await context.addInitScript(
        ({ theme, locale }) => {
          localStorage.setItem('x-docs-theme', theme)
          localStorage.setItem('x-docs-density', 'default')
          localStorage.setItem('x-docs-lang', locale)
        },
        { theme, locale: lang },
      )
      const page = await context.newPage()
      const route = lang === 'en' ? '/en/design-system/' : '/design-system/'
      await page.goto(base + route)
      await page.locator('h1').first().waitFor()
      await page.evaluate(() => document.fonts.ready)
      const toolbar = page.getByTestId('p1-compact-toolbar')
      await toolbar.scrollIntoViewIfNeeded()
      const input = toolbar.getByRole('combobox', {
        name: lang === 'en' ? 'Symbol' : '标的',
      })
      await input.click()
      await page.getByRole('listbox').waitFor()
      const listbox = page.getByRole('listbox')
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      if (overflow > 0) throw new Error(`${lang}/${theme}/${width}: page overflow ${overflow}px`)
      const box = await listbox.boundingBox()
      if (box === null) throw new Error(`${lang}/${theme}/${width}: missing listbox`)
      if (box.x < 0 || box.x + box.width > width) {
        throw new Error(`${lang}/${theme}/${width}: listbox outside viewport ${JSON.stringify(box)}`)
      }
      const content = await page.locator('.x-combobox-content[data-open="true"]').evaluate((element) => {
        const style = getComputedStyle(element)
        return {
          width: style.width,
          maxWidth: style.maxWidth,
          overflowY: style.overflowY,
          scrollWidth: element.scrollWidth,
          clientWidth: element.clientWidth,
        }
      })
      if (content.scrollWidth > content.clientWidth + 1) {
        throw new Error(`${lang}/${theme}/${width}: horizontal content scroll`)
      }
      const file = `${prefix}__combobox-open__${lang}__${theme}__default__${width}x844__open.png`
      const path = `${out}/${file}`
      await page.screenshot({ path, animations: 'disabled', caret: 'hide' })
      const buffer = readFileSync(path)
      images.push({
        order: images.length + 1,
        file,
        scene: 'combobox-open',
        route,
        theme,
        density: 'default',
        viewport: `${width}x844`,
        state: 'open',
        lang,
        checks: [
          `page overflow: ${overflow}`,
          `listbox: ${Math.round(box.x)}..${Math.round(box.x + box.width)}`,
          `content: ${content.width} (max ${content.maxWidth})`,
          `vertical scroll: ${content.overflowY}`,
          `horizontal content scroll: ${content.scrollWidth - content.clientWidth}px`,
        ],
        width: buffer.readUInt32BE(16),
        height: buffer.readUInt32BE(20),
        bytes: statSync(path).size,
        sha256: createHash('sha256').update(buffer).digest('hex'),
      })
      await context.close()
    }
  }
}
await browser.close()
writeFileSync(
  `${out}/manifest.json`,
  `${JSON.stringify(
    {
      schemaVersion: 1,
      issue: 109,
      baseSha: '8da8e50d8aedd900e9a558a826ce578ef7c6450c',
      implementationSha: sha,
      base,
      browser: browserVersion,
      settings: {
        deviceScaleFactor: 1,
        reducedMotion: 'reduce',
        animations: 'disabled',
        fonts: 'bundled Noto Sans SC from the docs build',
      },
      images,
    },
    null,
    2,
  )}\n`,
)
writeFileSync(
  `${out}/SHA256SUMS`,
  `${images.map((image) => `${image.sha256}  ${image.file}`).join('\n')}\n`,
)
console.log(`captured ${images.length} images into ${out}`)
