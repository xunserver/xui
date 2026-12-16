import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test, type Page } from '@playwright/test'

interface ManifestToken {
  name: string
  values: Record<string, string>
}

interface Manifest {
  core: { package: string; version: string }
  themes: string[]
  densities: string[]
  tokens: ManifestToken[]
}

const repoRoot = path.resolve(fileURLToPath(new URL('../..', import.meta.url)))
const packageJson = JSON.parse(
  readFileSync(path.join(repoRoot, 'packages/xui/package.json'), 'utf8'),
) as { exports: Record<string, unknown>; version: string }

const GUIDE_ANCHORS: Record<'installation' | 'theming', string[]> = {
  installation: ['install', 'styles', 'setup', 'first', 'optional', 'preview', 'next'],
  theming: ['themes', 'density', 'tokens', 'custom-theme', 'tailwind', 'next'],
}

async function setPreferences(
  page: Page,
  { theme = 'trading-dark', density = 'default', lang = 'zh' }: { theme?: string; density?: string; lang?: 'zh' | 'en' } = {},
) {
  await page.addInitScript(
    ({ theme: nextTheme, density: nextDensity, lang: nextLang }) => {
      window.localStorage.setItem('x-docs-theme', nextTheme)
      window.localStorage.setItem('x-docs-density', nextDensity)
      window.localStorage.setItem('x-docs-lang', nextLang)
    },
    { theme, density, lang },
  )
}

async function denyClipboard(page: Page) {
  await page.addInitScript(() => {
    const denied = {
      writeText: () => Promise.reject(new DOMException('Clipboard permission denied', 'NotAllowedError')),
      readText: () => Promise.resolve(''),
    }
    Object.defineProperty(navigator, 'clipboard', { configurable: true, get: () => denied })
  })
}

function parseColor(value: string): [number, number, number] {
  const srgb = /^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(value)
  if (srgb !== null) {
    return [Number(srgb[1]) * 255, Number(srgb[2]) * 255, Number(srgb[3]) * 255]
  }
  const match = /^rgba?\(([^)]+)\)$/.exec(value)
  if (match === null) return [0, 0, 0]
  const parts = (match[1] ?? '').split(',').map((part) => Number(part.trim()))
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0]
}

function hexToColor(hex: string): [number, number, number] {
  const value = hex.replace('#', '')
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ]
}

function luminance([red, green, blue]: [number, number, number]): number {
  const channel = (value: number) => {
    const normalized = value / 255
    return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue)
}

function contrastRatio(first: [number, number, number], second: [number, number, number]): number {
  const a = luminance(first)
  const b = luminance(second)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

function isColor(value: string | undefined): boolean {
  return value !== undefined && /^(#|rgb\(|rgba\(|hsl\(|hsla\(|color\()/.test(value)
}

async function expectWithinViewportWidth(page: Page, width: number, label: string) {
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
  expect(scrollWidth, label).toBeLessThanOrEqual(width + 1)
}

test.describe('R03 installation guide', () => {
  test('uses shared version facts, install command, and export-verified style order', async ({
    page,
    request,
  }) => {
    test.setTimeout(120_000)
    const manifest = (await (await request.get('/components.json')).json()) as Manifest
    await setPreferences(page)

    for (const lang of ['zh', 'en'] as const) {
      const prefix = lang === 'en' ? '/en' : ''
      await page.goto(`${prefix}/guides/installation/`)

      const installBlock = page.getByTestId('docs-code-install')
      await expect(installBlock).toBeVisible()
      const installCode = ((await installBlock.locator('pre code').textContent()) ?? '').trim()
      expect(installCode).toBe(`pnpm add ${manifest.core.package}`)
      expect(installCode).not.toContain('theme.css')

      const versions = page.getByTestId('install-versions')
      await expect(versions).toBeVisible()
      await expect(versions).toHaveAttribute('data-x-repo-version', manifest.core.version)
      const npmLatest = await versions.getAttribute('data-x-npm-latest')
      expect(npmLatest).toBeTruthy()
      expect(npmLatest).toMatch(/^\d+\.\d+\.\d+(?:-[a-z0-9.]+)?$/)
      await expect(versions.getByTestId('install-repository-version')).toHaveText(
        manifest.core.version,
      )
      await expect(versions.getByTestId('install-npm-latest')).toHaveText(npmLatest ?? '')
      const publishedStatus = versions.getByTestId('install-publish-status')
      if (npmLatest !== manifest.core.version) {
        await expect(publishedStatus).toHaveAttribute('data-x-published', 'false')
        await expect(publishedStatus).toHaveText(/not published|未发布/i)
      } else {
        await expect(publishedStatus).toHaveAttribute('data-x-published', 'true')
      }
      await expect(versions).toContainText(manifest.core.package)
      await expect(versions).toContainText('npm view')

      const steps = page.getByTestId('style-import-steps').locator('li')
      await expect(steps).toHaveCount(4)
      const expectedSteps = [
        { id: 'theme', required: 'true' },
        { id: 'core', required: 'true' },
        { id: 'data-grid', required: 'false' },
        { id: 'tailwind', required: 'false' },
      ]
      for (let index = 0; index < expectedSteps.length; index += 1) {
        const step = steps.nth(index)
        await expect(step).toHaveAttribute('data-x-style-step', expectedSteps[index]!.id)
        await expect(step).toHaveAttribute('data-x-step-required', expectedSteps[index]!.required)
        const specifiers = await step.locator('code').allTextContents()
        expect(specifiers.length, `${lang} ${expectedSteps[index]!.id} specifier`).toBeGreaterThan(0)
        for (const specifier of specifiers) {
          expect(specifier.startsWith('@xunserver/xui/')).toBe(true)
          const exportKey = `./${specifier.slice('@xunserver/xui/'.length)}`
          expect(
            Object.keys(packageJson.exports),
            `${specifier} is exported by the package`,
          ).toContain(exportKey)
        }
      }

      const orderCode = ((await page.getByTestId('docs-code-order').locator('pre code').textContent()) ??
        '').trim()
      const themeAt = orderCode.indexOf('@import "@xunserver/xui/theme/trading-dark.css"')
      const coreAt = orderCode.indexOf('@import "@xunserver/xui/styles.css"')
      const gridAt = orderCode.indexOf('@import "@xunserver/xui/data-grid/styles.css"')
      const tailwindAt = orderCode.indexOf('@import "@xunserver/xui/tailwind"')
      expect(themeAt, `${lang} theme import`).toBeGreaterThanOrEqual(0)
      expect(coreAt, `${lang} core import`).toBeGreaterThan(themeAt)
      expect(gridAt, `${lang} data-grid import`).toBeGreaterThan(coreAt)
      expect(tailwindAt, `${lang} tailwind import`).toBeGreaterThan(gridAt)
      expect(orderCode).toContain('trading-light.css')

      const setupCode = ((await page.getByTestId('docs-code-setup').locator('pre code').textContent()) ??
        '').trim()
      expect(setupCode).toContain('data-x-theme="trading-dark"')
      const densityMatch = /data-x-density="([a-z]+)"/.exec(setupCode)
      expect(densityMatch).not.toBeNull()
      expect(manifest.densities).toContain(densityMatch?.[1] ?? '')

      const firstCode = ((await page.getByTestId('docs-code-first').locator('pre code').textContent()) ??
        '').trim()
      expect(firstCode).toContain("import { Button } from '@xunserver/xui'")
      expect(firstCode).toContain('<Button variant="primary">')
      expect(firstCode).toContain(lang === 'zh' ? '保存更改' : 'Save changes')

      const optional = page.getByTestId('guide-optional')
      await expect(optional).toBeVisible()
      await expect(optional).toContainText(/Tailwind/i)
      await expect(optional).toContainText(/DataGrid/i)
      await expect(optional).toContainText(lang === 'zh' ? 'client boundary' : 'client boundary')
      await expect(page.getByTestId('framework-notes')).toBeVisible()

      const nextLinks = page.getByTestId('guide-next').locator('a')
      expect(await nextLinks.count()).toBeGreaterThanOrEqual(2)
      const hrefs = await nextLinks.evaluateAll((links) =>
        links.map((link) => link.getAttribute('href') ?? ''),
      )
      for (const href of hrefs) {
        expect(href.startsWith(prefix === '' ? '/' : '/en/')).toBe(true)
        const response = await request.get(href)
        expect(response.status(), href).toBe(200)
      }
    }
  })

  test('all installation code blocks scroll, focus, copy, and announce at 320/390 in both languages', async ({
    page,
    context,
  }) => {
    test.setTimeout(240_000)
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await setPreferences(page)
    for (const lang of ['zh', 'en'] as const) {
      const prefix = lang === 'en' ? '/en' : ''
      const copyLabel = lang === 'en' ? 'Copy code' : '复制代码'
      const copiedLabel = lang === 'en' ? 'Copied' : '已复制'
      for (const theme of ['trading-dark', 'trading-light'] as const) {
        for (const width of [320, 390]) {
          await page.setViewportSize({ width, height: 844 })
          await page.goto(`${prefix}/guides/installation/`)
          await page.evaluate((nextTheme) => {
            window.localStorage.setItem('x-docs-theme', nextTheme)
            document.documentElement.dataset.xTheme = nextTheme
          }, theme)
          await expectWithinViewportWidth(page, width, `${lang}/${theme}/${width} page width`)

          const blocks = page.locator('.docs-code-block')
          const blockCount = await blocks.count()
          expect(blockCount, `${lang} installation code blocks`).toBeGreaterThanOrEqual(5)
          for (let index = 0; index < blockCount; index += 1) {
            const block = blocks.nth(index)
            const id = (await block.getAttribute('data-testid')) ?? `block-${index}`
            const pre = block.locator('pre')
            const code = pre.locator('code')
            const copy = block.locator(`[data-testid$="-copy"]`).first()
            const raw = (await code.textContent()) ?? ''
            expect(raw.length, `${id} source`).toBeGreaterThan(0)

            await expect(pre, `${id} role`).toHaveAttribute('role', 'region')
            await expect(pre, `${id} tabindex`).toHaveAttribute('tabindex', '0')
            await expect(copy, `${id} copy label`).toHaveText(copyLabel)
            await copy.click()
            await expect(copy, `${id} copied label`).toHaveText(copiedLabel)
            const status = block.getByRole('status')
            await expect(status, `${id} status`).toContainText(copiedLabel)
            await expect
              .poll(() => page.evaluate(() => navigator.clipboard.readText()), `${id} clipboard`)
              .toBe(raw)

            await page.keyboard.press('Tab')
            await expect(pre, `${id} keyboard focus`).toBeFocused()
            await expect(pre, `${id} focus ring`).toHaveCSS('outline-style', 'solid')

            const scrollable = await pre.evaluate(
              (element) => element.scrollWidth > element.clientWidth + 1,
            )
            await page.keyboard.press('Home')
            expect(await pre.evaluate((element) => element.scrollLeft), `${id} Home`).toBe(0)
            if (scrollable) {
              await page.keyboard.press('ArrowRight')
              await expect
                .poll(() => pre.evaluate((element) => element.scrollLeft), `${id} ArrowRight`)
                .toBeGreaterThan(0)
              await page.keyboard.press('End')
              const remaining = await pre.evaluate(
                (element) => element.scrollWidth - element.clientWidth - element.scrollLeft,
              )
              expect(remaining, `${id} End reaches the line end`).toBeLessThanOrEqual(1)
              await page.keyboard.press('Home')
              expect(await pre.evaluate((element) => element.scrollLeft), `${id} Home reset`).toBe(0)
            }
          }

          const axe = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
            .analyze()
          expect(
            axe.violations
              .filter((violation) => violation.id === 'scrollable-region-focusable')
              .map((violation) => violation.id),
            `${lang}/${theme}/${width} scrollable-region-focusable`,
          ).toEqual([])
        }
      }
    }
  })

  test('copy denial on an installation block never reports success and selects the code', async ({
    page,
  }) => {
    await denyClipboard(page)
    await page.goto('/en/guides/installation/')
    const block = page.getByTestId('docs-code-order')
    const copy = block.getByTestId('docs-code-order-copy')
    await copy.click()
    await expect(copy).toHaveText('Copy code')
    const alert = block.getByRole('alert')
    await expect(alert).toBeVisible()
    await expect(alert).toContainText(/select|manual/i)
    const pre = block.locator('pre')
    await expect(pre).toBeFocused()
    const selection = await page.evaluate(() => window.getSelection()?.toString() ?? '')
    expect(selection).toContain('@import "@xunserver/xui/theme/trading-dark.css";')
  })
})

test.describe('R03 theming guide', () => {
  test('compares identical real forms in both themes and measures three densities', async ({
    page,
  }) => {
    await setPreferences(page)
    await page.setViewportSize({ width: 1440, height: 900 })

    for (const lang of ['zh', 'en'] as const) {
      const prefix = lang === 'en' ? '/en' : ''
      await page.goto(`${prefix}/guides/theming/`)
      const dark = page.getByTestId('theme-preview-trading-dark')
      const light = page.getByTestId('theme-preview-trading-light')
      await expect(dark).toBeVisible()
      await expect(light).toBeVisible()
      await expect(dark).toHaveAttribute('data-x-theme', 'trading-dark')
      await expect(light).toHaveAttribute('data-x-theme', 'trading-light')

      const darkBox = await dark.boundingBox()
      const lightBox = await light.boundingBox()
      expect(darkBox).not.toBeNull()
      expect(lightBox).not.toBeNull()
      expect(Math.abs(darkBox!.width - lightBox!.width), `${lang} theme card width`).toBeLessThanOrEqual(1)
      expect(Math.abs(darkBox!.height - lightBox!.height), `${lang} theme card height`).toBeLessThanOrEqual(1)
      const darkBackground = await dark.evaluate((element) => getComputedStyle(element).backgroundColor)
      const lightBackground = await light.evaluate((element) => getComputedStyle(element).backgroundColor)
      expect(darkBackground).not.toBe(lightBackground)

      const darkForm = dark.locator('.x-theme-form')
      const lightForm = light.locator('.x-theme-form')
      await expect(darkForm).toBeVisible()
      await expect(lightForm).toBeVisible()
      expect((await darkForm.innerText()).trim()).toBe((await lightForm.innerText()).trim())
      const darkBoxes = await darkForm.boundingBox()
      const lightBoxes = await lightForm.boundingBox()
      expect(Math.abs(darkBoxes!.width - lightBoxes!.width), `${lang} form width`).toBeLessThanOrEqual(1)
      expect(Math.abs(darkBoxes!.height - lightBoxes!.height), `${lang} form height`).toBeLessThanOrEqual(1)
      const controlCounts = async (root: typeof darkForm) => ({
        buttons: await root.getByRole('button').count(),
        textboxes: await root.getByRole('textbox').count(),
        comboboxes: await root.getByRole('combobox').count(),
        checkboxes: await root.getByRole('checkbox').count(),
        switches: await root.getByRole('switch').count(),
      })
      expect(await controlCounts(darkForm)).toEqual(await controlCounts(lightForm))
      expect(await controlCounts(darkForm)).toEqual({
        buttons: 2,
        textboxes: 1,
        comboboxes: 1,
        checkboxes: 1,
        switches: 1,
      })
      const darkInput = darkForm.getByRole('textbox')
      const lightInput = lightForm.getByRole('textbox')
      expect(await darkInput.inputValue()).toBe(await lightInput.inputValue())
      await darkForm.getByRole('checkbox').click()
      await expect(darkForm.getByRole('checkbox')).not.toBeChecked()
      await expect(lightForm.getByRole('checkbox')).toBeChecked()

      const defaultNote = page.getByTestId('density-default-note')
      await expect(defaultNote).toBeVisible()
      await expect(defaultNote).toContainText(/default/i)
      const sizeNote = page.getByTestId('size-density-note')
      await expect(sizeNote).toBeVisible()
      await expect(sizeNote).toContainText(/size/i)
      await expect(sizeNote).toContainText(/density/i)

      const heights: number[] = []
      for (const density of ['compact', 'default', 'comfortable'] as const) {
        const sample = page.getByTestId(`density-${density}`)
        await expect(sample).toBeVisible()
        await expect(sample).toHaveAttribute('data-x-density', density)
        const button = sample.getByRole('button')
        const box = await button.boundingBox()
        expect(box, `${lang} ${density} button`).not.toBeNull()
        heights.push(box!.height)
        const measured = sample.getByTestId(`density-height-${density}`)
        await expect(measured).toContainText('px')
        const measuredValue = Number.parseFloat((await measured.textContent()) ?? '')
        expect(Math.abs(measuredValue - box!.height), `${lang} ${density} measured height`).toBeLessThanOrEqual(0.6)
        if (density === 'default') {
          await expect(sample).toHaveAttribute('data-x-default', 'true')
        } else {
          await expect(sample).toHaveAttribute('data-x-default', 'false')
        }
      }
      expect(heights[0]).toBeLessThan(heights[1]!)
      expect(heights[1]).toBeLessThan(heights[2]!)
    }
  })

  test('token table mirrors generated values, keeps non-color tokens unswatched, and copies declarations', async ({
    page,
    context,
    request,
  }) => {
    test.setTimeout(120_000)
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    const manifest = (await (await request.get('/components.json')).json()) as Manifest
    await setPreferences(page)
    await page.goto('/guides/theming/')

    const table = page.getByTestId('docs-token-table')
    await expect(table).toBeVisible()
    await expect(table.locator('tbody tr')).toHaveCount(manifest.tokens.length)

    const expectedGroup: Record<string, string> = {
      '--x-background': 'surface',
      '--x-muted-foreground': 'text',
      '--x-divider': 'border',
      '--x-primary': 'status',
      '--x-radius-control': 'radius',
      '--x-shadow-floating': 'shadow',
      '--x-market-up': 'trading',
    }

    for (const token of manifest.tokens) {
      const row = table.locator(`tr[data-x-token="${token.name}"]`)
      await expect(row, token.name).toHaveCount(1)
      await expect(row.locator('th code').first(), token.name).toHaveText(token.name)
      if (expectedGroup[token.name] !== undefined) {
        const group = row.locator('xpath=ancestor::*[@data-x-token-group][1]')
        await expect(group, `${token.name} group`).toHaveAttribute(
          'data-x-token-group',
          expectedGroup[token.name]!,
        )
      }
      for (const theme of ['trading-dark', 'trading-light'] as const) {
        const value = token.values[theme] ?? ''
        const cell = row.locator(`td[data-x-token-theme="${theme}"]`)
        await expect(cell.locator('code').last(), `${token.name} ${theme}`).toHaveText(value)
        const swatches = cell.locator('.docs-token-swatch')
        if (isColor(value)) {
          await expect(swatches, `${token.name} ${theme} swatch`).toHaveCount(1)
          const background = await swatches.first().evaluate((element) => getComputedStyle(element).backgroundColor)
          expect(parseColor(background), `${token.name} ${theme} swatch color`).toEqual(
            hexToColor(value),
          )
        } else {
          await expect(swatches, `${token.name} ${theme} unswatched`).toHaveCount(0)
        }
      }
    }

    await expect(page.locator('[data-x-token-group="surface"]')).toHaveCount(1)
    await expect(page.locator('[data-x-token-group="text"]')).toHaveCount(1)
    await expect(page.locator('[data-x-token-group="border"]')).toHaveCount(1)
    await expect(page.locator('[data-x-token-group="status"]')).toHaveCount(1)
    await expect(page.locator('[data-x-token-group="radius"]')).toHaveCount(1)
    await expect(page.locator('[data-x-token-group="shadow"]')).toHaveCount(1)
    await expect(page.locator('[data-x-token-group="trading"]')).toHaveCount(1)

    const tokensByName = new Map(manifest.tokens.map((token) => [token.name, token]))
    const notes = page.getByTestId('token-contrast-notes')
    await expect(notes).toBeVisible()
    for (const theme of ['trading-dark', 'trading-light'] as const) {
      const pair = (foreground: string, background: string) =>
        contrastRatio(
          hexToColor(tokensByName.get(foreground)?.values[theme] ?? '#000000'),
          hexToColor(tokensByName.get(background)?.values[theme] ?? '#ffffff'),
        ).toFixed(2)
      await expect(notes.getByTestId(`contrast-foreground-background-${theme}`)).toContainText(
        pair('--x-foreground', '--x-background'),
      )
      await expect(notes.getByTestId(`contrast-muted-surface-${theme}`)).toContainText(
        pair('--x-muted-foreground', '--x-surface'),
      )
      await expect(notes.getByTestId(`contrast-focus-background-${theme}`)).toContainText(
        pair('--x-focus-ring', '--x-background'),
      )
    }

    const backgroundToken = tokensByName.get('--x-background')
    const copy = page.getByTestId('token-copy-background')
    await copy.click()
    await expect(copy).toHaveText('已复制')
    await expect(page.getByTestId('token-copy-background-status')).toContainText('已复制')
    const clipboard = await page.evaluate(() => navigator.clipboard.readText())
    expect(clipboard).toContain(`--x-background: ${backgroundToken?.values['trading-dark']}`)
    expect(clipboard).toContain(`--x-background: ${backgroundToken?.values['trading-light']}`)
  })

  test('custom theme preview is locally scoped and links to terminal company theme notes', async ({
    page,
    request,
  }) => {
    await setPreferences(page)
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/en/guides/theming/')

    const custom = page.getByTestId('custom-theme-preview')
    const baseline = page.getByTestId('custom-theme-baseline')
    await expect(custom).toBeVisible()
    await expect(baseline).toBeVisible()
    await expect(custom).toHaveAttribute('data-x-theme', 'x-guide-ocean')

    const customBackground = await custom.evaluate((element) => getComputedStyle(element).backgroundColor)
    const baselineBackground = await baseline.evaluate((element) => getComputedStyle(element).backgroundColor)
    expect(customBackground).toBe('rgb(7, 26, 23)')
    expect(customBackground).not.toBe(baselineBackground)
    const rootBackground = await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)
    expect(rootBackground).not.toBe(customBackground)
    await expect(custom.locator('.x-theme-form')).toBeVisible()

    const rootBefore = await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)
    await page.getByTestId('docs-theme-toggle').click()
    await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
    const rootAfter = await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)
    expect(rootAfter).not.toBe(rootBefore)
    expect(await custom.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(
      customBackground,
    )
    expect(await baseline.evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe(
      customBackground,
    )

    const snippet = page.getByTestId('docs-code-custom-theme')
    await expect(snippet).toBeVisible()
    const snippetCode = ((await snippet.locator('pre code').textContent()) ?? '').trim()
    expect(snippetCode).toContain("[data-x-theme='x-guide-ocean']")
    expect(snippetCode).toContain('--x-background: #071a17;')

    const companyLink = page.getByTestId('company-theme-link')
    await expect(companyLink).toBeVisible()
    expect(await companyLink.getAttribute('href')).toBe('/en/live-demo/')
    const response = await request.get('/en/live-demo/')
    expect(response.status()).toBe(200)
  })

  test('both guides keep document typography, direct anchors, next links, and static readability', async ({
    page,
    request,
    browser,
  }) => {
    test.setTimeout(120_000)
    await setPreferences(page)
    await page.setViewportSize({ width: 1440, height: 900 })
    const routes = [
      { slug: 'installation', path: '/guides/installation/', heading: '安装' },
      { slug: 'installation', path: '/en/guides/installation/', heading: 'Installation' },
      { slug: 'theming', path: '/guides/theming/', heading: '主题' },
      { slug: 'theming', path: '/en/guides/theming/', heading: 'Theming' },
    ] as const

    for (const route of routes) {
      await page.goto(route.path)
      await expect(page.locator('main h1')).toHaveCount(1)
      const h1 = page.locator('main h1')
      await expect(h1).toHaveText(route.heading)
      expect(
        await h1.evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize)),
      ).toBeGreaterThanOrEqual(32)
      const headingSizes = await page.locator('.x-guide-page h2').evaluateAll((elements) =>
        elements.map((element) => Number.parseFloat(getComputedStyle(element).fontSize)),
      )
      expect(headingSizes.length).toBeGreaterThan(0)
      for (const size of headingSizes) {
        expect(size).toBeGreaterThanOrEqual(20)
        expect(size).toBeLessThanOrEqual(26)
      }
      const subheadingSizes = await page.locator('.x-guide-page h3').evaluateAll((elements) =>
        elements.map((element) => Number.parseFloat(getComputedStyle(element).fontSize)),
      )
      for (const size of subheadingSizes) {
        expect(size).toBeGreaterThanOrEqual(14)
        expect(size).toBeLessThanOrEqual(19)
      }
      const paragraphSize = await page
        .locator('.x-guide-page p')
        .first()
        .evaluate((element) => {
          const style = getComputedStyle(element)
          return {
            fontSize: Number.parseFloat(style.fontSize),
            lineHeight: Number.parseFloat(style.lineHeight),
          }
        })
      expect(paragraphSize.fontSize).toBeGreaterThanOrEqual(14)
      expect(paragraphSize.fontSize).toBeLessThanOrEqual(16)
      expect(paragraphSize.lineHeight / paragraphSize.fontSize).toBeGreaterThanOrEqual(1.45)
      expect(paragraphSize.lineHeight / paragraphSize.fontSize).toBeLessThanOrEqual(1.75)

      for (const anchor of GUIDE_ANCHORS[route.slug]) {
        await expect(page.locator(`#${anchor}`), `${route.path} #${anchor}`).toHaveCount(1)
      }
      const next = page.getByTestId('guide-next')
      await expect(next).toBeVisible()
      const nextHrefs = await next.locator('a').evaluateAll((links) =>
        links.map((link) => link.getAttribute('href') ?? ''),
      )
      expect(nextHrefs.length).toBeGreaterThanOrEqual(2)
      for (const href of nextHrefs) {
        expect(href.startsWith(route.path.startsWith('/en') ? '/en/' : '/')).toBe(true)
        expect((await request.get(href)).status()).toBe(200)
      }
      if (route.slug === 'theming') {
        const companyLink = page.getByTestId('company-theme-link')
        const linkStyle = await companyLink.evaluate((element) => {
          const style = getComputedStyle(element)
          const parent = element.closest('p') ?? element.parentElement
          return {
            color: style.color,
            decoration: style.textDecorationLine,
            paragraphColor: parent === null ? '' : getComputedStyle(parent).color,
          }
        })
        expect(linkStyle.decoration).toContain('underline')
        expect(linkStyle.color).not.toBe(linkStyle.paragraphColor)
        await companyLink.focus()
        await page.keyboard.press('Tab')
        await page.keyboard.press('Shift+Tab')
        await expect(companyLink).toBeFocused()
        expect(await companyLink.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe(
          'solid',
        )
      }
    }

    for (const anchor of ['themes', 'density', 'tokens', 'custom-theme', 'next']) {
      await page.goto(`/en/guides/theming/#${anchor}`)
      await expect
        .poll(
          async () =>
            page.evaluate((id) => {
              const header = document.querySelector('.docs-header')
              const target = document.getElementById(id)
              if (!(header instanceof HTMLElement) || !(target instanceof HTMLElement)) return false
              const headerBottom = header.getBoundingClientRect().bottom
              const targetTop = target.getBoundingClientRect().top
              const atBottom =
                window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
              return targetTop >= headerBottom - 1 && (targetTop <= headerBottom + 96 || atBottom)
            }, anchor),
          `#${anchor} lands below the sticky header`,
        )
        .toBe(true)
    }
    for (const anchor of ['install', 'styles', 'setup', 'first', 'optional', 'next']) {
      await page.goto(`/en/guides/installation/#${anchor}`)
      await expect
        .poll(
          async () =>
            page.evaluate((id) => {
              const header = document.querySelector('.docs-header')
              const target = document.getElementById(id)
              if (!(header instanceof HTMLElement) || !(target instanceof HTMLElement)) return false
              const headerBottom = header.getBoundingClientRect().bottom
              const targetTop = target.getBoundingClientRect().top
              const atBottom =
                window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
              return targetTop >= headerBottom - 1 && (targetTop <= headerBottom + 96 || atBottom)
            }, anchor),
          `#${anchor} lands below the sticky header`,
        )
        .toBe(true)
    }

    const manifest = (await (await request.get('/components.json')).json()) as Manifest
    const context = await browser.newContext({ javaScriptEnabled: false })
    const staticPage = await context.newPage()
    try {
      await staticPage.goto('/en/guides/installation/')
      await expect(staticPage.locator('.docs-guide-step')).toHaveCount(4)
      await expect(staticPage.getByTestId('docs-code-install')).toBeVisible()
      expect(
        ((await staticPage.getByTestId('docs-code-install').locator('pre code').textContent()) ?? '')
          .trim(),
      ).toBe(`pnpm add ${manifest.core.package}`)
      await expect(staticPage.getByTestId('install-versions')).toBeVisible()
      await expect(staticPage.getByTestId('guide-optional')).toBeVisible()
      await staticPage.goto('/en/guides/theming/')
      await expect(staticPage.getByTestId('docs-token-table').locator('tbody tr')).toHaveCount(
        manifest.tokens.length,
      )
      await expect(staticPage.getByTestId('theme-preview-trading-dark')).toBeVisible()
      await expect(staticPage.getByTestId('density-default')).toBeVisible()
      await expect(staticPage.getByTestId('docs-code-custom-theme')).toBeVisible()
    } finally {
      await context.close()
    }
  })
})

test.describe('R03 narrow guide access', () => {
  test('theming tokens, contrast notes, copy controls, and local scope stay usable at 320/390', async ({
    page,
    context,
  }) => {
    test.setTimeout(120_000)
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await setPreferences(page)
    for (const lang of ['zh', 'en'] as const) {
      const prefix = lang === 'en' ? '/en' : ''
      for (const width of [390, 320]) {
        await page.setViewportSize({ width, height: 844 })
        await page.goto(`${prefix}/guides/theming/`)
        await expectWithinViewportWidth(page, width, `${lang} theming ${width}`)

        const scroller = page.locator('#tokens .x-table-scroll').first()
        await expect(scroller).toHaveAttribute('role', 'region')
        await expect(scroller).toHaveAttribute('tabindex', '0')
        expect(
          await scroller.evaluate((element) => element.scrollWidth > element.clientWidth),
          `${lang} ${width} token table scrolls locally`,
        ).toBe(true)
        await scroller.focus()
        await page.keyboard.press('End')
        await expect
          .poll(() => scroller.evaluate((element) => element.scrollLeft))
          .toBeGreaterThan(0)
        await page.keyboard.press('Home')
        await expect.poll(() => scroller.evaluate((element) => element.scrollLeft)).toBe(0)

        const copy = page.getByTestId('token-copy-background')
        await copy.scrollIntoViewIfNeeded()
        await expect(copy).toBeVisible()
        await copy.focus()
        expect(await copy.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe(
          'solid',
        )
        await copy.click()
        await expect(copy).toHaveText(lang === 'en' ? 'Copied' : '已复制')
        const clipboard = await page.evaluate(() => navigator.clipboard.readText())
        expect(clipboard).toContain('--x-background:')

        const contrast = page.getByTestId('token-contrast-notes')
        await contrast.scrollIntoViewIfNeeded()
        await expect(contrast).toBeVisible()
        await expect(contrast.getByTestId('contrast-foreground-background-trading-dark')).toContainText(
          ':1',
        )
        await expect(
          contrast.getByTestId('contrast-foreground-background-trading-light'),
        ).toContainText(':1')

        const baseline = page.getByTestId('custom-theme-baseline')
        const custom = page.getByTestId('custom-theme-preview')
        await custom.scrollIntoViewIfNeeded()
        await expect(baseline).toBeVisible()
        await expect(custom).toBeVisible()
        const baselineBox = await baseline.boundingBox()
        const customBox = await custom.boundingBox()
        expect(baselineBox).not.toBeNull()
        expect(customBox).not.toBeNull()
        expect(customBox!.y).toBeGreaterThan(baselineBox!.y)
        expect(await custom.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(
          'rgb(7, 26, 23)',
        )
      }
    }
  })

  test('token copy denial reports an error without showing a false copied state', async ({
    page,
  }) => {
    await denyClipboard(page)
    await page.goto('/en/guides/theming/')
    const copy = page.getByTestId('token-copy-background')
    await copy.scrollIntoViewIfNeeded()
    await copy.click()
    await expect(copy).toHaveText('Copy')
    const alert = page.getByRole('alert')
    await expect(alert).toBeVisible()
    await expect(alert).toContainText(/select|manual/i)
    await expect(page.getByTestId('token-copy-background-status')).toHaveText('')
  })
})
