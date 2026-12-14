#!/usr/bin/env node
/*
 * Reproducible #143 Tabs hover/focus/marker pixel probe.
 *
 * Runs the same detector used by tests/browser/docs-p3-navigation.spec.ts in
 * both themes at DPR 1 and 2, including an injected old occlusion style that
 * preserves background-image while hiding the text. Writes screenshots and a
 * JSON log; exits non-zero if any case disagrees.
 *
 * Usage:
 *   node docs/release/xui-2.0-p3/tabs-hover-probe.mjs \
 *     --base http://127.0.0.1:43214 \
 *     --out docs/release/xui-2.0-p3/tabs-hover
 */
import { chromium } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { runTabsPixelCase, validateTabsPixelCase } from '../../../tests/browser/p3-tabs-pixels.mjs'

const args = Object.fromEntries(
  process.argv.slice(2).reduce((entries, value, index, all) => {
    if (value.startsWith('--')) entries.push([value.slice(2), all[index + 1]])
    return entries
  }, []),
)
const base = args.base ?? 'http://127.0.0.1:43214'
const out = args.out ?? 'docs/release/xui-2.0-p3/tabs-hover'
mkdirSync(out, { recursive: true })

const browser = await chromium.launch()
const cases = []
let failed = false
for (const theme of ['trading-dark', 'trading-light']) {
  for (const scale of [1, 2]) {
    const result = await runTabsPixelCase(browser, base, theme, scale)
    const steps = {
      cleanHover: result.cleanHover,
      active: result.active,
      focusHover: result.focusHover,
      injected: result.injected,
      restored: result.restored,
    }
    for (const [name, measurement] of Object.entries(steps)) {
      const file = `${name}__${theme}__dpr${scale}.png`
      writeFileSync(path.join(out, file), measurement.screenshot)
      delete measurement.screenshot
      measurement.file = file
    }
    try {
      validateTabsPixelCase(result)
    } catch (error) {
      failed = true
      result.error = error instanceof Error ? error.message : String(error)
    }
    cases.push(result)
    console.log(
      `${theme} dpr${scale}: cleanHover=${result.cleanHover.checks.textVisible}/${result.cleanHover.checks.hairlineMatch}` +
        ` active=${result.active.checks.textVisible}/${result.active.checks.markerMatch}` +
        ` focusHoverText=${result.focusHover.checks.textVisible}` +
        ` focusHoverRing=${result.focusHover.checks.focusRingVisible}` +
        ` injectedBackgroundImage=${result.injected.backgroundImage}` +
        ` injectedTextVisible=${result.injected.checks.textVisible}` +
        ` injectedForeground=${result.injected.textForegroundPixels}/${result.injected.textAreaPixels}` +
        ` restored=${result.restored.checks.textVisible}/${result.restored.checks.hairlineMatch}` +
        (result.error === undefined ? ' PASS' : ` FAIL: ${result.error}`),
    )
  }
}
await browser.close()
const log = {
  issue: 143,
  base,
  detector: 'tests/browser/p3-tabs-pixels.mjs',
  notes: {
    foreground:
      'Counts pixels inside the text glyph bounding box whose max-channel distance from the dominant background is >= 60; excludes borders, padding, hairline, marker, and hover fill.',
    injection:
      'Injected CSS adds .x-tabs-trigger:hover::before over the label while leaving the trigger background-image unchanged; the same detector must report textVisible=false, then true after removal.',
    focus:
      'Keyboard focus also activates the tab in automatic mode, so the focused trigger bottom band is the 2px marker and focus ring; the 1px hairline is checked in cleanHover and restored hover instead.',
  },
  failed,
  cases,
}
writeFileSync(path.join(out, 'log.json'), `${JSON.stringify(log, null, 2)}\n`)
if (failed) process.exitCode = 1
