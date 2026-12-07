import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

interface AxeScan {
  project: string
  name: string
  url: string
  exclude?: string[]
}

/*
 * DataGrid is a Phase 9 subsystem and is excluded from Core axe scans here;
 * its own accessibility pass belongs to the DataGrid phase.
 */
const SCANS: AxeScan[] = [
  { project: 'vite-react', name: 'vite gallery', url: '/?probe=1' },
  { project: 'no-tailwind', name: 'no-tailwind gallery', url: '/?probe=1&datagrid=1' },
  { project: 'company-theme', name: 'company gallery', url: '/?probe=1&datagrid=1' },
  { project: 'next-rsc', name: 'next-rsc server page', url: '/' },
  {
    project: 'visual-theme',
    name: 'visual-theme trading-dark/compact',
    url: '/?probe=1&datagrid=1&theme=trading-dark&density=compact',
  },
  {
    project: 'visual-theme',
    name: 'visual-theme trading-light/default',
    url: '/?probe=1&datagrid=1&theme=trading-light&density=default',
  },
  {
    project: 'visual-theme',
    name: 'visual-theme company/comfortable',
    url: '/?probe=1&datagrid=1&theme=company&density=comfortable',
  },
]

for (const scan of SCANS) {
  test(`axe: ${scan.name}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== scan.project, `runs on ${scan.project}`)
    await page.goto(scan.url)
    if (scan.project === 'next-rsc') {
      await page.getByTestId('server-card').waitFor()
    } else {
      await page
        .locator('[data-testid="phase5-probe"], [data-testid="phase6-probe"], [data-testid="phase7-probe"]')
        .first()
        .waitFor()
      const sections = await page
        .locator('[data-testid^="p5-"], [data-testid^="p6-"], [data-testid^="p7-"]')
        .count()
      expect(sections).toBeGreaterThan(0)
    }
    if (scan.url.includes('datagrid=1')) {
      await expect(page.locator('.xui-data-grid').first()).toBeVisible()
      const requestedTheme = new URL(scan.url, 'http://localhost').searchParams.get('theme')
      if (requestedTheme !== null) {
        expect(
          await page
            .locator('.xui-data-grid')
            .first()
            .evaluate(
              (element) =>
                element.closest('[data-xui-theme]')?.getAttribute('data-xui-theme') ?? null,
            ),
        ).toBe(requestedTheme)
      }
    }
    let builder = new AxeBuilder({ page }).withTags([
      'wcag2a',
      'wcag2aa',
      'wcag21a',
      'wcag21aa',
    ])
    for (const selector of scan.exclude ?? []) builder = builder.exclude(selector)
    const results = await builder.analyze()
    expect(
      results.violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        targets: violation.nodes.map((node) => node.target),
      })),
    ).toEqual([])
  })
}


test('axe: vite dialog open', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'runs on vite-react')
  await page.goto('/')
  await page.getByTestId('dialog-trigger').click()
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible()
  const results = await new AxeBuilder({ page })
    .include('[role="dialog"]')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(results.violations.map((violation) => violation.id)).toEqual([])
})

test('axe: vite toast open', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'runs on vite-react')
  await page.goto('/?component=toast&state=open')
  await expect(page.locator('.xui-toast')).toBeVisible()
  const results = await new AxeBuilder({ page })
    .include('[data-testid="toast-viewport"]')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(results.violations.map((violation) => violation.id)).toEqual([])
})
