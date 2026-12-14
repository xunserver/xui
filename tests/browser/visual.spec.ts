import { readFileSync } from 'node:fs'
import { expect, test, type Locator, type Page, type TestInfo } from '@playwright/test'

/*
 * Phase 5 captures the documented default/closed and open states. Hover,
 * focus-visible, and active sweeps are asserted by the behavior specs; they
 * are not part of the committed evidence set until Phase 8 baselines.
 */
const requireBaselines = process.env.X_VISUAL_BASELINES === '1'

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
  button, input, select, textarea { font: inherit; }
  :root, [data-x-theme] {
    --x-font-sans: 'XUI Visual Sans', sans-serif;
    --x-font-mono: 'XUI Visual Mono', monospace;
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

async function capture(
  page: Page,
  testInfo: TestInfo,
  name: string,
  target?: Locator,
): Promise<void> {
  await page.evaluate(() => document.fonts.ready)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const path = testInfo.outputPath('visual-evidence', `${name}.png`)
  const shot = target ?? page
  if (target !== undefined) {
    await target.waitFor()
    await target.evaluate((element) => element.scrollIntoView({ block: 'center', inline: 'center' }))
    await target.screenshot({ path, animations: 'disabled', caret: 'hide' })
  } else {
    await page.screenshot({ path, fullPage: false, animations: 'disabled', caret: 'hide' })
  }
  if (requireBaselines) {
    await expect(shot).toHaveScreenshot(`${name}.png`)
    return
  }
  const buffer =
    target !== undefined
      ? await target.screenshot({ animations: 'disabled', caret: 'hide' })
      : await page.screenshot({ animations: 'disabled', caret: 'hide' })
  expect(buffer.byteLength).toBeGreaterThan(100)
}

async function openProbe(
  page: Page,
  component: string,
  theme: string,
  density: string,
  state: string,
): Promise<void> {
  await page.setViewportSize({ width: 1280, height: 1000 })
  const params = new URLSearchParams({ component, theme, density, state })
  await page.goto(`/?${params.toString()}`)
  await page.addStyleTag({ content: deterministicFontCss })
  await page
    .locator('[data-testid="phase5-probe"], [data-testid="phase6-probe"], [data-testid="phase7-probe"]')
    .first()
    .waitFor()
  // Next production streams the CSS chunk; wait until an XUI rule is parsed so
  // an element screenshot cannot capture an unstyled floating surface.
  await page.waitForFunction(
    () =>
      getComputedStyle(document.documentElement).getPropertyValue('--x-gray-900').trim().length > 0 &&
      Array.from(document.styleSheets).some((sheet) => {
        try {
          return Array.from(sheet.cssRules).some((rule) => rule.cssText.includes('.x-tooltip-content'))
        } catch {
          return false
        }
      }),
  )
}

const PHASE5_PORTAL_OPEN = new Set([
  'tooltip',
  'dropdown-menu',
  'context-menu',
  'alert-dialog',
  'drawer',
])

function phaseTarget(page: Page, phase: 'phase5' | 'phase6' | 'phase7'): Locator {
  return page.getByTestId(`${phase}-probe`)
}

function overlayTarget(page: Page, key: string): Locator {
  switch (key) {
    case 'tooltip':
      return page.getByRole('tooltip')
    case 'dropdown-menu':
    case 'context-menu':
      return page.getByRole('menu')
    case 'alert-dialog':
      return page.getByRole('alertdialog')
    case 'drawer':
      return page.getByRole('dialog')
    default:
      return phaseTarget(page, 'phase5')
  }
}

function phase5Target(page: Page, component: ComponentSpec, probeState: string): Locator {
  return PHASE5_PORTAL_OPEN.has(component.key) && probeState === component.openProbe
    ? overlayTarget(page, component.key)
    : phaseTarget(page, 'phase5')
}

function phase7Target(
  page: Page,
  component: { key: string; extraStates: string[] },
  probeState: string,
): Locator {
  return component.key === 'toast' && probeState === 'open'
    ? page.locator('.x-toast')
    : phaseTarget(page, 'phase7')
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
        `${component.key}--trading-dark--compact--${component.defaultState}`,
        phase5Target(page, component, component.defaultProbe),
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
          `${component.key}--${fixture.theme}--${fixture.density}--${state === 'open' ? 'open' : component.defaultState}`,
          phase5Target(page, component, probeState),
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
          `${component.key}--${theme}--${density}--${component.defaultState}`,
          phaseTarget(page, 'phase5'),
        )
      }
    }
    await openProbe(page, component.key, 'trading-dark', 'compact', component.openProbe)
    await capture(
      page,
      testInfo,
      `${component.key}--trading-dark--compact--open`,
      phase5Target(page, component, component.openProbe),
    )
  }
})

test('captures the tier C contrast pairs', async ({ page }, testInfo) => {
  test.setTimeout(180_000)
  const project = testInfo.project.name
  test.skip(project !== 'visual-theme', `tier C contrast pair runs on visual-theme`)
  for (const component of COMPONENTS) {
    await openProbe(page, component.key, 'trading-light', 'default', component.openProbe)
    await capture(
      page,
      testInfo,
      `${component.key}--trading-light--default--open`,
      phase5Target(page, component, component.openProbe),
    )
    await openProbe(page, component.key, 'company', 'comfortable', component.openProbe)
    await capture(
      page,
      testInfo,
      `${component.key}--company--comfortable--open`,
      phase5Target(page, component, component.openProbe),
    )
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
    for (const component of PHASE6_COMPONENTS) {
      await openProbe(page, component.key, 'trading-dark', 'compact', 'default')
      await capture(
        page,
        testInfo,
        `${component.key}--trading-dark--compact--default`,
        phaseTarget(page, 'phase6'),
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
        `${component.key}--${fixture.theme}--${fixture.density}--default`,
        phaseTarget(page, 'phase6'),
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
        await capture(
          page,
          testInfo,
          `${component.key}--${theme}--${density}--default`,
          phaseTarget(page, 'phase6'),
        )
      }
    }
    for (const state of component.extraStates) {
      await openProbe(page, component.key, 'trading-dark', 'compact', state)
      if (component.key === 'date-picker' && state === 'focus-visible') {
        const segment = page.locator('[data-testid="p7-date-picker"] [role="spinbutton"]').first()
        await page.mouse.click(1, 1)
        for (let index = 0; index < 80; index += 1) {
          await page.keyboard.press('Tab')
          if (await segment.evaluate((element) => element === document.activeElement)) break
        }
        expect(await segment.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
      }
      if (component.key === 'date-picker' && state === 'invalid') {
        const field = page.locator('[data-testid="p7-date-picker"] .x-date-picker')
        const colors = await field.evaluate((element) => {
          const scope = element.closest('[data-x-theme]')
          const probe = document.createElement('div')
          probe.style.borderColor = 'var(--x-danger)'
          ;(scope ?? document.body).appendChild(probe)
          const danger = getComputedStyle(probe).borderColor
          probe.remove()
          return { actual: getComputedStyle(element).borderColor, danger }
        })
        expect(colors.actual).toBe(colors.danger)
      }
      if (component.key === 'calendar' && state === 'focus-visible') {
        const target = page.locator('[data-testid="p7-calendar"] [role="gridcell"][tabindex="0"]')
        await page.mouse.click(1, 1)
        for (let index = 0; index < 80; index += 1) {
          await page.keyboard.press('Tab')
          if (await target.evaluate((element) => element === document.activeElement)) break
        }
        expect(await target.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
      }
      await capture(
        page,
        testInfo,
        `${component.key}--trading-dark--compact--${state}`,
        phaseTarget(page, 'phase6'),
      )
    }
  }
})

async function keyboardFocus(page: Page, target: Locator): Promise<void> {
  await page.mouse.click(1, 1)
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

test('captures control states', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'control states run on vite-react')
  await page.goto('/')
  await page.addStyleTag({ content: deterministicFontCss })
  await page.getByTestId('button-default').waitFor()

  const primary = page.getByTestId('button-primary')
  await capture(page, testInfo, 'button--primary--default', primary)

  const secondary = page.getByTestId('button-default')
  await page.mouse.move(1, 1)
  await secondary.hover()
  await capture(page, testInfo, 'button--secondary--hover', secondary)

  await capture(page, testInfo, 'button--loading', page.getByTestId('button-loading'))

  const input = page.getByTestId('field-input')
  await capture(page, testInfo, 'input--invalid', input)
  await keyboardFocus(page, input)
  expect(await input.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
  await page.addStyleTag({ content: '[data-testid="field-root"] { padding: 8px; }' })
  await capture(page, testInfo, 'input--focus-visible', page.getByTestId('field-root'))

  const checkbox = page.getByTestId('checkbox')
  await capture(page, testInfo, 'checkbox--mixed', checkbox)
  await checkbox.click()
  await capture(page, testInfo, 'checkbox--checked', checkbox)

  await capture(page, testInfo, 'switch--checked', page.getByTestId('switch'))

  const select = page.getByTestId('select-trigger')
  await capture(page, testInfo, 'select--closed', select)
  await select.click()
  const listbox = page.getByRole('listbox')
  await expect(listbox).toBeVisible()
  await capture(page, testInfo, 'select--open', listbox)
  await page.keyboard.press('Escape')

  await page.getByTestId('dialog-trigger').click()
  const dialog = page.getByRole('dialog', { name: 'Settings' })
  await expect(dialog).toBeVisible()
  await capture(page, testInfo, 'dialog--open', dialog)
  await page.keyboard.press('Escape')
})

test('captures the Phase 6 state matrix', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'visual-theme', 'Phase 6 state matrix runs on visual-theme')
  test.setTimeout(180_000)

  const toolbar = page.getByTestId('p6-toolbar')
  const toolbarItem = toolbar.locator('.x-toolbar-item').first()
  const table = page.getByTestId('p6-table')
  const resizable = page.getByTestId('p6-resizable')
  const resizableHandle = page.getByTestId('p6-resizable-handle')

  await openProbe(page, 'toolbar', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  await toolbarItem.hover()
  await capture(page, testInfo, 'toolbar--trading-dark--compact--hover', toolbar)

  await openProbe(page, 'toolbar', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  await keyboardFocus(page, toolbarItem)
  expect(await toolbarItem.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
  const focusRing = await toolbarItem.evaluate((element) => {
    const style = getComputedStyle(element)
    return { width: style.outlineWidth, style: style.outlineStyle, offset: style.outlineOffset }
  })
  expect(focusRing).toEqual({ width: '2px', style: 'solid', offset: '2px' })
  await capture(
    page,
    testInfo,
    'toolbar--trading-dark--compact--focus-visible',
    toolbar,
  )

  await openProbe(page, 'toolbar', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  const itemBox = await toolbarItem.boundingBox()
  if (itemBox === null) throw new Error('missing toolbar item')
  await page.mouse.move(itemBox.x + itemBox.width / 2, itemBox.y + itemBox.height / 2)
  await page.mouse.down()
  await capture(page, testInfo, 'toolbar--trading-dark--compact--active', toolbar)
  await page.mouse.up()

  await openProbe(page, 'toolbar', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  const disabledItem = toolbar.locator('.x-toolbar-item[data-disabled]').first()
  await disabledItem.hover()
  const disabledStyle = await disabledItem.evaluate((element) => {
    const style = getComputedStyle(element)
    return { opacity: style.opacity, cursor: style.cursor }
  })
  expect(disabledStyle).toEqual({ opacity: '0.75', cursor: 'not-allowed' })
  await capture(page, testInfo, 'toolbar--trading-dark--compact--disabled', disabledItem)

  await openProbe(page, 'toolbar', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  const loadingItem = toolbar.locator('.x-toolbar-item[data-loading]').first()
  await loadingItem.hover()
  await capture(page, testInfo, 'toolbar--trading-dark--compact--loading', loadingItem)

  await openProbe(page, 'table', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  await page.locator('.x-table-body .x-table-row').first().hover()
  await capture(page, testInfo, 'table--trading-dark--compact--hover', table)

  await openProbe(page, 'resizable', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  await resizableHandle.hover()
  await capture(page, testInfo, 'resizable--trading-dark--compact--hover', resizable)

  await openProbe(page, 'resizable', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  await keyboardFocus(page, resizableHandle)
  expect(await resizableHandle.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
  await capture(
    page,
    testInfo,
    'resizable--trading-dark--compact--focus-visible',
    resizable,
  )

  await openProbe(page, 'resizable', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  const handleBox = await resizableHandle.boundingBox()
  if (handleBox === null) throw new Error('missing resize handle')
  await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2)
  await page.mouse.down()
  await page.mouse.move(handleBox.x + 40, handleBox.y + handleBox.height / 2, { steps: 10 })
  await capture(page, testInfo, 'resizable--trading-dark--compact--active', resizable)
  await page.mouse.up()
})

const PHASE7_COMPONENTS = [
  { key: 'date-picker', densityApplies: true, extraStates: ['open', 'empty', 'invalid', 'focus-visible', 'disabled'] },
  { key: 'calendar', densityApplies: true, extraStates: ['today', 'focus-visible', 'disabled', 'minmax'] },
  { key: 'locale', densityApplies: true, extraStates: [] as string[] },
  { key: 'alert', densityApplies: false, extraStates: ['info'] },
  { key: 'toast', densityApplies: false, extraStates: [] as string[] },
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
      if (component.key === 'calendar') {
        const selected = page.locator('[data-selected]')
        const today = page.locator('[data-today]')
        expect(await selected.count()).toBeGreaterThan(0)
        expect(await today.count()).toBeGreaterThan(0)
        expect(await selected.first().evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe(
          await today.first().evaluate((element) => getComputedStyle(element).backgroundColor),
        )
      }
      if (component.key === 'locale') {
        await expect(page.getByTestId('p7-locale')).toContainText('de-DE')
        await expect(page.getByTestId('p7-locale')).toContainText('en')
      }
      await capture(
        page,
        testInfo,
        `${component.key}--trading-dark--compact--default`,
        phaseTarget(page, 'phase7'),
      )
    }
    return
  }
  const fixture = FIXTURE_SETTINGS[project]
  if (fixture !== undefined) {
    for (const component of PHASE7_COMPONENTS) {
      await openProbe(page, component.key, fixture.theme, fixture.density, 'default')
      if (component.key === 'calendar') {
        const selected = page.locator('[data-selected]')
        const today = page.locator('[data-today]')
        expect(await selected.count()).toBeGreaterThan(0)
        expect(await today.count()).toBeGreaterThan(0)
        expect(await selected.first().evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe(
          await today.first().evaluate((element) => getComputedStyle(element).backgroundColor),
        )
      }
      if (component.key === 'locale') {
        await expect(page.getByTestId('p7-locale')).toContainText('de-DE')
        await expect(page.getByTestId('p7-locale')).toContainText('en')
      }
      await capture(
        page,
        testInfo,
        `${component.key}--${fixture.theme}--${fixture.density}--default`,
        phaseTarget(page, 'phase7'),
      )
    }
    return
  }
  test.skip(project !== 'visual-theme', 'Phase 7 matrix runs on visual-theme')
  const themes = PROJECT_THEMES['visual-theme'] ?? []
  for (const component of PHASE7_COMPONENTS) {
    const densities = component.densityApplies ? DENSITIES : ['compact']
    const matrixState = component.key === 'toast' ? 'open' : 'default'
    for (const theme of themes) {
      for (const density of densities) {
        await openProbe(page, component.key, theme, density, matrixState)
        if (component.key === 'locale') {
          await expect(page.getByTestId('p7-locale')).toContainText('de-DE')
          await expect(page.getByTestId('p7-locale')).toContainText('en')
        }
        await capture(
          page,
          testInfo,
          `${component.key}--${theme}--${density}--${matrixState}`,
          phase7Target(page, component, matrixState),
        )
      }
    }
    for (const state of component.extraStates) {
      await openProbe(page, component.key, 'trading-dark', 'compact', state)
      if (component.key === 'date-picker' && state === 'focus-visible') {
        const segment = page.locator('[data-testid="p7-date-picker"] [role="spinbutton"]').first()
        await page.mouse.click(1, 1)
        for (let index = 0; index < 80; index += 1) {
          await page.keyboard.press('Tab')
          if (await segment.evaluate((element) => element === document.activeElement)) break
        }
        expect(await segment.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
      }
      if (component.key === 'date-picker' && state === 'invalid') {
        const field = page.locator('[data-testid="p7-date-picker"] .x-date-picker')
        const colors = await field.evaluate((element) => {
          const scope = element.closest('[data-x-theme]')
          const probe = document.createElement('div')
          probe.style.borderColor = 'var(--x-danger)'
          ;(scope ?? document.body).appendChild(probe)
          const danger = getComputedStyle(probe).borderColor
          probe.remove()
          return { actual: getComputedStyle(element).borderColor, danger }
        })
        expect(colors.actual).toBe(colors.danger)
      }
      if (component.key === 'calendar' && state === 'focus-visible') {
        const target = page.locator('[data-testid="p7-calendar"] [role="gridcell"][tabindex="0"]')
        await page.mouse.click(1, 1)
        for (let index = 0; index < 80; index += 1) {
          await page.keyboard.press('Tab')
          if (await target.evaluate((element) => element === document.activeElement)) break
        }
        expect(await target.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
      }
      await capture(
        page,
        testInfo,
        `${component.key}--trading-dark--compact--${state}`,
        component.key === 'date-picker' && state === 'open'
          ? undefined
          : phase7Target(page, component, state),
      )
    }
  }

  const pagination = page.getByTestId('p7-pagination')
  await openProbe(page, 'pagination', 'trading-dark', 'compact', 'default')
  const pageLink = page.locator('.x-pagination-link').nth(1)
  await page.mouse.move(1, 1)
  await pageLink.hover()
  await capture(page, testInfo, 'pagination--trading-dark--compact--hover', pagination)
  await openProbe(page, 'pagination', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  await keyboardFocus(page, pageLink)
  expect(await pageLink.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
  await capture(
    page,
    testInfo,
    'pagination--trading-dark--compact--focus-visible',
    pagination,
  )
  await openProbe(page, 'pagination', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  const activeBox = await pageLink.boundingBox()
  if (activeBox !== null) {
    await page.mouse.move(activeBox.x + activeBox.width / 2, activeBox.y + activeBox.height / 2)
    await page.mouse.down()
    await capture(
      page,
      testInfo,
      'pagination--trading-dark--compact--active',
      pagination,
    )
    await page.mouse.up()
  }

  const breadcrumb = page.getByTestId('p7-breadcrumb')
  await openProbe(page, 'breadcrumb', 'trading-dark', 'compact', 'default')
  const breadcrumbLink = page.locator('.x-breadcrumb-link').first()
  await page.mouse.move(1, 1)
  await breadcrumbLink.hover()
  await capture(page, testInfo, 'breadcrumb--trading-dark--compact--hover', breadcrumb)
  await openProbe(page, 'breadcrumb', 'trading-dark', 'compact', 'default')
  await page.mouse.move(1, 1)
  await keyboardFocus(page, breadcrumbLink)
  expect(await breadcrumbLink.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
  await capture(
    page,
    testInfo,
    'breadcrumb--trading-dark--compact--focus-visible',
    breadcrumb,
  )

  await openProbe(page, 'toast', 'trading-dark', 'compact', 'open')
  const toast = page.locator('.x-toast')
  const toastClose = page.locator('.x-toast-close')
  await keyboardFocus(page, toastClose)
  expect(await toastClose.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
  await capture(page, testInfo, 'toast--trading-dark--compact--close-focus-visible', toast)
})

test('D10 no-reset consumers keep border-box P3 row metrics', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'company-theme', 'company fixture has no global reset')
  await openProbe(page, 'panel', 'company', 'compact', 'default')
  const header = page.locator('.x-panel-header')
  expect(await header.evaluate((element) => getComputedStyle(element).boxSizing)).toBe('border-box')
  expect((await header.boundingBox())?.height).toBe(36)
  await openProbe(page, 'tabs', 'company', 'compact', 'default')
  const list = page.locator('.x-tabs-list')
  expect(await list.evaluate((element) => getComputedStyle(element).boxSizing)).toBe('border-box')
  expect((await list.boundingBox())?.height).toBe(32)
})
