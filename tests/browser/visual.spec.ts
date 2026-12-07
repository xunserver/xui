import { readFileSync } from 'node:fs'
import { expect, test, type Locator, type Page, type TestInfo } from '@playwright/test'

/*
 * Phase 5 captures the documented default/closed and open states. Hover,
 * focus-visible, and active sweeps are asserted by the behavior specs; they
 * are not part of the committed evidence set until Phase 8 baselines.
 */
const requireBaselines = process.env.XUI_VISUAL_BASELINES === '1'

const fontBase64 = (name: string): string =>
  readFileSync(new URL(`../visual/fonts/${name}`, import.meta.url)).toString('base64')

const deterministicFontCss = `
  @font-face {
    font-family: 'XUI Visual Sans';
    src: url(data:font/ttf;base64,${fontBase64('DejaVuSans.ttf')}) format('truetype');
    font-weight: 400;
    font-display: block;
  }
  @font-face {
    font-family: 'XUI Visual Sans';
    src: url(data:font/ttf;base64,${fontBase64('DejaVuSans-Bold.ttf')}) format('truetype');
    font-weight: 700;
    font-display: block;
  }
  @font-face {
    font-family: 'XUI Visual Mono';
    src: url(data:font/ttf;base64,${fontBase64('DejaVuSansMono.ttf')}) format('truetype');
    font-weight: 400;
    font-display: block;
  }
  html, body { font-family: 'XUI Visual Sans', sans-serif; }
  :root, [data-xui-theme] {
    --xui-font-sans: 'XUI Visual Sans', sans-serif;
    --xui-font-mono: 'XUI Visual Mono', monospace;
  }
`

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
  'visual-theme': ['trading-dark', 'trading-light', 'company'],
}

const FIXTURE_SETTINGS: Record<string, { theme: string; density: string }> = {
  'no-tailwind': { theme: 'trading-dark', density: 'compact' },
  'company-theme': { theme: 'company', density: 'compact' },
  'next-rsc': { theme: 'trading-dark', density: 'compact' },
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
  await page.addStyleTag({ content: deterministicFontCss })
  await page
    .locator('[data-testid="phase5-probe"], [data-testid="phase6-probe"], [data-testid="phase7-probe"]')
    .first()
    .waitFor()
}

test('captures the theme × density grid for every component', async ({ page }, testInfo) => {
  test.setTimeout(300_000)
  const project = testInfo.project.name
  if (project === 'vite-react') {
    for (const component of COMPONENTS) {
      await openProbe(page, component.key, 'trading-dark', 'compact', component.defaultProbe)
      await capture(
        page,
        testInfo,
        `${component.key}--trading-dark--compact--${component.defaultState}--1280x800`,
      )
    }
    return
  }
  const fixture = FIXTURE_SETTINGS[project]
  if (fixture !== undefined) {
    for (const component of COMPONENTS) {
      for (const state of ['default', 'open'] as const) {
        const probeState = state === 'open' ? component.openProbe : component.defaultProbe
        await openProbe(page, component.key, fixture.theme, fixture.density, probeState)
        await capture(
          page,
          testInfo,
          `${component.key}--${fixture.theme}--${fixture.density}--${state === 'open' ? 'open' : component.defaultState}--1280x800`,
        )
      }
    }
    return
  }
  const themes = PROJECT_THEMES[project]
  test.skip(themes === undefined, `no visual matrix for ${project}`)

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
  test.skip(project !== 'visual-theme', `tier C contrast pair runs on visual-theme`)
  for (const component of COMPONENTS) {
    await openProbe(page, component.key, 'trading-light', 'default', component.openProbe)
    await capture(page, testInfo, `${component.key}--trading-light--default--open--1280x800`)
    await openProbe(page, component.key, 'company', 'comfortable', component.openProbe)
    await capture(page, testInfo, `${component.key}--company--comfortable--open--1280x800`)
  }
})

const PHASE6_COMPONENTS = [
  { key: 'toolbar', densityApplies: true, extraStates: ['vertical'] },
  { key: 'panel', densityApplies: true, extraStates: [] as string[] },
  { key: 'resizable', densityApplies: false, extraStates: ['nested', 'disabled'] },
  { key: 'table', densityApplies: true, extraStates: [] as string[] },
]

test('captures the Phase 6 grid and state sweep', async ({ page }, testInfo) => {
  test.setTimeout(300_000)
  const project = testInfo.project.name
  if (project === 'vite-react') {
    for (const component of COMPONENTS) {
      await openProbe(page, component.key, 'trading-dark', 'compact', component.defaultProbe)
      await capture(
        page,
        testInfo,
        `${component.key}--trading-dark--compact--${component.defaultState}--1280x800`,
      )
    }
    return
  }
  const fixture = FIXTURE_SETTINGS[project]
  if (fixture !== undefined) {
    for (const component of PHASE6_COMPONENTS) {
      await openProbe(page, component.key, fixture.theme, fixture.density, 'default')
      await capture(
        page,
        testInfo,
        `${component.key}--${fixture.theme}--${fixture.density}--default--1280x800`,
      )
    }
    return
  }
  test.skip(project !== 'visual-theme', 'Phase 6 matrix runs on visual-theme')
  const themes = PROJECT_THEMES['visual-theme'] ?? []
  for (const component of PHASE6_COMPONENTS) {
    const densities = component.densityApplies ? DENSITIES : ['compact']
    for (const theme of themes) {
      for (const density of densities) {
        await openProbe(page, component.key, theme, density, 'default')
        await capture(page, testInfo, `${component.key}--${theme}--${density}--default--1280x800`)
      }
    }
    for (const state of component.extraStates) {
      await openProbe(page, component.key, 'trading-dark', 'compact', state)
      await capture(page, testInfo, `${component.key}--trading-dark--compact--${state}--1280x800`)
    }
  }
})

async function keyboardFocus(page: Page, target: Locator): Promise<void> {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  for (let index = 0; index < 60; index += 1) {
    await page.keyboard.press('Tab')
    if (await target.evaluate((element) => element === document.activeElement)) {
      const focusVisible = await target.evaluate((element) => element.matches(':focus-visible'))
      if (!focusVisible) {
        throw new Error('keyboardFocus: target received focus but is not :focus-visible')
      }
      return
    }
  }
  throw new Error('keyboardFocus: target was not reached by Tab')
}

test('captures the Phase 6 state matrix', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'visual-theme', 'Phase 6 state matrix runs on visual-theme')
  test.setTimeout(180_000)

  const toolbarItem = page.getByTestId('p6-toolbar').locator('.xui-toolbar-item').first()
  const resizableHandle = page.getByTestId('p6-resizable-handle')

  // Toolbar hover
  await openProbe(page, 'toolbar', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  await toolbarItem.hover()
  await capture(page, testInfo, 'toolbar--trading-dark--compact--hover--1280x800')

  // Toolbar focus-visible
  await openProbe(page, 'toolbar', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  await keyboardFocus(page, toolbarItem)
  expect(await toolbarItem.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
  await capture(page, testInfo, 'toolbar--trading-dark--compact--focus-visible--1280x800')

  // Toolbar active (pointer pressed)
  await openProbe(page, 'toolbar', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  const itemBox = await toolbarItem.boundingBox()
  if (itemBox === null) throw new Error('missing toolbar item')
  await page.mouse.move(itemBox.x + itemBox.width / 2, itemBox.y + itemBox.height / 2)
  await page.mouse.down()
  await capture(page, testInfo, 'toolbar--trading-dark--compact--active--1280x800')
  await page.mouse.up()

  // Toolbar disabled
  await openProbe(page, 'toolbar', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  await page.getByTestId('p6-toolbar').locator('.xui-toolbar-item[data-disabled]').first().hover()
  await capture(page, testInfo, 'toolbar--trading-dark--compact--disabled--1280x800')

  // Toolbar loading
  await openProbe(page, 'toolbar', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  await page.getByTestId('p6-toolbar').locator('.xui-toolbar-item[data-loading]').first().hover()
  await capture(page, testInfo, 'toolbar--trading-dark--compact--loading--1280x800')

  // Table row hover
  await openProbe(page, 'table', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  await page.locator('.xui-table-body .xui-table-row').first().hover()
  await capture(page, testInfo, 'table--trading-dark--compact--hover--1280x800')

  // Resizable handle hover
  await openProbe(page, 'resizable', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  await resizableHandle.hover()
  await capture(page, testInfo, 'resizable--trading-dark--compact--hover--1280x800')

  // Resizable handle focus-visible
  await openProbe(page, 'resizable', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  await keyboardFocus(page, resizableHandle)
  expect(await resizableHandle.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
  await capture(page, testInfo, 'resizable--trading-dark--compact--focus-visible--1280x800')

  // Resizable active drag
  await openProbe(page, 'resizable', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  const handleBox = await resizableHandle.boundingBox()
  if (handleBox === null) throw new Error('missing resize handle')
  await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2)
  await page.mouse.down()
  await page.mouse.move(handleBox.x + 40, handleBox.y + handleBox.height / 2, { steps: 10 })
  await capture(page, testInfo, 'resizable--trading-dark--compact--active--1280x800')
  await page.mouse.up()
})

const PHASE7_COMPONENTS = [
  { key: 'alert', densityApplies: false, extraStates: ['info'] },
  { key: 'toast', densityApplies: true, extraStates: ['open'] },
  { key: 'progress', densityApplies: false, extraStates: ['indeterminate'] },
  { key: 'spinner', densityApplies: false, extraStates: [] as string[] },
  { key: 'skeleton', densityApplies: false, extraStates: [] as string[] },
  { key: 'empty-state', densityApplies: false, extraStates: [] as string[] },
  { key: 'badge', densityApplies: true, extraStates: [] as string[] },
  { key: 'avatar', densityApplies: false, extraStates: [] as string[] },
  { key: 'card', densityApplies: false, extraStates: [] as string[] },
  { key: 'kbd', densityApplies: false, extraStates: [] as string[] },
  { key: 'separator', densityApplies: false, extraStates: [] as string[] },
  { key: 'description-list', densityApplies: false, extraStates: [] as string[] },
  { key: 'breadcrumb', densityApplies: false, extraStates: [] as string[] },
  { key: 'pagination', densityApplies: true, extraStates: ['first'] },
]

test('captures the Phase 7 grid and state sweep', async ({ page }, testInfo) => {
  test.setTimeout(300_000)
  const project = testInfo.project.name
  if (project === 'vite-react') {
    for (const component of PHASE7_COMPONENTS) {
      await openProbe(page, component.key, 'trading-dark', 'compact', 'default')
      await capture(page, testInfo, `${component.key}--trading-dark--compact--default--1280x800`)
    }
    return
  }
  const fixture = FIXTURE_SETTINGS[project]
  if (fixture !== undefined) {
    for (const component of PHASE7_COMPONENTS) {
      await openProbe(page, component.key, fixture.theme, fixture.density, 'default')
      await capture(
        page,
        testInfo,
        `${component.key}--${fixture.theme}--${fixture.density}--default--1280x800`,
      )
    }
    return
  }
  test.skip(project !== 'visual-theme', 'Phase 7 matrix runs on visual-theme')
  const themes = PROJECT_THEMES['visual-theme'] ?? []
  for (const component of PHASE7_COMPONENTS) {
    const densities = component.densityApplies ? DENSITIES : ['compact']
    for (const theme of themes) {
      for (const density of densities) {
        await openProbe(page, component.key, theme, density, 'default')
        await capture(page, testInfo, `${component.key}--${theme}--${density}--default--1280x800`)
      }
    }
    for (const state of component.extraStates) {
      await openProbe(page, component.key, 'trading-dark', 'compact', state)
      await capture(page, testInfo, `${component.key}--trading-dark--compact--${state}--1280x800`)
    }
  }

  // Pagination and Breadcrumb interactive states.
  await openProbe(page, 'pagination', 'trading-dark', 'compact', 'default')
  const pageLink = page.locator('.xui-pagination-link').nth(1)
  await page.mouse.move(1, 1)
  await pageLink.hover()
  await capture(page, testInfo, 'pagination--trading-dark--compact--hover--1280x800')
  await openProbe(page, 'pagination', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  await keyboardFocus(page, pageLink)
  expect(await pageLink.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
  await capture(page, testInfo, 'pagination--trading-dark--compact--focus-visible--1280x800')
  await openProbe(page, 'pagination', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  const pageBox = await pageLink.boundingBox()
  if (pageBox !== null) {
    await page.mouse.move(pageBox.x + pageBox.width / 2, pageBox.y + pageBox.height / 2)
    await page.mouse.down()
    await capture(page, testInfo, 'pagination--trading-dark--compact--active--1280x800')
    await page.mouse.up()
  }

  await openProbe(page, 'breadcrumb', 'trading-dark', 'compact', 'default')
  const breadcrumbLink = page.locator('.xui-breadcrumb-link').first()
  await page.mouse.move(1, 1)
  await breadcrumbLink.hover()
  await capture(page, testInfo, 'breadcrumb--trading-dark--compact--hover--1280x800')
  await openProbe(page, 'breadcrumb', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  await keyboardFocus(page, breadcrumbLink)
  expect(await breadcrumbLink.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
  await capture(page, testInfo, 'breadcrumb--trading-dark--compact--focus-visible--1280x800')

  await openProbe(page, 'toast', 'trading-dark', 'compact', 'open')
  const toastClose = page.locator('.xui-toast-close')
  await keyboardFocus(page, toastClose)
  expect(await toastClose.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
  await capture(page, testInfo, 'toast--trading-dark--compact--close-focus-visible--1280x800')
})
