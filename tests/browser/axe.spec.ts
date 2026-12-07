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
  { project: 'vite-react', name: 'vite gallery', url: '/?probe=1', exclude: ['.xui-data-grid'] },
  { project: 'no-tailwind', name: 'no-tailwind gallery', url: '/?probe=1' },
  { project: 'company-theme', name: 'company gallery', url: '/?probe=1' },
  { project: 'next-rsc', name: 'next-rsc server page', url: '/' },
  {
    project: 'visual-theme',
    name: 'visual-theme trading-dark/compact',
    url: '/?probe=1&theme=trading-dark&density=compact',
  },
  {
    project: 'visual-theme',
    name: 'visual-theme trading-light/default',
    url: '/?probe=1&theme=trading-light&density=default',
  },
  {
    project: 'visual-theme',
    name: 'visual-theme company/comfortable',
    url: '/?probe=1&theme=company&density=comfortable',
  },
]

for (const scan of SCANS) {
  test(`axe: ${scan.name}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== scan.project, `runs on ${scan.project}`)
    await page.goto(scan.url)
    await page
      .locator(
        '[data-testid="phase5-probe"], [data-testid="phase6-probe"], [data-testid="phase7-probe"], [data-testid="theme-scope"]',
      )
      .first()
      .waitFor()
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
