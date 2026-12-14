#!/usr/bin/env node
/*
 * Native browser-zoom capture for the P2 overlay evidence (#112).
 *
 * Requires a Chromium channel that can load extensions and the host browser
 * dependencies (`pnpm exec playwright install-deps chromium`). The script
 * creates a temporary Manifest V3 extension, sets `chrome.tabs.setZoom(2)`,
 * and verifies `getZoom() === 2` plus DPR 2 / 720x450 CSS / 1440x900 pixels.
 *
 * Usage:
 *   pnpm docs:build
 *   pnpm --filter @xunserver/xui-docs exec vite preview \
 *     --host 127.0.0.1 --port 43210 --strictPort
 *   node docs/release/xui-2.0-p2/native-capture.mjs \
 *     --base http://127.0.0.1:43210 \
 *     --out docs/release/xui-2.0-p2/native-zoom-0ce6c4e \
 *     --prefix 0ce6c4e --sha 0ce6c4ea501959ab9895c97d55443c1ecfcdec91
 */
import { chromium } from '@playwright/test'
import { createHash } from 'node:crypto'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const args = Object.fromEntries(
  process.argv.slice(2).reduce((entries, value, index, all) => {
    if (value.startsWith('--')) entries.push([value.slice(2), all[index + 1]])
    return entries
  }, []),
)
const base = args.base ?? 'http://127.0.0.1:43210'
const out = args.out
const prefix = args.prefix
const sha = args.sha ?? 'unknown'
if (!out || !prefix) {
  console.error('--out and --prefix are required')
  process.exit(1)
}

const work = mkdtempSync(join(tmpdir(), 'xui-native-zoom-'))
const extension = join(work, 'extension')
const profile = join(work, 'profile')
mkdirSync(extension, { recursive: true })
writeFileSync(
  join(extension, 'manifest.json'),
  JSON.stringify({
    manifest_version: 3,
    name: 'P2 browser zoom',
    version: '1',
    permissions: ['tabs'],
    background: { service_worker: 'zoom.js' },
  }),
)
writeFileSync(join(extension, 'zoom.js'), 'chrome.runtime.onInstalled.addListener(() => {});\n')
mkdirSync(out, { recursive: true })

const images = []
const browser = await chromium.launch()
const browserVersion = `Playwright Chromium ${browser.version()}`
await browser.close()

function pngSize(path) {
  const buffer = readFileSync(path)
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) }
}

const context = await chromium.launchPersistentContext(profile, {
  channel: 'chromium',
  headless: true,
  viewport: null,
  reducedMotion: 'reduce',
  args: [
    '--window-size=1440,1039',
    `--disable-extensions-except=${extension}`,
    `--load-extension=${extension}`,
  ],
})

async function shot(page, state, meta) {
  const cdp = await page.context().newCDPSession(page)
  const response = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    fromSurface: true,
    captureBeyondViewport: false,
  })
  await cdp.detach()
  const buffer = Buffer.from(response.data, 'base64')
  const file = `${prefix}__${meta.lang}__${meta.theme}__default__720x450__${state}.png`
  const path = join(out, file)
  writeFileSync(path, buffer)
  const pixels = pngSize(path)
  const entry = {
    file,
    lang: meta.lang,
    theme: meta.theme,
    density: 'default',
    viewport: '720x450',
    dpr: 2,
    zoom: 2,
    state,
    pixels: [pixels.width, pixels.height],
    bytes: statSync(path).size,
    sha256: createHash('sha256').update(buffer).digest('hex'),
    focus: await page.evaluate(() => {
      const element = document.activeElement
      if (!(element instanceof HTMLElement)) return [null, null, null]
      return [element.tagName, element.getAttribute('data-testid'), element.className]
    }),
    engine: 'Chromium',
    ...meta.extra,
  }
  images.push(entry)
  return entry
}

async function geometryOf(page, selector) {
  return page.evaluate((selector) => {
    const panel = document.querySelector(selector)
    const rect = panel.getBoundingClientRect()
    const items = [...panel.querySelectorAll('[role^="menuitem"]:not([data-disabled])')]
    const first = items[0].getBoundingClientRect()
    const last = items.at(-1).getBoundingClientRect()
    return {
      rect: {
        top: rect.top,
        bottom: rect.bottom,
        left: rect.left,
        right: rect.right,
        height: rect.height,
      },
      clientHeight: panel.clientHeight,
      scrollHeight: panel.scrollHeight,
      scrollTop: panel.scrollTop,
      availableHeight: getComputedStyle(panel).getPropertyValue('--x-menu-available-height'),
      itemCount: items.length,
      first: { top: first.top, bottom: first.bottom },
      last: { top: last.top, bottom: last.bottom },
      innerWidth,
      innerHeight,
      devicePixelRatio,
    }
  }, selector)
}

async function geometry(page, panelId) {
  return geometryOf(page, `[data-testid="${panelId}"]`)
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
      return { text: element.textContent.trim().slice(0, 20), total, visible }
    }
    const items = [...panel.querySelectorAll('[role^="menuitem"]:not([data-disabled])')]
    return { first: inspect(items[0]), last: inspect(items.at(-1)) }
  }, selector)
}

function assertInside(menu, label) {
  const { rect, innerWidth, innerHeight } = menu
  if (
    rect.top < -0.5 ||
    rect.left < -0.5 ||
    rect.right > innerWidth + 0.5 ||
    rect.bottom > innerHeight + 0.5
  ) {
    throw new Error(`${label} clipped: ${JSON.stringify({ rect, innerWidth, innerHeight })}`)
  }
}

function assertGeometry(menu, label) {
  assertInside(menu, label)
  if (menu.scrollHeight <= menu.clientHeight) {
    throw new Error(`${label} does not scroll internally`)
  }
}

const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent('serviceworker'))
const page = context.pages()[0]
const setZoom = async (level) =>
  worker.evaluate(async (level) => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    await chrome.tabs.setZoom(tab.id, level)
    return chrome.tabs.getZoom(tab.id)
  }, level)

async function go(lang, theme) {
  await page.goto(base + (lang === 'zh' ? '/design-system/#overlays' : '/en/design-system/#overlays'))
  await page.evaluate(
    ({ theme }) => {
      localStorage.setItem('x-docs-theme', theme)
      localStorage.setItem('x-docs-density', 'default')
    },
    { theme },
  )
  await page.reload()
  await page.waitForLoadState('load')
  await page.evaluate(() => document.fonts.ready)
  const actual = await page.evaluate(() => [
    document.documentElement.dataset.xLang,
    document.documentElement.dataset.xTheme,
    document.documentElement.dataset.xDensity,
  ])
  if (actual.join(',') !== `${lang},${theme},default`) {
    throw new Error(`prefs ${lang}/${theme}: ${actual.join(',')}`)
  }
}

try {
  for (const lang of ['zh', 'en']) {
    for (const theme of ['trading-dark', 'trading-light']) {
      await go(lang, theme)
      await setZoom(1)
      await page.waitForFunction(() => devicePixelRatio === 1)
      if ((await setZoom(2)) !== 2) throw new Error('chrome.tabs.setZoom(2) failed')
      await page.waitForFunction(() => devicePixelRatio === 2)
      const metrics = await page.evaluate(() => [
        innerWidth,
        innerHeight,
        devicePixelRatio,
        document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ])
      if (metrics.join(',') !== '720,450,2,0') {
        throw new Error(`native metrics ${lang}/${theme}: ${metrics.join(',')}`)
      }

      await page.getByTestId('p2-overlays-showcase').scrollIntoViewIfNeeded()
      await page.getByTestId('p2-dialog-trigger').click()
      const dialog = page.getByTestId('p2-dialog')
      await dialog.waitFor()
      await dialog.getByRole('checkbox').click()
      await shot(page, 'native-200-long-dialog', { lang, theme })
      await page.keyboard.press('Escape')
      await page.getByTestId('p2-dialog-trigger').waitFor({ state: 'visible' })

      await page.getByTestId('p2-menu-anatomy-trigger').click()
      const anatomy = page.getByTestId('p2-menu-anatomy')
      await anatomy.waitFor()
      await page.waitForTimeout(175)
      const anatomyGeometry = await geometry(page, 'p2-menu-anatomy')
      assertGeometry(anatomyGeometry, `${lang}/${theme} menu`)
      await shot(page, 'native-200-menu', { lang, theme, extra: { menu: anatomyGeometry } })
      await page.keyboard.press('Escape')
      await anatomy.waitFor({ state: 'hidden' })

      const anchorLong = async (id) =>
        page.evaluate((id) => {
          const trigger = document.querySelector(`[data-testid="${id}"]`)
          window.scrollBy(0, trigger.getBoundingClientRect().top - 211)
        }, id)
      await anchorLong('p2-menu-long-trigger')
      await page.getByTestId('p2-menu-long-trigger').click()
      const longMenu = page.getByTestId('p2-menu-long')
      await longMenu.waitFor()
      await page.waitForTimeout(175)
      const longGeometry = await geometry(page, 'p2-menu-long')
      assertGeometry(longGeometry, `${lang}/${theme} long menu`)
      await shot(page, 'native-200-menu-long', { lang, theme, extra: { menu: longGeometry } })
      await longMenu.evaluate((element) => element.scrollTo({ top: element.scrollHeight }))
      await page.waitForTimeout(120)
      const longEndGeometry = await geometry(page, 'p2-menu-long')
      if (longEndGeometry.last.bottom > longGeometry.rect.bottom + 0.5) {
        throw new Error(`${lang}/${theme} long menu last item stays unreachable`)
      }
      await shot(page, 'native-200-menu-long-last', {
        lang,
        theme,
        extra: { menu: longEndGeometry },
      })
      await page.keyboard.press('Escape')
      await longMenu.waitFor({ state: 'hidden' })

      await anchorLong('p2-menu-long-top-trigger')
      await page.getByTestId('p2-menu-long-top-trigger').click()
      const longTop = page.getByTestId('p2-menu-long-top')
      await longTop.waitFor()
      await page.waitForTimeout(175)
      const longTopGeometry = await geometry(page, 'p2-menu-long-top')
      assertGeometry(longTopGeometry, `${lang}/${theme} long menu above`)
      await shot(page, 'native-200-menu-long-above', {
        lang,
        theme,
        extra: { menu: longTopGeometry },
      })
      const longSubTrigger = page.getByTestId('p2-menu-long-top-sub-trigger')
      await longSubTrigger.focus()
      await page.keyboard.press('ArrowRight')
      const longSubmenu = page.locator('.x-menu-sub-content')
      await longSubmenu.waitFor()
      await page.waitForTimeout(150)
      const submenuGeometry = await geometryOf(page, '.x-menu-sub-content')
      assertInside(submenuGeometry, `${lang}/${theme} right-edge submenu`)
      const submenuText = await textVisibility(page, '.x-menu-sub-content')
      await shot(page, 'native-200-menu-long-sub', {
        lang,
        theme,
        extra: { submenu: submenuGeometry, textVisible: submenuText },
      })
      await page.keyboard.press('End')
      await page.waitForTimeout(120)
      const submenuEndGeometry = await geometryOf(page, '.x-menu-sub-content')
      assertInside(submenuEndGeometry, `${lang}/${theme} right-edge submenu end`)
      const submenuEndText = await textVisibility(page, '.x-menu-sub-content')
      const submenuEndEntry = await shot(page, 'native-200-menu-long-sub-last', {
        lang,
        theme,
        extra: { submenu: submenuEndGeometry, textVisible: submenuEndText },
      })
      await page.keyboard.press('Escape')
      await longSubmenu.waitFor({ state: 'hidden' })
      submenuEndEntry.parentFocus = await page.evaluate(() =>
        document.activeElement?.getAttribute('data-testid'),
      )
      await page.keyboard.press('Escape')
      await longTop.waitFor({ state: 'hidden' })
      submenuEndEntry.triggerFocus = await page.evaluate(() =>
        document.activeElement?.getAttribute('data-testid'),
      )

      await page.getByTestId('p2-toast-three').click()
      await page.locator('.x-toast').nth(1).waitFor()
      await shot(page, 'native-200-toast', { lang, theme })
      await page.locator('.x-toast-close').first().click()
      console.log('captured', lang, theme)
    }
  }

  writeFileSync(
    join(out, 'manifest.json'),
    JSON.stringify(
      {
        issue: 112,
        sourceSha: sha,
        method:
          'Real Chromium browser zoom through chrome.tabs.setZoom(2); getZoom() returned 2 and devicePixelRatio stayed 2.',
        interaction:
          'Long Dialog with the long-content checkbox, Dropdown Menu anatomy, 30-item long menus below and above with a Chinese long label, shortcut, and right-edge submenu scrolled to its last row, and the Toast FIFO queue.',
        provenance: `Captured from ${sha} with the bundled docs build at ${base}.`,
        distinctFrom:
          'after-* p2-zoom-200 scenes are 720x450 CSS at DPR 2 with a fixed device-metrics viewport; this directory is native browser page zoom.',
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
  console.log('captured', images.length, 'native images into', out)
} finally {
  await context.close()
  rmSync(work, { recursive: true, force: true })
}
