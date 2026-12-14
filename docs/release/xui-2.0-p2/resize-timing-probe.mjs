#!/usr/bin/env node
/*
 * Per-frame resize timing probe for the #112 readable submenu.
 *
 * Works with the independent review page (`probe.html?kind=…&tight=1&pad=120`)
 * and records every requestAnimationFrame sample while the same menu node is
 * resized 360→320→360→320→360. Usage:
 *
 *   node docs/release/xui-2.0-p2/resize-timing-probe.mjs \
 *     --base http://127.0.0.1:45290 [--out /tmp/trajectory.json] [--sha <sha>]
 */
import { chromium } from '@playwright/test'
import { writeFileSync } from 'node:fs'

const args = Object.fromEntries(
  process.argv.slice(2).reduce((entries, value, index, all) => {
    if (value.startsWith('--')) entries.push([value.slice(2), all[index + 1]])
    return entries
  }, []),
)
const base = args.base ?? 'http://127.0.0.1:45290'
const browser = await chromium.launch()
const report = { sourceSha: args.sha ?? 'unknown', base, kinds: [] }

try {
  for (const kind of ['dropdown', 'context']) {
    const page = await browser.newPage({
      viewport: { width: 360, height: 400 },
      reducedMotion: 'reduce',
    })
    await page.goto(
      `${base}/probe.html?${new URLSearchParams({
        kind,
        ...(kind === 'context' ? { tight: '1' } : {}),
        pad: '120',
      })}`,
    )
    const trigger = page.getByText('Launch', { exact: true })
    if (kind === 'context') await trigger.click({ button: 'right' })
    else {
      await trigger.focus()
      await page.keyboard.press('Enter')
    }
    await page.getByRole('menuitem', { name: 'Nested', exact: true }).focus()
    await page.keyboard.press('ArrowRight')
    const sub = page.locator('.x-menu-sub-content')
    await sub.waitFor()
    await page.waitForTimeout(300)

    await page.evaluate(() => {
      window.__frames = []
      window.__sampling = true
      const tick = () => {
        if (!window.__sampling) return
        const element = document.querySelector('.x-menu-sub-content')
        if (element !== null) {
          const rect = element.getBoundingClientRect()
          window.__frames.push({
            t: performance.now(),
            w: innerWidth,
            left: rect.left,
            right: rect.right,
            width: rect.width,
            transform: element.style.transform,
          })
        }
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })

    for (const width of [320, 360, 320, 360]) {
      await page.setViewportSize({ width, height: 400 })
      await page.waitForTimeout(220)
    }
    await page.evaluate(() => {
      window.__sampling = false
    })
    const frames = await page.evaluate(() => window.__frames)
    const relevant = frames.filter((frame) => frame.w === 320 || frame.w === 360)
    const outside = relevant.filter(
      (frame) => frame.left < 120 - 0.5 || frame.right > frame.w - 120 + 0.5,
    )
    const clipped = relevant.filter((frame) => frame.left < 0 || frame.right > frame.w)
    report.kinds.push({
      kind,
      frameCount: relevant.length,
      outsideCount: outside.length,
      clippedCount: clipped.length,
      outsideSamples: outside.slice(0, 8),
      clippedSamples: clipped.slice(0, 8),
    })
    await page.close()
  }
} finally {
  await browser.close()
}

const text = `${JSON.stringify(report, null, 2)}\n`
if (args.out !== undefined) writeFileSync(args.out, text)
process.stdout.write(text)
