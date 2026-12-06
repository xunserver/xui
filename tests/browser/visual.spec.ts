import { expect, test, type Page, type TestInfo } from '@playwright/test'

/*
 * Phase 5 captures the documented default/closed and open states. Hover,
 * focus-visible, and active sweeps are asserted by the behavior specs; they
 * are not part of the committed evidence set until Phase 8 baselines.
 */
const requireBaselines = process.env.XUI_VISUAL_BASELINES === '1'

interface ComponentSpec {
  key: string
  defaultState: string
  defaultProbe: string
  openProbe: string
  densityApplies: boolean
}

const COMPONENTS: ComponentSpec[] = [
  { key: 'tooltip', defaultState: 'closed', defaultProbe: 'default', openProbe: 'open', densityApplies: false },
  { key: 'dropdown-menu', defaultState: 'closed', defaultProbe: 'default', openProbe: 'open', densityApplies: true },
  { key: 'context-menu', defaultState: 'closed', defaultProbe: 'default', openProbe: 'open', densityApplies: true },
  { key: 'alert-dialog', defaultState: 'closed', defaultProbe: 'default', openProbe: 'open', densityApplies: true },
  { key: 'drawer', defaultState: 'closed', defaultProbe: 'default', openProbe: 'open-right', densityApplies: true },
  { key: 'tabs', defaultState: 'active', defaultProbe: 'default', openProbe: 'unselected', densityApplies: true },
  { key: 'accordion', defaultState: 'closed', defaultProbe: 'default', openProbe: 'open', densityApplies: true },
  { key: 'collapsible', defaultState: 'closed', defaultProbe: 'default', openProbe: 'open', densityApplies: true },
]

const DENSITIES = ['compact', 'default', 'comfortable']

const PROJECT_THEMES: Record<string, string[]> = {
  'vite-react': ['trading-dark', 'trading-light'],
  'company-theme': ['trading-dark', 'trading-light', 'company'],
  'no-tailwind': ['trading-dark'],
  'next-rsc': ['trading-dark'],
}

async function capture(page: Page, testInfo: TestInfo, name: string): Promise<void> {
  await page.evaluate(() => document.fonts.ready)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const path = testInfo.outputPath('visual-evidence', `${name}.png`)
  await page.screenshot({ path, fullPage: false, animations: 'disabled', caret: 'hide' })
  if (requireBaselines) {
    await expect(page).toHaveScreenshot(`${name}.png`)
    return
  }
  const buffer = await page.screenshot({ animations: 'disabled', caret: 'hide' })
  expect(buffer.byteLength).toBeGreaterThan(1000)
}

async function openProbe(
  page: Page,
  component: string,
  theme: string,
  density: string,
  state: string,
): Promise<void> {
  await page.setViewportSize({ width: 1280, height: 800 })
  const params = new URLSearchParams({ component, theme, density, state })
  await page.goto(`/?${params.toString()}`)
  await page.getByTestId('phase5-probe').waitFor()
}

test('captures the theme × density grid for every component', async ({ page }, testInfo) => {
  test.setTimeout(300_000)
  const project = testInfo.project.name
  const themes = PROJECT_THEMES[project]
  test.skip(themes === undefined, `no visual matrix for ${project}`)
  const isFixtureProject = project === 'no-tailwind' || project === 'next-rsc'
  if (isFixtureProject) {
    for (const component of COMPONENTS) {
      for (const state of ['default', 'open'] as const) {
        const probeState = state === 'open' ? component.openProbe : component.defaultProbe
        await openProbe(page, component.key, 'trading-dark', 'compact', probeState)
        await capture(
          page,
          testInfo,
          `${component.key}--trading-dark--compact--${state === 'open' ? 'open' : component.defaultState}--1280x800`,
        )
      }
    }
    return
  }

  for (const component of COMPONENTS) {
    const densities = component.densityApplies ? DENSITIES : ['compact']
    for (const theme of themes) {
      for (const density of densities) {
        await openProbe(page, component.key, theme, density, component.defaultProbe)
        await capture(
          page,
          testInfo,
          `${component.key}--${theme}--${density}--${component.defaultState}--1280x800`,
        )
      }
    }
    await openProbe(page, component.key, 'trading-dark', 'compact', component.openProbe)
    await capture(page, testInfo, `${component.key}--trading-dark--compact--open--1280x800`)
  }
})

test('captures the tier C contrast pairs', async ({ page }, testInfo) => {
  test.setTimeout(180_000)
  const project = testInfo.project.name
  if (project === 'vite-react') {
    for (const component of COMPONENTS) {
      await openProbe(page, component.key, 'trading-light', 'default', component.openProbe)
      await capture(page, testInfo, `${component.key}--trading-light--default--open--1280x800`)
    }
  } else if (project === 'company-theme') {
    for (const component of COMPONENTS) {
      await openProbe(page, component.key, 'company', 'comfortable', component.openProbe)
      await capture(page, testInfo, `${component.key}--company--comfortable--open--1280x800`)
    }
  } else {
    test.skip(true, `tier C contrast pair does not apply to ${project}`)
  }
})
