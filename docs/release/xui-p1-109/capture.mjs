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

async function captureTarget(page, meta, target = null) {
  const file = `${prefix}__${meta.name}.png`
  const path = `${out}/${file}`
  if (target === null) {
    await page.screenshot({ path, animations: 'disabled', caret: 'hide' })
  } else {
    await target.screenshot({ path, animations: 'disabled', caret: 'hide' })
  }
  const buffer = readFileSync(path)
  images.push({
    order: images.length + 1,
    file,
    scene: meta.scene,
    route: meta.route,
    theme: meta.theme,
    density: meta.density,
    viewport: meta.viewport,
    state: meta.state,
    lang: meta.lang,
    checks: meta.checks,
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
    bytes: statSync(path).size,
    sha256: createHash('sha256').update(buffer).digest('hex'),
  })
}

// A selection can re-scroll the toolbar after the focus-visible ring appears.
// Capture the closed state from both pointer-opened and keyboard-opened paths.
for (const lang of ['zh', 'en']) {
  for (const width of [320, 390]) {
    for (const theme of ['trading-dark', 'trading-light']) {
      for (const mode of ['click', 'keyboard']) {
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
        const scroll = page.getByTestId('p1-toolbar-scroll')
        await toolbar.scrollIntoViewIfNeeded()
        const input = toolbar.getByRole('combobox', {
          name: lang === 'en' ? 'Symbol' : '标的',
        })
        await input.focus()
        if (mode === 'click') await input.click()
        else await page.keyboard.press('ArrowDown')
        await page.getByRole('listbox').waitFor()
        for (let step = 0; step < 4; step += 1) await page.keyboard.press('ArrowDown')
        await page.keyboard.press('Enter')
        await page.getByRole('listbox').waitFor({ state: 'detached' }).catch(() => {})
        await page.waitForTimeout(250)
        const state = await page.evaluate(() => {
          const input = document.querySelector(
            '[data-testid="p1-compact-toolbar"] [role="combobox"]',
          )
          const scroll = document.querySelector('[data-testid="p1-toolbar-scroll"]')
          const inputBox = input.getBoundingClientRect()
          const scrollBox = scroll.getBoundingClientRect()
          return {
            focused: document.activeElement === input,
            focusVisible: input.matches(':focus-visible'),
            input: [inputBox.left, inputBox.right],
            ring: [inputBox.left - 4, inputBox.right + 4],
            scroll: [scrollBox.left, scrollBox.right],
            scrollLeft: scroll.scrollLeft,
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            value: input.value,
          }
        })
        if (
          !state.focused ||
          !state.focusVisible ||
          state.ring[0] < state.scroll[0] - 0.5 ||
          state.ring[1] > state.scroll[1] + 0.5
        ) {
          throw new Error(`${lang}/${theme}/${width}/${mode}: closed focus ring clipped`)
        }
        await captureTarget(
          page,
          {
            name: `combobox-closed-focus__${lang}__${theme}__default__${width}x844__${mode}`,
            scene: 'combobox-closed-focus',
            route,
            theme,
            density: 'default',
            viewport: `${width}x844`,
            state: mode,
            lang,
            checks: [
              `page overflow: ${state.overflow}`,
              `value: ${state.value}`,
              `input: ${state.input.map((value) => Math.round(value)).join('..')}`,
              `ring: ${state.ring.map((value) => Math.round(value)).join('..')}`,
              `scrollport: ${state.scroll.map((value) => Math.round(value)).join('..')}`,
              `focused: ${state.focused}`,
              `focus-visible: ${state.focusVisible}`,
            ],
          },
          scroll,
        )
        await context.close()
      }
    }
  }
}

// Manual horizontal scroll while the input stays focused, then keyboard return.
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
      const scroll = page.getByTestId('p1-toolbar-scroll')
      await toolbar.scrollIntoViewIfNeeded()
      const input = toolbar.getByRole('combobox', {
        name: lang === 'en' ? 'Symbol' : '标的',
      })
      await input.click()
      await page.getByRole('listbox').waitFor()
      for (let step = 0; step < 4; step += 1) await page.keyboard.press('ArrowDown')
      await page.keyboard.press('Enter')
      await page.getByRole('listbox').waitFor({ state: 'detached' }).catch(() => {})
      await page.waitForTimeout(250)
      const before = await scroll.evaluate((element) => element.scrollLeft)
      const scrollBox = await scroll.boundingBox()
      await page.mouse.move(scrollBox.x + scrollBox.width / 2, scrollBox.y + scrollBox.height / 2)
      await page.mouse.wheel(400, 0)
      await page.waitForTimeout(400)
      const apply = toolbar.getByRole('button', {
        name: lang === 'en' ? 'Apply' : '应用',
      })
      const applyBox = await apply.boundingBox()
      const manual = await page.evaluate(() => {
        const scroll = document.querySelector('[data-testid="p1-toolbar-scroll"]')
        return {
          scrollLeft: scroll.scrollLeft,
          max: scroll.scrollWidth - scroll.clientWidth,
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        }
      })
      await page.waitForTimeout(400)
      const stable = await scroll.evaluate((element) => element.scrollLeft)
      if (manual.scrollLeft <= before || stable !== manual.scrollLeft) {
        throw new Error(`${lang}/${theme}/${width}: manual scroll was corrected`)
      }
      await captureTarget(
        page,
        {
          name: `combobox-manual-scroll__${lang}__${theme}__default__${width}x844__focused`,
          scene: 'combobox-manual-scroll',
          route,
          theme,
          density: 'default',
          viewport: `${width}x844`,
          state: 'focused',
          lang,
          checks: [
            `scrollLeft ${before} -> ${manual.scrollLeft} (max ${manual.max})`,
            `stable after gesture: ${stable}`,
            `input focused: ${await input.evaluate((element) => element === document.activeElement)}`,
            `Apply: ${Math.round(applyBox.x)}..${Math.round(applyBox.x + applyBox.width)} inside scrollport`,
            `page overflow: ${manual.overflow}`,
          ],
        },
        scroll,
      )

      await page.keyboard.press('Tab')
      await page.waitForTimeout(200)
      const venue = toolbar.getByRole('combobox', {
        name: lang === 'en' ? 'Venue' : '交易场所',
      })
      await venue.waitFor()
      const venueState = await venue.evaluate((element) => {
        const box = element.getBoundingClientRect()
        const scroll = element.closest('.ds-demo-toolbar-scroll').getBoundingClientRect()
        return {
          focused: document.activeElement === element,
          focusVisible: element.matches(':focus-visible'),
          ring: [box.left - 4, box.right + 4],
          scroll: [scroll.left, scroll.right],
        }
      })
      await page.keyboard.press('Shift+Tab')
      await page.waitForTimeout(200)
      const inputState = await input.evaluate((element) => {
        const box = element.getBoundingClientRect()
        const scroll = element.closest('.ds-demo-toolbar-scroll').getBoundingClientRect()
        return {
          focused: document.activeElement === element,
          focusVisible: element.matches(':focus-visible'),
          ring: [box.left - 4, box.right + 4],
          scroll: [scroll.left, scroll.right],
        }
      })
      if (
        !venueState.focused ||
        !venueState.focusVisible ||
        !inputState.focused ||
        !inputState.focusVisible ||
        inputState.ring[0] < inputState.scroll[0] - 0.5 ||
        inputState.ring[1] > inputState.scroll[1] + 0.5
      ) {
        throw new Error(`${lang}/${theme}/${width}: keyboard return ring clipped`)
      }
      await captureTarget(
        page,
        {
          name: `combobox-manual-scroll-keyboard__${lang}__${theme}__default__${width}x844__return`,
          scene: 'combobox-manual-scroll-keyboard',
          route,
          theme,
          density: 'default',
          viewport: `${width}x844`,
          state: 'return',
          lang,
          checks: [
            `Tab focus: ${venueState.focused}, ring ${venueState.ring.map((value) => Math.round(value)).join('..')} inside ${venueState.scroll.map((value) => Math.round(value)).join('..')}`,
            `Shift+Tab focus: ${inputState.focused}, ring ${inputState.ring.map((value) => Math.round(value)).join('..')} inside ${inputState.scroll.map((value) => Math.round(value)).join('..')}`,
          ],
        },
        scroll,
      )
      await context.close()
    }
  }
}

// Real 24-option list: vertical scroll amount and closed ring.
for (const width of [320, 390]) {
  const context = await browser.newContext({
    viewport: { width, height: 844 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  })
  await context.addInitScript(() => {
    localStorage.setItem('x-docs-theme', 'trading-light')
    localStorage.setItem('x-docs-density', 'default')
  })
  const page = await context.newPage()
  const route = '/en/components/combobox/'
  await page.goto(base + route)
  await page.locator('h1').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
  const example = page.getByTestId('example-combobox-long-list')
  await example.scrollIntoViewIfNeeded()
  const input = example.getByRole('combobox')
  await input.focus()
  await page.keyboard.press('ArrowDown')
  await page.getByRole('listbox').waitFor()
  const content = page.locator('.x-combobox-content[data-open="true"]')
  const start = await content.evaluate((element) => ({
    scrollTop: element.scrollTop,
    scrollHeight: element.scrollHeight,
    clientHeight: element.clientHeight,
  }))
  for (let step = 0; step < 24; step += 1) await page.keyboard.press('ArrowDown')
  const longOption = page.getByRole('option', { name: /long instrument name/ })
  await longOption.waitFor()
  await longOption.scrollIntoViewIfNeeded()
  const end = await content.evaluate((element) => ({
    scrollTop: element.scrollTop,
    overflowX: element.scrollWidth - element.clientWidth,
  }))
  const closed = await page.evaluate(() => {
    const input = document.querySelector(
      '[data-testid="example-combobox-long-list"] [role="combobox"]',
    )
    const box = input.getBoundingClientRect()
    return {
      focused: document.activeElement === input,
      ring: [box.left - 4, box.right + 4],
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }
  })
  await captureTarget(page, {
    name: `combobox-long-list__en__trading-light__default__${width}x844__scrolled`,
    scene: 'combobox-long-list',
    route,
    theme: 'trading-light',
    density: 'default',
    viewport: `${width}x844`,
    state: 'scrolled',
    lang: 'en',
    checks: [
      `scrollTop ${start.scrollTop} -> ${end.scrollTop}`,
      `scrollHeight ${start.scrollHeight} / clientHeight ${start.clientHeight}`,
      `horizontal content scroll: ${end.overflowX}px`,
      `page overflow: ${closed.overflow}`,
      `focused: ${closed.focused}`,
      `ring: ${closed.ring.map((value) => Math.round(value)).join('..')}`,
    ],
  }, content)
  await page.keyboard.press('Enter')
  await context.close()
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
