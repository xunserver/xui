import { readFileSync } from 'node:fs'
import path from 'node:path'
import { expect, test, type Page } from '@playwright/test'

const root = process.cwd()
const manifest = JSON.parse(
  readFileSync(path.join(root, 'apps/docs/src/generated/manifest.json'), 'utf8'),
) as {
  components: Array<{
    slug: string
    docs: string
    docsEn: string
    examples: Array<{ id: string; publishedPath: string }>
  }>
}

const CATEGORY_ANCHORS = [
  ['actions', 'controls'],
  ['forms', 'p1-components'],
  ['overlay', 'overlays'],
  ['feedback', 'p2-feedback'],
  ['navigation', 'navigation'],
  ['desktop', 'desktop'],
  ['display', 'display'],
  ['data', 'data'],
  ['data-grid', 'grid'],
] as const

const OLD_ANCHORS = [
  'foundations',
  'controls',
  'p1-components',
  'compositions',
  'overlays',
  'p2-menus',
  'p2-overlays',
  'p2-feedback',
  'p2-notifications',
  'p2-workspace',
  'navigation',
  'desktop',
  'data',
  'display',
  'grid',
  'grid-stress',
  'tools',
  'workbench',
] as const

const SAMPLES = [
  ['button', 'button'],
  ['input', 'input'],
  ['select', 'select'],
  ['tabs', 'tabs'],
  ['dialog', 'dialog'],
  ['popover', 'popover'],
  ['dropdown', 'dropdown-menu'],
  ['table', 'table'],
  ['datagrid', 'data-grid'],
  ['progress', 'progress'],
  ['toast', 'toast'],
] as const

async function setPreferences(
  page: Page,
  theme: 'trading-dark' | 'trading-light' | string = 'trading-dark',
  density: 'compact' | 'default' | 'comfortable' | string = 'default',
) {
  await page.addInitScript(
    ({ theme: nextTheme, density: nextDensity }) => {
      window.localStorage.setItem('x-docs-theme', nextTheme)
      window.localStorage.setItem('x-docs-density', nextDensity)
    },
    { theme, density },
  )
}

async function openPlayground(
  page: Page,
  lang: 'zh' | 'en' = 'zh',
  prefs: { theme?: string; density?: string } = {},
) {
  await setPreferences(page, prefs.theme ?? 'trading-dark', prefs.density ?? 'default')
  await page.goto(lang === 'zh' ? '/design-system/' : '/en/design-system/')
  await expect(page.getByTestId('design-system-page')).toHaveCount(1)
  await expect(page.getByTestId('playground-controls')).toBeVisible()
}

async function headerBottom(page: Page): Promise<number> {
  return page.locator('.docs-header').evaluate((element) => element.getBoundingClientRect().bottom)
}

async function expectTargetBelowHeader(page: Page, id: string) {
  await expect
    .poll(
      async () =>
        page.evaluate((targetId) => {
          const header = document.querySelector('.docs-header')
          const target = document.getElementById(targetId)
          if (!(header instanceof HTMLElement) || !(target instanceof HTMLElement)) return false
          const headerBottomValue = header.getBoundingClientRect().bottom
          const targetTop = target.getBoundingClientRect().top
          if (targetTop < headerBottomValue - 1) return false
          const atBottom =
            window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
          return targetTop <= headerBottomValue + 120 || atBottom
        }, id),
      { timeout: 5000, message: `#${id} should sit below the sticky header` },
    )
    .toBe(true)
}

async function expectNoHorizontalOverflow(page: Page, label: string) {
  const widths = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }))
  expect(widths.scroll, `${label}: horizontal overflow`).toBeLessThanOrEqual(widths.client + 1)
}

function sampleDocPaths(component: (typeof manifest.components)[number], lang: 'zh' | 'en') {
  return {
    docs: lang === 'zh' ? component.docs : component.docsEn,
    source: `/${component.examples[0]!.publishedPath}`,
  }
}

test.describe('B03 playground navigation and controls', () => {
  test('nine-category navigation follows F01 anchors and every old/new anchor target clears the sticky header', async ({
    page,
  }) => {
    await openPlayground(page)
    const nav = page.getByTestId('p3-section-nav')
    await expect(nav).toBeVisible()
    const categoryLinks = await nav
      .locator('a[data-x-category]')
      .evaluateAll((anchors) =>
        anchors.map((anchor) => ({
          category: (anchor as HTMLElement).dataset.xCategory,
          href: anchor.getAttribute('href'),
          testId: anchor.getAttribute('data-testid'),
        })),
      )
    expect(categoryLinks.map((link) => link.category)).toEqual(
      CATEGORY_ANCHORS.map(([category]) => category),
    )
    for (const [category, anchor] of CATEGORY_ANCHORS) {
      const link = categoryLinks.find((candidate) => candidate.category === category)
      expect(link?.href, category).toBe(`#${anchor}`)
      expect(link?.testId, category).toBe(`playground-category-${category}`)
      await expect(page.locator(`#${anchor}`)).toHaveCount(1)
      const target = page.locator(`#${anchor}`)
      await target.scrollIntoViewIfNeeded()
      await expect(target).toBeVisible()
    }
    for (const [href] of [
      ['#navigation'],
      ['#desktop'],
      ['#data'],
      ['#display'],
      ['#workbench'],
    ] as const) {
      await expect(nav.locator(`a[href="${href}"]`)).toHaveCount(1)
    }
    await expect(page.getByTestId('playground-category-actions')).toHaveAttribute(
      'href',
      '#controls',
    )
    await page.getByTestId('playground-category-actions').click()
    await expect(page).toHaveURL(/#controls$/)
    await expectTargetBelowHeader(page, 'controls')

    for (const anchor of OLD_ANCHORS) {
      await page.goto(`/design-system/#${anchor}`)
      await expect(page.locator(`#${anchor}`), `#${anchor} exists`).toHaveCount(1)
      await expectTargetBelowHeader(page, anchor)
    }

    const terminal = page.getByTestId('b03-terminal-link')
    await expect(terminal).toHaveAttribute('href', '/live-demo/')
    await expect(page.getByTestId('b03-full-terminal-link')).toHaveAttribute('href', '/demo/')
    await page.goto('/en/design-system/')
    await expect(page.getByTestId('b03-terminal-link')).toHaveAttribute('href', '/en/live-demo/')
    const enCategories = await page
      .getByTestId('p3-section-nav')
      .locator('a[data-x-category]')
      .evaluateAll((anchors) =>
        anchors.map((anchor) => (anchor as HTMLElement).dataset.xCategory),
      )
    expect(enCategories).toEqual(CATEGORY_ANCHORS.map(([category]) => category))
    // The route stays under the single design-system entry.
    await expect(page.locator('.docs-header a[href="/en/design-system/"]')).toHaveCount(1)
  })

  test('local theme, density, and width controls change real previews without writing site preferences, and Reset restores them', async ({
    page,
  }) => {
    await openPlayground(page, 'zh', { theme: 'trading-dark', density: 'default' })
    const stage = page.getByTestId('playground-stage')
    const html = page.locator('html')
    const labStage = page.getByTestId('playground-lab-stage')
    const button = page.locator('[data-testid="b03-sample-button"] [data-testid="b03-button-preview"]')

    await expect(html).toHaveAttribute('data-x-theme', 'trading-dark')
    await expect(html).toHaveAttribute('data-x-density', 'default')
    await expect(stage).not.toHaveAttribute('data-x-theme', /.*/)
    await expect(stage).not.toHaveAttribute('data-x-density', /.*/)
    const darkSurface = await page
      .getByTestId('b03-sample-button')
      .evaluate((element) => getComputedStyle(element).backgroundColor)
    expect((await button.boundingBox())!.height).toBe(32)

    await page.getByTestId('b03-theme-light').click()
    await expect(stage).toHaveAttribute('data-x-theme', 'trading-light')
    await expect(stage).toHaveAttribute('data-x-local-theme', 'trading-light')
    await expect(html).toHaveAttribute('data-x-theme', 'trading-dark')
    await expect(page.getByTestId('b03-theme-light')).toHaveAttribute('aria-pressed', 'true')
    expect(await page.evaluate(() => localStorage.getItem('x-docs-theme'))).toBe('trading-dark')
    expect(
      await page
        .getByTestId('b03-sample-button')
        .evaluate((element) => getComputedStyle(element).backgroundColor),
    ).not.toBe(darkSurface)
    await expect(page.getByTestId('playground-scope-status')).toContainText('trading-light')

    await page.getByTestId('b03-density-compact').click()
    await expect(stage).toHaveAttribute('data-x-density', 'compact')
    await expect(html).toHaveAttribute('data-x-density', 'default')
    expect(await page.evaluate(() => localStorage.getItem('x-docs-density'))).toBe('default')
    expect((await button.boundingBox())!.height).toBe(28)
    await page.getByTestId('b03-density-comfortable').click()
    expect((await button.boundingBox())!.height).toBe(36)

    // Global switches change the shell but do not overwrite an explicit local scope.
    await page.getByTestId('docs-theme-toggle').click()
    await expect(html).toHaveAttribute('data-x-theme', 'trading-light')
    await expect(stage).toHaveAttribute('data-x-theme', 'trading-light')
    await page.getByTestId('docs-theme-toggle').click()
    await expect(html).toHaveAttribute('data-x-theme', 'trading-dark')
    await expect(stage).toHaveAttribute('data-x-theme', 'trading-light')
    await page.getByTestId('docs-density-toggle').click()
    await expect(html).toHaveAttribute('data-x-density', 'comfortable')
    await expect(stage).toHaveAttribute('data-x-density', 'comfortable')

    // Local density is independent of the site density toggle.
    await page.getByTestId('b03-density-compact').click()
    await expect(stage).toHaveAttribute('data-x-density', 'compact')
    await expect(html).toHaveAttribute('data-x-density', 'comfortable')

    // Lab preview width is a site preview layout, clearly labeled, not device emulation.
    await expect(page.getByTestId('b03-width-note')).toBeVisible()
    const fullBox = await labStage.boundingBox()
    expect(fullBox).not.toBeNull()
    await page.getByTestId('b03-width-320').click()
    await expect(labStage).toHaveAttribute('data-x-width', '320')
    expect((await labStage.boundingBox())!.width).toBeLessThanOrEqual(320 + 1)
    await expectNoHorizontalOverflow(page, 'width 320 preview')
    await page.getByTestId('b03-width-480').click()
    await expect(labStage).toHaveAttribute('data-x-width', '480')
    expect((await labStage.boundingBox())!.width).toBeLessThanOrEqual(480 + 1)
    await page.getByTestId('b03-width-full').click()
    await expect(labStage).toHaveAttribute('data-x-width', 'full')
    expect((await labStage.boundingBox())!.width).toBeGreaterThan(320)
    expect((await labStage.boundingBox())!.width).toBeGreaterThanOrEqual(fullBox!.width - 1)

    await page.getByTestId('b03-reset').click()
    await expect(stage).not.toHaveAttribute('data-x-theme', /.*/)
    await expect(stage).not.toHaveAttribute('data-x-density', /.*/)
    await expect(labStage).toHaveAttribute('data-x-width', 'full')
    // Reset returns to following the site preference (comfortable at this point).
    await expect(html).toHaveAttribute('data-x-density', 'comfortable')
    expect((await button.boundingBox())!.height).toBe(36)
  })

  test('buttons and inputs reflect real props and the Button config code matches the rendered element', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await openPlayground(page)
    const button = page.getByTestId('b03-button-preview')
    const code = page.getByTestId('b03-button-code').locator('code')
    await expect(button).toHaveAttribute('data-variant', 'primary')
    await expect(button).toHaveAttribute('data-size', 'md')
    await expect(code).toContainText("import { Button } from '@xunserver/xui'")
    await expect(code).toContainText('<Button variant="primary" size="md">')

    await page.getByTestId('b03-button-variant-danger').click()
    await page.getByTestId('b03-button-size-lg').click()
    await page.getByTestId('b03-button-disabled').click()
    await page.getByTestId('b03-button-loading').click()
    await expect(button).toHaveAttribute('data-variant', 'danger')
    await expect(button).toHaveAttribute('data-size', 'lg')
    await expect(button).toBeDisabled()
    await expect(button).toHaveAttribute('data-loading', '')
    await expect(button).toHaveAttribute('aria-busy', 'true')
    const selectedCode = await code.innerText()
    expect(selectedCode).toContain('variant="danger"')
    expect(selectedCode).toContain('size="lg"')
    expect(selectedCode).toMatch(/<Button[^>]*\sdisabled[\s>]/)
    expect(selectedCode).toMatch(/<Button[^>]*\sloading[\s>]/)
    expect(selectedCode).not.toContain('variant="primary"')
    expect(selectedCode).not.toContain('size="md"')

    const input = page.getByTestId('b03-input-preview')
    await expect(input).not.toHaveAttribute('aria-invalid', 'true')
    await expect(input).toBeEnabled()
    await expect(input).not.toHaveAttribute('readonly', /.*/)
    await page.getByTestId('b03-input-invalid').click()
    await page.getByTestId('b03-input-disabled').click()
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toBeDisabled()
    await page.getByTestId('b03-input-disabled').click()
    await page.getByTestId('b03-input-readonly').click()
    await expect(input).toHaveAttribute('readonly', '')
    await expect(input).toBeEnabled()
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toHaveValue('AAPL')

    // The new composition is a standalone showcase file imported with Vite raw.
    const details = page.getByTestId('b03-button-raw-source-details')
    await details.locator('summary').click()
    const rawSource = page.getByTestId('b03-button-raw-source-pre').locator('code')
    await expect(rawSource).toContainText("import { Button } from '@xunserver/xui'")
    await expect(rawSource).toContainText('useState')
    await expect(rawSource).toContainText('variant')
    await expect(await rawSource.innerText()).not.toMatch(/[一-鿿]/)
    await page.getByTestId('b03-button-raw-source-copy').click()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      "import { Button } from '@xunserver/xui'",
    )
  })

  test('Select, Tabs manual/auto, and the Select Enter keyboard path use real props', async ({
    page,
  }) => {
    await openPlayground(page)
    const trigger = page.getByTestId('b03-select-preview')
    await expect(trigger).toContainText('NASDAQ')
    await page.getByTestId('b03-select-value-nyse').click()
    await expect(trigger).toContainText('NYSE')
    await page.getByTestId('b03-select-value-arca').click()
    await expect(trigger).toContainText('ARCA')
    await page.getByTestId('b03-select-value-nasdaq').click()
    await expect(trigger).toContainText('NASDAQ')

    // #64: Enter opens, ArrowDown moves highlight without changing the checked value,
    // Escape closes and restores focus, then Enter confirms a new value.
    await trigger.focus()
    await page.keyboard.press('Enter')
    const listbox = page.getByRole('listbox')
    await expect(listbox).toBeVisible()
    const checked = listbox.locator('[data-state="checked"]')
    await expect(checked).toContainText('NASDAQ')
    await page.keyboard.press('ArrowDown')
    await expect(listbox.locator('[data-highlighted]')).toHaveCount(1)
    await expect(listbox.locator('[data-highlighted]')).not.toContainText('NASDAQ')
    await expect(checked).toContainText('NASDAQ')
    await expect(checked).toHaveAttribute('data-state', 'checked')
    await page.keyboard.press('Escape')
    await expect(listbox).toBeHidden()
    await expect(trigger).toBeFocused()
    await expect(trigger).toContainText('NASDAQ')
    await page.waitForTimeout(200)
    await page.keyboard.press('Enter')
    await expect(listbox).toBeVisible()
    await expect(listbox.locator('[data-highlighted]')).toHaveCount(1)
    await page.waitForTimeout(150)
    await page.keyboard.press('ArrowDown')
    await expect(listbox.locator('[data-highlighted]')).not.toContainText('NASDAQ')
    await page.keyboard.press('Enter')
    await expect(listbox).toBeHidden()
    await expect(trigger).toContainText('NYSE')

    const tabs = page.getByTestId('b03-tabs-preview')
    const overview = page.getByTestId('b03-tabs-trigger-overview')
    const orders = page.getByTestId('b03-tabs-trigger-orders')
    const ordersPanel = page.getByTestId('b03-tabs-panel-orders')
    await expect(page.getByTestId('b03-tabs-mode-automatic')).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(overview).toHaveAttribute('aria-selected', 'true')
    await page.getByTestId('b03-tabs-mode-manual').click()
    await expect(page.getByTestId('b03-tabs-mode-manual')).toHaveAttribute('aria-pressed', 'true')
    await overview.focus()
    await page.keyboard.press('ArrowRight')
    await expect(orders).toBeFocused()
    await expect(overview).toHaveAttribute('aria-selected', 'true')
    await expect(ordersPanel).toBeHidden()
    await page.keyboard.press('Enter')
    await expect(orders).toHaveAttribute('aria-selected', 'true')
    await expect(ordersPanel).toBeVisible()
    await page.getByTestId('b03-tabs-mode-automatic').click()
    await orders.focus()
    await page.keyboard.press('ArrowRight')
    const settings = page.getByTestId('b03-tabs-trigger-settings')
    await expect(settings).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByTestId('b03-tabs-panel-settings')).toBeVisible()
    await expect(tabs).toBeVisible()
  })

  test('Dialog, Popover, and Dropdown open from real controls and close with Escape', async ({
    page,
  }) => {
    await openPlayground(page)
    const dialogTrigger = page.getByTestId('b03-dialog-trigger')
    await dialogTrigger.click()
    const dialog = page.getByTestId('b03-dialog-content')
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText('编辑策略')
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(dialogTrigger).toBeFocused()

    const popoverTrigger = page.getByTestId('b03-popover-trigger')
    await popoverTrigger.click()
    const popover = page.getByTestId('b03-popover-content')
    await expect(popover).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(popover).toBeHidden()
    await expect(popoverTrigger).toBeFocused()

    const dropdownTrigger = page.getByTestId('b03-dropdown-trigger')
    await dropdownTrigger.click()
    const menu = page.getByTestId('b03-dropdown-menu')
    await expect(menu).toBeVisible()
    await expect(menu.getByRole('menuitem').first()).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(dropdownTrigger).toBeFocused()
  })

  test('Table and DataGrid selection/data controls are deterministic and fixed row height survives density', async ({
    page,
  }) => {
    await openPlayground(page)
    const table = page.getByTestId('b03-table-preview')
    await expect(table.locator('tbody tr')).toHaveCount(3)
    await page.getByTestId('b03-table-data-failed').click()
    await expect(table.locator('tbody tr')).toHaveCount(1)
    await expect(page.getByTestId('b03-table-selection')).toContainText('0')
    await page.getByTestId('b03-table-data-all').click()
    await expect(table.locator('tbody tr')).toHaveCount(3)
    await page.getByTestId('b03-table-select-aapl').click()
    await expect(page.getByTestId('b03-table-selection')).toContainText('1')
    await page.getByTestId('b03-table-select-aapl').click()
    await expect(page.getByTestId('b03-table-selection')).toContainText('0')

    const grid = page.getByTestId('b03-grid-preview')
    await expect(grid).toHaveAttribute('data-selection-mode', 'multiple')
    await expect(grid.locator('.x-data-grid-row')).toHaveCount(8)
    await page.getByTestId('b03-grid-selection-single').click()
    await expect(grid).toHaveAttribute('data-selection-mode', 'single')
    await page.getByTestId('b03-grid-select-first').click()
    await expect(grid.locator('[role="row"][aria-selected="true"]')).toHaveCount(1)
    await expect(page.getByTestId('b03-grid-status')).toContainText('1')
    await page.getByTestId('b03-grid-clear-selection').click()
    await expect(grid.locator('[role="row"][aria-selected="true"]')).toHaveCount(0)
    await page.getByTestId('b03-grid-data-empty').click()
    await expect(grid.locator('.x-data-grid-row')).toHaveCount(0)
    await expect(page.getByTestId('b03-grid-empty')).toBeVisible()
    await page.getByTestId('b03-grid-data-all').click()
    await expect(grid.locator('.x-data-grid-row')).toHaveCount(8)
    await page.getByTestId('b03-grid-selection-none').click()
    await expect(grid).toHaveAttribute('data-selection-mode', 'none')

    const row = grid.locator('.x-data-grid-row').first()
    expect((await row.boundingBox())!.height).toBe(28)
    await page.getByTestId('b03-density-comfortable').click()
    expect((await row.boundingBox())!.height).toBe(28)
    await page.getByTestId('b03-density-compact').click()
    expect((await row.boundingBox())!.height).toBe(28)
  })

  test('Progress values, Toast tones, and page Reset restore initial state', async ({ page }) => {
    await openPlayground(page)
    const progress = page.getByTestId('b03-progress-preview')
    await expect(progress).toHaveAttribute('value', '60')
    await page.getByTestId('b03-progress-input').fill('3')
    await expect(progress).toHaveAttribute('value', '3')
    await page.getByTestId('b03-progress-indeterminate').click()
    await expect(progress).toHaveAttribute('data-state', 'indeterminate')
    await expect(progress).not.toHaveAttribute('value', /.*/)
    await page.getByTestId('b03-progress-indeterminate').click()
    await page.getByTestId('b03-progress-input').fill('60')
    await expect(progress).toHaveAttribute('value', '60')

    for (const tone of ['neutral', 'info', 'success', 'warning', 'danger'] as const) {
      await page.getByTestId(`b03-toast-tone-${tone}`).click()
      await expect(page.getByTestId(`b03-toast-tone-${tone}`)).toHaveAttribute(
        'aria-pressed',
        'true',
      )
      await page.getByTestId('b03-toast-show').click()
      await expect(page.locator(`.x-toast[data-tone="${tone}"]`)).toHaveCount(1)
    }
    await expect(page.locator('.x-toast')).toHaveCount(5)

    // Reset should clear both the control bar scope and every lab sample.
    await page.getByTestId('b03-button-variant-outline').click()
    await page.getByTestId('b03-button-size-sm').click()
    await page.getByTestId('b03-input-disabled').click()
    await page.getByTestId('b03-select-value-arca').click()
    await page.getByTestId('b03-tabs-mode-manual').click()
    await page.getByTestId('b03-grid-data-empty').click()
    await page.getByTestId('b03-theme-light').click()
    await page.getByTestId('b03-density-compact').click()
    await page.getByTestId('b03-width-320').click()
    await page.getByTestId('b03-reset').click()

    await expect(page.getByTestId('b03-button-preview')).toHaveAttribute('data-variant', 'primary')
    await expect(page.getByTestId('b03-button-preview')).toHaveAttribute('data-size', 'md')
    await expect(page.getByTestId('b03-input-preview')).toBeEnabled()
    await expect(page.getByTestId('b03-input-preview')).not.toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByTestId('b03-select-preview')).toContainText('NASDAQ')
    await expect(page.getByTestId('b03-tabs-mode-automatic')).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(page.getByTestId('b03-grid-preview').locator('.x-data-grid-row')).toHaveCount(8)
    await expect(page.getByTestId('b03-progress-preview')).toHaveAttribute('value', '60')
    await expect(page.getByTestId('playground-stage')).not.toHaveAttribute('data-x-theme', /.*/)
    await expect(page.getByTestId('playground-stage')).not.toHaveAttribute(
      'data-x-density',
      /.*/,
    )
    await expect(page.getByTestId('playground-lab-stage')).toHaveAttribute('data-x-width', 'full')
    await expect(page.locator('.x-toast')).toHaveCount(0)
  })

  test('same-screen dark/light scopes stay independent and explain the relationship to site preferences', async ({
    page,
  }) => {
    await openPlayground(page, 'zh', { theme: 'trading-dark', density: 'default' })
    const compare = page.getByTestId('theme-compare')
    await expect(compare).toBeVisible()
    await expect(page.getByTestId('theme-compare-note')).toContainText('全站')
    const dark = page.getByTestId('theme-compare-dark')
    const light = page.getByTestId('theme-compare-light')
    await expect(dark).toHaveAttribute('data-x-theme', 'trading-dark')
    await expect(light).toHaveAttribute('data-x-theme', 'trading-light')
    for (const scope of [dark, light]) {
      await expect(scope.getByTestId('theme-compare-button')).toBeVisible()
      await expect(scope.getByTestId('theme-compare-input')).toBeVisible()
      await expect(scope.getByTestId('theme-compare-progress')).toBeVisible()
    }
    const darkBackground = await dark.evaluate((element) =>
      getComputedStyle(element).getPropertyValue('--x-background').trim(),
    )
    const lightBackground = await light.evaluate((element) =>
      getComputedStyle(element).getPropertyValue('--x-background').trim(),
    )
    expect(darkBackground).not.toBe(lightBackground)
    expect(darkBackground).not.toBe('')
    expect(lightBackground).not.toBe('')

    await page.getByTestId('b03-theme-light').click()
    await page.getByTestId('docs-theme-toggle').click()
    await page.getByTestId('docs-theme-toggle').click()
    await expect(dark).toHaveAttribute('data-x-theme', 'trading-dark')
    await expect(light).toHaveAttribute('data-x-theme', 'trading-light')
    expect(
      await dark.evaluate((element) =>
        getComputedStyle(element).getPropertyValue('--x-background').trim(),
      ),
    ).toBe(darkBackground)
    expect(
      await light.evaluate((element) =>
        getComputedStyle(element).getPropertyValue('--x-background').trim(),
      ),
    ).toBe(lightBackground)
    expect(await page.evaluate(() => localStorage.getItem('x-docs-theme'))).toBe('trading-dark')

    await page.goto('/en/design-system/')
    await expect(page.getByTestId('theme-compare-note')).toContainText('header')
    await expect(page.getByTestId('theme-compare-note')).toContainText('local scope')
  })
})

test.describe('B03 samples, links, runtime, and static resilience', () => {
  for (const lang of ['zh', 'en'] as const) {
    test(`every representative sample links to its docs and real example source (${lang})`, async ({
      page,
    }) => {
      await openPlayground(page, lang)
      for (const [key, slug] of SAMPLES) {
        const component = manifest.components.find((entry) => entry.slug === slug)
        expect(component, slug).toBeDefined()
        const paths = sampleDocPaths(component!, lang)
        const card = page.getByTestId(`b03-sample-${key}`)
        await expect(card, key).toBeVisible()
        const docs = page.getByTestId(`b03-${key}-docs`)
        const source = page.getByTestId(`b03-${key}-source`)
        await expect(docs, `${key} docs`).toHaveAttribute('href', paths.docs)
        await expect(source, `${key} source`).toHaveAttribute('href', paths.source)
        expect(paths.source).toMatch(new RegExp(`^/docs/examples/${slug}/.+\\.tsx$`))
        expect(component!.examples[0]!.publishedPath).toBe(paths.source.slice(1))
      }
    })
  }

  test('mount adds no timers and no large data outside the lazy grid-stress route', async ({ page }) => {
    await setPreferences(page)
    await page.addInitScript(() => {
      const log = { intervals: [] as string[], timeouts: [] as string[] }
      ;(window as unknown as { __b03TimerLog: typeof log }).__b03TimerLog = log
      const nativeInterval = window.setInterval
      window.setInterval = ((...args: Parameters<typeof setInterval>) => {
        log.intervals.push(String(args[0]).slice(0, 80))
        return nativeInterval.apply(window, args)
      }) as typeof setInterval
      const nativeTimeout = window.setTimeout
      window.setTimeout = ((...args: Parameters<typeof setTimeout>) => {
        log.timeouts.push(`${args[1]}:${String(args[0]).slice(0, 60)}`)
        return nativeTimeout.apply(window, args)
      }) as typeof setTimeout
    })
    await page.goto('/design-system/')
    await expect(page.getByTestId('playground-lab')).toBeVisible()
    await page.waitForTimeout(600)
    const result = await page.evaluate(() => {
      const log = (
        window as unknown as { __b03TimerLog: { intervals: string[]; timeouts: string[] } }
      ).__b03TimerLog
      return {
        intervals: log.intervals,
        timeouts: log.timeouts,
        stressGrid: document.querySelectorAll('[data-testid="p4-stress-grid"]').length,
        gridRows: document.querySelectorAll('.x-data-grid-row').length,
      }
    })
    expect(result.intervals).toEqual([])
    expect(result.timeouts).toEqual([])
    expect(result.stressGrid).toBe(0)
    expect(result.gridRows).toBeLessThanOrEqual(32)
  })

  test('no-JavaScript Playground keeps original content, anchors, and native navigation', async ({
    browser,
  }, testInfo) => {
    const baseURL = testInfo.project.use.baseURL
    expect(baseURL).toBeTruthy()
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 1440, height: 900 },
      baseURL,
    })
    const page = await context.newPage()
    try {
      await page.goto('/design-system/')
      await expect(page.getByRole('heading', { level: 1, name: '设计系统' })).toBeVisible()
      await expect(page.getByTestId('p3-section-nav')).toBeVisible()
      expect(
        await page.getByTestId('p3-section-nav').locator('a[data-x-category]').count(),
      ).toBe(CATEGORY_ANCHORS.length)
      for (const anchor of OLD_ANCHORS) {
        await expect(page.locator(`#${anchor}`), `no-js #${anchor}`).toHaveCount(1)
      }
      await expect(page.locator('#p1-components')).toBeVisible()
      await expect(page.getByTestId('p3-workbench')).toBeVisible()
      await expect(page.getByTestId('p3-data-showcase')).toBeVisible()
      await expect(page.locator('.docs-footer')).toBeVisible()
      await expectNoHorizontalOverflow(page, 'no-js design-system')
      await page.locator('#controls').scrollIntoViewIfNeeded()
      await expect(page.locator('#controls')).toBeVisible()
    } finally {
      await context.close()
    }
  })

  test('Playground has no horizontal overflow at 320 and 390 in both languages', async ({
    page,
  }) => {
    for (const lang of ['zh', 'en'] as const) {
      for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 844 })
        await openPlayground(page, lang)
        await expectNoHorizontalOverflow(page, `${lang} ${width}`)
        await page.getByTestId('playground-lab').scrollIntoViewIfNeeded()
        await expectNoHorizontalOverflow(page, `${lang} ${width} lab`)
        await page.getByTestId('b03-width-320').click()
        await expect(page.getByTestId('playground-lab-stage')).toHaveAttribute('data-x-width', '320')
        await expectNoHorizontalOverflow(page, `${lang} ${width} lab width 320`)
      }
    }
  })
})
