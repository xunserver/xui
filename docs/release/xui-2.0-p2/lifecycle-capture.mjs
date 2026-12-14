#!/usr/bin/env node
/*
 * Packed-consumer lifecycle evidence for #112.
 *
 * Usage:
 *   pnpm verify:release
 *   pnpm --dir artifacts/release/consumer exec vite preview \
 *     --host 127.0.0.1 --port 4191 --strictPort
 *   node docs/release/xui-2.0-p2/lifecycle-capture.mjs \
 *     --base http://127.0.0.1:4191 \
 *     --out docs/release/xui-2.0-p2/lifecycle-<sha7> \
 *     --prefix <sha7> --sha <full sha>
 */
import { chromium } from '@playwright/test'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const args = Object.fromEntries(
  process.argv.slice(2).reduce((entries, value, index, all) => {
    if (value.startsWith('--')) entries.push([value.slice(2), all[index + 1]])
    return entries
  }, []),
)
const base = args.base ?? 'http://127.0.0.1:4191'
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

function pngSize(path) {
  const buffer = readFileSync(path)
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) }
}

async function shot(page, file, meta) {
  const path = join(out, file)
  await page.screenshot({ path, animations: 'disabled', caret: 'hide' })
  const pixels = pngSize(path)
  const bytes = statSync(path).size
  const entry = {
    file,
    ...meta,
    pixels: [pixels.width, pixels.height],
    bytes,
    sha256: createHash('sha256').update(readFileSync(path)).digest('hex'),
  }
  images.push(entry)
  return entry
}

async function textVisibility(page, selector) {
  return page.evaluate((selector) => {
    const panel = document.querySelector(selector)
    const bounds = panel.getBoundingClientRect()
    const style = getComputedStyle(panel)
    const left = bounds.left + Number.parseFloat(style.borderLeftWidth)
    const right = bounds.right - Number.parseFloat(style.borderRightWidth)
    const top = bounds.top + Number.parseFloat(style.borderTopWidth)
    const bottom = bounds.bottom - Number.parseFloat(style.borderBottomWidth)
    const inspect = (element) => {
      let total = 0
      let visible = 0
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      let node = walker.nextNode()
      while (node !== null) {
        const text = node.data
        for (let index = 0; index < text.length; index += 1) {
          if (text[index].trim() === '') continue
          total += 1
          const range = document.createRange()
          range.setStart(node, index)
          range.setEnd(node, index + 1)
          const rect = [...range.getClientRects()].find(
            (candidate) => candidate.width > 0 && candidate.height > 0,
          )
          if (rect === undefined) continue
          const inside =
            rect.left >= left - 0.5 &&
            rect.right <= right + 0.5 &&
            rect.top >= top - 0.5 &&
            rect.bottom <= bottom + 0.5
          if (!inside) continue
          const hit = document.elementFromPoint(
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
          )
          if (hit !== null && element.contains(hit)) visible += 1
        }
        node = walker.nextNode()
      }
      return { text: element.textContent.trim().slice(0, 40), total, visible }
    }
    const items = [...panel.querySelectorAll('[role^="menuitem"]:not([data-disabled])')]
    return { first: inspect(items[0]), last: inspect(items.at(-1)) }
  }, selector)
}

async function metrics(page, kind) {
  return page.getByTestId(`lifecycle-${kind}-sub`).evaluate((element) => {
    const rect = element.getBoundingClientRect()
    return {
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
      right: rect.right,
      bottom: rect.bottom,
      maxWidth: element.style.maxWidth,
      minWidth: element.style.minWidth,
      transform: element.style.transform,
      scrollTop: element.scrollTop,
      clientHeight: element.clientHeight,
      scrollHeight: element.scrollHeight,
      active: document.activeElement?.textContent?.trim().slice(0, 40),
    }
  })
}

async function open(page, kind) {
  const trigger = page.getByTestId(`lifecycle-${kind}-trigger`)
  if (kind === 'context') await trigger.click({ button: 'right' })
  else {
    await trigger.focus()
    await page.keyboard.press('Enter')
  }
  await page.getByTestId(`lifecycle-${kind}`).waitFor()
  await page.getByTestId(`lifecycle-${kind}-sub-trigger`).focus()
  await page.keyboard.press('ArrowRight')
  await page.getByTestId(`lifecycle-${kind}-sub`).waitFor()
  await page.waitForTimeout(250)
}

const setWidth = (page, kind, value) =>
  page.evaluate(
    ({ kind, value }) => {
      const host = window
      const setter = host[kind === 'dropdown' ? 'setDropdownWidth' : 'setContextWidth']
      if (typeof setter === 'function') setter(value)
    },
    { kind, value },
  )
const setTransform = (page, kind, value) =>
  page.evaluate(
    ({ kind, value }) => {
      const host = window
      const setter = host[kind === 'dropdown' ? 'setDropdownTransform' : 'setContextTransform']
      if (typeof setter === 'function') setter(value)
    },
    { kind, value },
  )

try {
  // 1. Consumer writes the same width the fallback uses.
  for (const kind of ['dropdown', 'context']) {
    const page = await browser.newPage({
      viewport: { width: 320, height: 400 },
      reducedMotion: 'reduce',
    })
    await page.goto(`${base}/menu-lifecycle.html?theme=trading-dark`)
    await open(page, kind)
    await setWidth(page, kind, 160)
    await setTransform(page, kind, 'translateY(2px)')
    await page.setViewportSize({ width: 900, height: 450 })
    await page.waitForTimeout(300)
    await shot(page, `${prefix}__packed-lifecycle__${kind}__same-value-wide__320x400-to-900x450.png`, {
      scene: 'same-value-wide',
      kind,
      theme: 'trading-dark',
      viewport: '900x450',
      expected: 'maxWidth 160px, minWidth "", transform translateY(2px)',
      metrics: await metrics(page, kind),
    })
    await page.close()
  }

  // 2. A valid 80px/120px width between wide side paddings.
  for (const kind of ['dropdown', 'context']) {
    for (const pad of [120, 100]) {
      const page = await browser.newPage({
        viewport: { width: 320, height: 400 },
        reducedMotion: 'reduce',
      })
      await page.goto(`${base}/menu-lifecycle.html?theme=trading-dark&pad=${pad}`)
      await open(page, kind)
      await page.waitForTimeout(400)
      await shot(
        page,
        `${prefix}__packed-lifecycle__${kind}__valid-${Math.min(160, 320 - 2 * pad)}px__320x400.png`,
        {
          scene: 'valid-side-width',
          kind,
          theme: 'trading-dark',
          viewport: '320x400',
          padding: pad,
          expected: `x ${pad}, width ${Math.min(160, 320 - 2 * pad)}`,
          metrics: await metrics(page, kind),
        },
      )
      await page.close()
    }
  }

  // 3. Shrink and recover the fallback width while the menu stays open.
  for (const kind of ['dropdown', 'context']) {
    const page = await browser.newPage({
      viewport: { width: 360, height: 400 },
      reducedMotion: 'reduce',
    })
    await page.goto(`${base}/menu-lifecycle.html?theme=trading-dark&pad=120&kind=${kind}`)
    await open(page, kind)
    await page.waitForTimeout(300)
    await shot(page, `${prefix}__packed-lifecycle__${kind}__resize-opened-120px__360x400.png`, {
      scene: 'resize-while-open',
      kind,
      theme: 'trading-dark',
      viewport: '360x400',
      expected: 'x 120-240, width 120',
      metrics: await metrics(page, kind),
    })
    await page.setViewportSize({ width: 320, height: 400 })
    await page.waitForTimeout(300)
    await shot(page, `${prefix}__packed-lifecycle__${kind}__resize-narrow-80px__320x400.png`, {
      scene: 'resize-while-open',
      kind,
      theme: 'trading-dark',
      viewport: '320x400',
      expected: 'x 120-200, width 80',
      metrics: await metrics(page, kind),
    })
    await page.setViewportSize({ width: 360, height: 400 })
    await page.waitForTimeout(300)
    await shot(page, `${prefix}__packed-lifecycle__${kind}__resize-recovered-120px__360x400.png`, {
      scene: 'resize-while-open',
      kind,
      theme: 'trading-dark',
      viewport: '360x400',
      expected: 'x 120-240, width 120',
      metrics: await metrics(page, kind),
    })
    await page.close()
  }

  // 4. Context Home after the resize/clear cycle.
  for (const width of [320, 390]) {
    for (const theme of ['trading-dark', 'trading-light']) {
      const page = await browser.newPage({
        viewport: { width, height: 400 },
        reducedMotion: 'reduce',
      })
      await page.goto(`${base}/menu-lifecycle.html?theme=${theme}`)
      await open(page, 'context')
      await setWidth(page, 'context', 225)
      await setTransform(page, 'context', 'translateY(2px)')
      await page.setViewportSize({ width: 900, height: 450 })
      await page.waitForTimeout(250)
      await page.setViewportSize({ width, height: 400 })
      await page.waitForTimeout(250)
      await page.keyboard.press('End')
      const endScroll = (await metrics(page, 'context')).scrollTop
      await setWidth(page, 'context', undefined)
      await setTransform(page, 'context', '')
      await page.setViewportSize({ width: 900, height: 450 })
      await page.waitForTimeout(300)
      await page.keyboard.press('Home')
      await page.waitForTimeout(300)
      const entry = await shot(
        page,
        `${prefix}__packed-lifecycle__context__home-${width}__${theme}.png`,
        {
          scene: 'context-home',
          kind: 'context',
          theme,
          viewport: '900x450',
          endScroll,
          expected: 'first item focused, visible, and hit-testable after Home',
          metrics: await metrics(page, 'context'),
        },
      )
      entry.textVisible = await textVisibility(page, '[data-testid="lifecycle-context-sub"]')
      await page.close()
    }
  }

  writeFileSync(
    join(out, 'manifest.json'),
    JSON.stringify(
      {
        issue: 112,
        sourceSha: sha,
        method:
          'Packed release consumer without Tailwind or a global box-sizing reset; real Chromium DOM state, glyph Range bounds, and hit testing.',
        browser: browserVersion,
        images,
      },
      null,
      2,
    ) + '\n',
  )
  writeFileSync(
    join(out, 'SHA256SUMS'),
    images.map((entry) => `${entry.sha256}  ${entry.file}`).join('\n') + '\n',
  )
  console.log('captured', images.length, 'lifecycle images into', out)
} finally {
  await browser.close()
}
