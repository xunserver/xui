import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.describe('trading terminal accessibility', () => {
  for (const skin of ['trading-dark', 'company', 'trading-light'] as const) {
    test(`has no axe violations (${skin})`, async ({
      page,
    }, testInfo) => {
      test.skip(testInfo.project.name !== 'trading-terminal', 'terminal project only')
      await page.goto(`/?static=1&skin=${skin}`)
      await page.getByTestId('terminal-root').waitFor()
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      expect(
        results.violations.map((violation) => ({
          id: violation.id,
          impact: violation.impact,
          targets: violation.nodes.map((node) => node.target),
        })),
      ).toEqual([])
    })
  }
})

test('has no axe violations when the terminal is embedded in a short iframe', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'trading-terminal', 'terminal project only')
  await page.setViewportSize({ width: 1280, height: 760 })
  await page.goto('/?static=1&skin=trading-dark')
  await page.getByTestId('terminal-root').waitFor()
  await page.evaluate(() => {
    const iframe = document.createElement('iframe')
    iframe.title = 'Terminal demo'
    iframe.src = '/?static=1&skin=trading-dark'
    iframe.style.width = '100%'
    iframe.style.height = '760px'
    iframe.style.border = '0'
    document.body.append(iframe)
  })
  await page.frameLocator('iframe[title="Terminal demo"]').getByTestId('terminal-root').waitFor()
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(
    results.violations.map((violation) => ({
      id: violation.id,
      targets: violation.nodes.map((node) => node.target),
    })),
  ).toEqual([])
})
test('order ticket form keeps a valid landmark role', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'trading-terminal', 'terminal project only')
  await page.goto('/?static=1&skin=trading-dark')
  await page.getByTestId('terminal-root').waitFor()
  const form = page.getByTestId('order-entry')
  await expect(form).toBeVisible()
  await expect(form).toHaveAttribute('aria-label', 'Order ticket')
  await expect(form).not.toHaveAttribute('role', 'region')
  const results = await new AxeBuilder({ page }).withRules(['aria-allowed-role']).analyze()
  expect(results.violations).toEqual([])
})

test('embedded order ticket form has no disallowed role violations', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'trading-terminal', 'terminal project only')
  await page.goto('/?static=1&skin=trading-dark')
  await page.getByTestId('terminal-root').waitFor()
  await page.evaluate(() => {
    const iframe = document.createElement('iframe')
    iframe.title = 'Order ticket embed'
    iframe.src = '/?static=1&skin=trading-dark'
    iframe.style.width = '960px'
    iframe.style.height = '720px'
    iframe.style.border = '0'
    document.body.append(iframe)
  })
  await page.frameLocator('iframe[title="Order ticket embed"]').getByTestId('order-entry').waitFor()
  const results = await new AxeBuilder({ page }).withRules(['aria-allowed-role']).analyze()
  expect(results.violations).toEqual([])
})
