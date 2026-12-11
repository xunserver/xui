import AxeBuilder from '@axe-core/playwright'
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'

const root = process.cwd()
const coreVersion = (JSON.parse(readFileSync(path.join(root, 'packages/xui/package.json'), 'utf8')) as { version: string }).version
const manifest = JSON.parse(readFileSync(path.join(root, 'apps/docs/public/components.json'), 'utf8')) as { components: Array<{ slug: string; importPath: string; package: string }>; dataGrid: { version: string } }

async function expectBasedLinks(page: import('@playwright/test').Page) {
  const hrefs = await page.locator('a[href]').evaluateAll((anchors) =>
    anchors.map((anchor) => anchor.getAttribute('href') ?? ''),
  )
  for (const href of hrefs) {
    if (href.startsWith('/') && !href.startsWith('/xui/')) {
      throw new Error(`root-absolute link in /xui site: ${href}`)
    }
  }
}

async function expectLocaleLinks(
  page: import('@playwright/test').Page,
  lang: 'zh' | 'en',
) {
  const hrefs = await page
    .locator('a[href]:not(.docs-language-toggle)')
    .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute('href') ?? ''))
  const componentOrGuide = hrefs.filter((href) =>
    /^\/xui\/(en\/)?(components|guides)\//.test(href),
  )
  expect(componentOrGuide.length).toBeGreaterThan(0)
  for (const href of componentOrGuide) {
    if (lang === 'zh') {
      expect(href, href).not.toMatch(/^\/xui\/en\/(components|guides)\//)
    } else {
      expect(href, href).toMatch(/^\/xui\/en\/(components|guides)\//)
    }
  }
}

test('serves prerendered routes, assets, and AI artifacts under /xui/', async ({ page, request }) => {
  const response = await page.goto('./')
  expect(response?.status()).toBe(200)
  await expect(page.getByTestId('site-status')).toContainText(coreVersion)
  const coreComponents = manifest.components.filter((component) => component.package === '@xunserver/xui').length
  await expect(page.getByTestId('site-status')).toContainText(`${coreComponents} Core + DataGrid beta`)
  await expect(page.getByTestId('site-status')).toContainText(`${manifest.dataGrid.version} beta`)
  await expect(page.getByTestId('site-status')).toContainText('最后更新')

  const html = await page.content()
  expect(html).not.toMatch(/src="\/assets\//)
  const assets = [...html.matchAll(/(?:src|href)="(\/xui\/assets\/[^"]+)"/g)].map((match) => match[1]!)
  expect(assets.length).toBeGreaterThan(0)
  for (const asset of assets.slice(0, 6)) {
    expect((await request.get(asset)).status(), asset).toBe(200)
  }

  await expectBasedLinks(page)
  const requestedManifest = await (await request.get('components.json')).json()
  expect(requestedManifest.components).toHaveLength(manifest.components.length)
  for (const component of manifest.components) {
    for (const prefix of ['', 'en/']) {
      const pageResponse = await page.goto(`${prefix}components/${component.slug}/`)
      expect(pageResponse?.status(), `${prefix}${component.slug}`).toBe(200)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    }
  }
  for (const route of [
    'guides/installation/',
    'guides/theming/',
    'guides/ai/',
    'guides/data-grid/',
    'components/',
    'live-demo/',
    'en/',
    'en/guides/installation/',
    'en/guides/theming/',
    'en/guides/ai/',
    'en/guides/data-grid/',
    'en/components/',
    'en/live-demo/',
  ]) {
    expect((await page.goto(route))?.status(), route).toBe(200)
  }
  for (const artifact of [
    'components.json',
    'llms.txt',
    'llms-en.txt',
    'docs/components/button.md',
    'docs/components/en/button.md',
  ]) {
    expect((await request.get(artifact)).status(), artifact).toBe(200)
  }
  for (const name of ['llms.txt', 'llms-en.txt']) {
    const llms = await (await request.get(name)).text()
    for (const match of llms.matchAll(/\]\((\/[^)\s]+)\)/g)) {
      expect(match[1]!.startsWith('/xui/'), `${name}: ${match[1]!}`).toBe(true)
    }
  }
  for (const component of requestedManifest.components as Array<{ docs: string; docsEn: string }>) {
    expect(component.docs.startsWith('/xui/'), component.docs).toBe(true)
    expect(component.docsEn.startsWith('/xui/'), component.docsEn).toBe(true)
  }
  await page.goto('components/button/')
  await expectBasedLinks(page)
  await expectLocaleLinks(page, 'zh')
  await page.goto('en/components/button/')
  await expectBasedLinks(page)
  await expectLocaleLinks(page, 'en')
  await page.goto('guides/ai/')
  await expectBasedLinks(page)
  await expectLocaleLinks(page, 'zh')
  await page.goto('en/guides/ai/')
  await expectBasedLinks(page)
  await expectLocaleLinks(page, 'en')
})

test('serves the bundled Chinese font and OFL license under /xui/', async ({ page, request }) => {
  await page.goto('./')
  const stylesheetHrefs = await page
    .locator('link[rel="stylesheet"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))
  expect(stylesheetHrefs.length).toBeGreaterThan(0)

  const fontPaths = new Set()
  for (const href of stylesheetHrefs) {
    const cssPath = href.startsWith('http') ? new URL(href).pathname : href
    const cssResponse = await request.get(cssPath)
    expect(cssResponse.status(), cssPath).toBe(200)
    const css = await cssResponse.text()
    for (const match of css.matchAll(/url\(([^)]*NotoSansSC[^)]*\.woff2)\)/g)) {
      const raw = (match[1] ?? '').replaceAll('"', '').replaceAll("'", '')
      fontPaths.add(raw.startsWith('http') ? new URL(raw).pathname : raw)
    }
  }
  expect(fontPaths.size, [...fontPaths].join(', ')).toBeGreaterThanOrEqual(2)
  for (const fontPath of fontPaths) {
    const response = await request.get(fontPath)
    expect(response.status(), fontPath).toBe(200)
    expect(response.headers()['content-type'], fontPath).toContain('font/woff2')
  }

  const license = await request.get('fonts/OFL.txt')
  expect(license.status()).toBe(200)
  expect(license.headers()['content-type']).toContain('text/plain')
  expect(await license.text()).toContain('SIL Open Font License')
})

test('the live demo loads in the site iframe and remains interactive', async ({ page }) => {
  await page.goto('live-demo/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Trading terminal')
  await expect(page.getByTestId('demo-frame')).toHaveAttribute('src', /\/xui\/demo\/$/)
  const frame = page.frameLocator('[data-testid="demo-frame"]')
  await expect(frame.getByTestId('terminal-root')).toBeVisible()
  await expect(frame.getByTestId('stream-toggle')).toHaveText('Pause')
  await frame.getByTestId('stream-toggle').click()
  await expect(frame.getByTestId('stream-toggle')).toHaveText('Resume')
  await expect(frame.getByTestId('order-buy')).toBeVisible()
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(results.violations.map((violation) => ({ id: violation.id, targets: violation.nodes.map((node) => node.target) }))).toEqual([])
})

test('unknown routes fall back to the prerendered home document', async ({ page }) => {
  const response = await page.goto('missing-route/')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('会描述自己的组件库')
})

test('the site chrome has no axe violations in dark and light', async ({ page }) => {
  await page.goto('./')
  const dark = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(dark.violations.map((violation) => violation.id)).toEqual([])
  await page.getByTestId('docs-theme-toggle').click()
  await expect(page.locator('html')).toHaveAttribute('data-xui-theme', 'trading-light')
  const light = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(light.violations.map((violation) => violation.id)).toEqual([])
})


test('every prerendered HTML anchor stays under the site base', () => {
  const violations: string[] = []
  const walk = (directory: string) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name)
      if (entry.isDirectory()) {
        walk(full)
        continue
      }
      if (!entry.name.endsWith('.html')) continue
      const html = readFileSync(full, 'utf8')
      for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)) {
        const href = match[1] ?? ''
        if (href.startsWith('/') && !href.startsWith('//') && !href.startsWith('/xui/')) {
          violations.push(`${path.relative(root, full)}: ${href}`)
        }
      }
    }
  }
  walk(path.join(root, 'site-dist'))
  expect(violations).toEqual([])
})
