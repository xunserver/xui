#!/usr/bin/env node
/*
 * Rendered contrast report for the P2 overlays/feedback surfaces.
 * Usage: node docs/release/xui-2.0-p2/contrast-report.mjs [base-url]
 */
import { chromium } from '@playwright/test'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const base = process.argv[2] ?? 'http://127.0.0.1:43210'
const root = path.dirname(fileURLToPath(import.meta.url))
const themes = ['trading-dark', 'trading-light']

function parseColor(value) {
  const srgb = /^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)$/.exec(value)
  if (srgb !== null) {
    return [Number(srgb[1]) * 255, Number(srgb[2]) * 255, Number(srgb[3]) * 255, Number(srgb[4] ?? 1)]
  }
  const match = /rgba?\(([^)]+)\)/.exec(value)
  if (match === null) return [0, 0, 0, 0]
  const parts = match[1].split(',').map((part) => Number(part.trim()))
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts[3] ?? 1]
}

function luminance([red, green, blue]) {
  const channel = (value) => {
    const normalized = value / 255
    return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue)
}

function contrast(first, second) {
  const a = luminance(first)
  const b = luminance(second)
  return Number(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2))
}

async function styles(locator, properties) {
  return locator.evaluate((element, names) => {
    const style = getComputedStyle(element)
    return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name)]))
  }, properties)
}

async function samplePixels(page, locator, points) {
  const image = (await locator.screenshot({ animations: 'disabled' })).toString('base64')
  return page.evaluate(
    async ({ source, samples }) => {
      const element = new Image()
      element.src = `data:image/png;base64,${source}`
      await element.decode()
      const canvas = document.createElement('canvas')
      canvas.width = element.naturalWidth
      canvas.height = element.naturalHeight
      const context = canvas.getContext('2d')
      context.drawImage(element, 0, 0)
      return samples.map(({ x, y }) => {
        const pixel = context.getImageData(x, y, 1, 1).data
        return [pixel[0], pixel[1], pixel[2], pixel[3] / 255]
      })
    },
    { source: image, samples: points },
  )
}

const browser = await chromium.launch()
const report = { base, themes: {} }

for (const theme of themes) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  await context.addInitScript((value) => {
    localStorage.setItem('x-docs-theme', value)
    localStorage.setItem('x-docs-density', 'default')
    localStorage.setItem('x-docs-lang', 'zh')
  }, theme)
  const page = await context.newPage()
  const entries = []

  const addPair = (name, foreground, background, threshold = 4.5) => {
    const ratio = contrast(parseColor(foreground), parseColor(background))
    entries.push({ name, foreground, background, ratio, threshold, pass: ratio >= threshold })
  }

  await page.goto(base + '/components/alert/')
  await page.waitForLoadState('load')
  const alert = page.getByTestId('example-alert-tones').locator('.x-alert').first()
  {
    const s = await styles(alert, ['background-color', 'border-top-color'])
    const title = await styles(alert.locator('.x-alert-title'), ['color'])
    const description = await styles(alert.locator('.x-alert-description'), ['color'])
    addPair('alert title', title.color, s['background-color'])
    addPair('alert description', description.color, s['background-color'])
    addPair('alert boundary', s['border-top-color'], s['background-color'], 3)
  }

  await page.goto(base + '/en/components/dialog/')
  await page.waitForLoadState('load')
  {
    const frame = page.getByTestId('docs-example-dialog-form')
    await frame.getByRole('button', { name: 'Edit strategy' }).click()
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    const s = await styles(dialog, ['background-color', 'border-top-color'])
    const title = await styles(dialog.locator('.x-dialog-title'), ['color'])
    const description = await styles(dialog.locator('.x-dialog-description'), ['color'])
    addPair('dialog title', title.color, s['background-color'])
    addPair('dialog description', description.color, s['background-color'])
    addPair('dialog boundary', s['border-top-color'], s['background-color'], 3)
    await page.keyboard.press('Escape')
  }

  await page.goto(base + '/en/components/dropdown-menu/')
  await page.waitForLoadState('load')
  {
    const frame = page.getByTestId('docs-example-dropdown-menu-states')
    await frame.getByRole('button', { name: 'Actions' }).click()
    const menu = page.getByRole('menu')
    await menu.waitFor()
    const s = await styles(menu, ['background-color'])
    const item = await styles(menu.locator('.x-menu-item').first(), ['color'])
    addPair('menu item text', item.color, s['background-color'])
    await page.keyboard.press('Escape')
  }

  await page.goto(base + '/components/toast/')
  await page.waitForLoadState('load')
  {
    const frame = page.getByTestId('docs-example-toast-tones')
    await frame.getByRole('button', { name: 'Info' }).click()
    const toast = page.locator('.x-toast').last()
    await toast.waitFor()
    const s = await styles(toast, ['background-color', 'border-top-color'])
    const title = await styles(toast.locator('.x-toast-title'), ['color'])
    const description = await styles(toast.locator('.x-toast-description'), ['color'])
    addPair('toast title', title.color, s['background-color'])
    addPair('toast description', description.color, s['background-color'])
    addPair('toast boundary', s['border-top-color'], s['background-color'], 3)
  }

  await page.goto(base + '/components/progress/')
  await page.waitForLoadState('load')
  {
    const bar = page.getByTestId('example-progress-low').locator('.x-progress').nth(4)
    const box = await bar.boundingBox()
    const [start, middle, end] = await samplePixels(page, bar, [
      { x: 2, y: Math.floor(box.height / 2) },
      { x: Math.floor(box.width / 2), y: Math.floor(box.height / 2) },
      { x: box.width - 2, y: Math.floor(box.height / 2) },
    ])
    const zero = page.getByTestId('example-progress-low').locator('.x-progress').first()
    const zeroBox = await zero.boundingBox()
    const [track] = await samplePixels(page, zero, [
      { x: 2, y: Math.floor(zeroBox.height / 2) },
    ])
    for (const [name, sample] of [
      ['progress start', start],
      ['progress middle', middle],
    ]) {
      const ratio = contrast(sample, track)
      entries.push({
        name,
        foreground: `rgb(${sample.slice(0, 3).join(' ')})`,
        background: `rgb(${track.slice(0, 3).join(' ')})`,
        ratio,
        threshold: 3,
        pass: ratio >= 3,
      })
    }
    // The end sample is track for a 60% bar; record it as a reference, not a pass/fail pair.
    entries.push({
      name: 'progress track reference',
      foreground: `rgb(${end.slice(0, 3).join(' ')})`,
      background: `rgb(${track.slice(0, 3).join(' ')})`,
      ratio: contrast(end, track),
      threshold: 0,
      pass: true,
    })
  }

  await page.goto(base + '/design-system/')
  await page.waitForLoadState('load')
  {
    const ring = await page.evaluate(() => {
      const probe = document.createElement('div')
      probe.style.color = 'var(--x-focus-ring)'
      document.body.append(probe)
      const color = getComputedStyle(probe).color
      probe.remove()
      return color
    })
    const surface = await page.evaluate(() => {
      const probe = document.createElement('div')
      probe.style.backgroundColor = 'var(--x-surface)'
      document.body.append(probe)
      const color = getComputedStyle(probe).backgroundColor
      probe.remove()
      return color
    })
    addPair('focus ring on surface', ring, surface, 3)
  }

  report.themes[theme] = {
    entries,
    allPass: entries.every((entry) => entry.pass),
    minimumText: Math.min(
      ...entries.filter((entry) => entry.threshold === 4.5).map((entry) => entry.ratio),
    ),
    minimumNonText: Math.min(
      ...entries.filter((entry) => entry.threshold === 3).map((entry) => entry.ratio),
    ),
  }
  await context.close()
}

await browser.close()
writeFileSync(path.join(root, 'contrast-report.json'), `${JSON.stringify(report, null, 2)}\n`)
console.log(JSON.stringify(report, null, 2))
