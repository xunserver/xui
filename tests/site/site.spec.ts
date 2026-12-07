import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('serves prerendered routes, assets, and AI artifacts under /xui/', async ({ page, request }) => {
  const response = await page.goto('/')
  expect(response?.status()).toBe(200)
  await expect(page.getByTestId('site-status')).toContainText('1.0.0-rc')
  await expect(page.getByTestId('site-status')).toContainText('46')
  await expect(page.getByTestId('site-status')).toContainText('beta')
  await expect(page.getByTestId('site-status')).toContainText('Last updated')

  const html = await page.content()
  expect(html).not.toMatch(/src="\/assets\//)
  const assets = [...html.matchAll(/(?:src|href)="(\/xui\/assets\/[^"]+)"/g)].map((match) => match[1]!)
  expect(assets.length).toBeGreaterThan(0)
  for (const asset of assets.slice(0, 6)) {
    expect((await request.get(asset)).status(), asset).toBe(200)
  }

  const manifest = await (await request.get('/components.json')).json()
  expect(manifest.components).toHaveLength(46)
  for (const component of manifest.components) {
    const pageResponse = await page.goto(`/components/${component.slug}/`)
    expect(pageResponse?.status(), component.slug).toBe(200)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  }
  for (const route of [
    '/guides/installation/',
    '/guides/theming/',
    '/guides/ai/',
    '/guides/data-grid/',
    '/components/',
    '/demo/',
  ]) {
    expect((await page.goto(route))?.status(), route).toBe(200)
  }
  for (const artifact of ['/components.json', '/llms.txt', '/docs/components/button.md']) {
    expect((await request.get(artifact)).status(), artifact).toBe(200)
  }
})

test('the live demo loads in the site iframe and remains interactive', async ({ page }) => {
  await page.goto('/demo/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Trading terminal')
  await expect(page.getByTestId('demo-frame')).toHaveAttribute('src', /\/xui\/demo\/$/)
  const frame = page.frameLocator('[data-testid="demo-frame"]')
  await expect(frame.getByTestId('terminal-root')).toBeVisible()
  await expect(frame.getByTestId('stream-toggle')).toHaveText('Pause')
  await frame.getByTestId('stream-toggle').click()
  await expect(frame.getByTestId('stream-toggle')).toHaveText('Resume')
  await expect(frame.getByTestId('order-buy')).toBeVisible()
})

test('unknown routes fall back to the prerendered home document', async ({ page }) => {
  const response = await page.goto('/missing-route/')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Components that describe themselves')
})

test('the site chrome has no axe violations in dark and light', async ({ page }) => {
  await page.goto('/')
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
