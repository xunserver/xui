import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.describe('trading terminal accessibility', () => {
  for (const skin of ['trading-dark', 'company'] as const) {
    test(`has no axe violations outside the known DataGrid Phase 9 issue (${skin})`, async ({
      page,
    }, testInfo) => {
      test.skip(testInfo.project.name !== 'trading-terminal', 'terminal project only')
      await page.goto(`/?static=1&skin=${skin}`)
      await page.getByTestId('terminal-root').waitFor()
      const results = await new AxeBuilder({ page })
        .exclude('.xui-data-grid')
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
