import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

async function setPreferences(
  page: Page,
  theme: string,
  density: string,
  lang: string,
): Promise<void> {
  await page.addInitScript(
    ({ theme, density, lang }) => {
      localStorage.setItem('x-docs-theme', theme)
      localStorage.setItem('x-docs-density', density)
      localStorage.setItem('x-docs-lang', lang)
    },
    { theme, density, lang },
  )
}

async function openDocs(
  page: Page,
  { theme = 'trading-dark', density = 'default', lang = 'zh' } = {},
): Promise<void> {
  await setPreferences(page, theme, density, lang)
  await page.goto(lang === 'zh' ? '/design-system/' : '/en/design-system/')
  await expect(page.getByTestId('design-system-page')).toBeVisible()
}

async function tokenColor(page: Page, token: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement('span')
    probe.style.color = `var(${name})`
    document.body.append(probe)
    const color = getComputedStyle(probe).color
    probe.remove()
    return color
  }, token)
}

async function computedColor(locator: Locator): Promise<string> {
  return locator.evaluate((element) => getComputedStyle(element).color)
}

async function expectNoPageOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1)
}

test.describe('P3 workbench: scene A', () => {
  test('renders three live columns, 53 records, and updates details from the table', async ({
    page,
  }) => {
    await openDocs(page)
    const scene = page.getByTestId('p3-workbench')
    await scene.scrollIntoViewIfNeeded()

    await expect(scene.getByTestId('p3w-nav-panel')).toBeVisible()
    await expect(scene.getByTestId('p3w-main-panel')).toBeVisible()
    await expect(scene.getByTestId('p3w-detail-panel')).toBeVisible()
    await expect(scene.getByTestId('p3w-result-count')).toHaveText('53')
    await expect(scene.locator('[data-testid^="p3w-row-"]')).toHaveCount(10)

    await scene.getByTestId('p3w-view-STR-003').click()
    await expect(scene.getByTestId('p3w-detail-name')).toHaveText('Spread Monitor')
    await expect(scene.getByTestId('p3w-detail-status')).toHaveText('失败')

    await scene.getByTestId('p3w-copy').click()
    await expect(scene.getByTestId('p3w-status')).toContainText('STR-003')
  })

  test('tabs filter the records and pagination keeps the first and last page reachable', async ({
    page,
  }) => {
    await openDocs(page)
    const scene = page.getByTestId('p3-workbench')
    await scene.scrollIntoViewIfNeeded()

    await scene.getByTestId('p3w-pagination').getByRole('button', { name: '2', exact: true }).click()
    await expect(scene.getByTestId('p3w-row-STR-011')).toBeVisible()

    await scene.getByRole('tab', { name: '运行中' }).click()
    const runningCount = Number(await scene.getByTestId('p3w-result-count').textContent())
    expect(runningCount).toBeGreaterThan(0)
    expect(runningCount).toBeLessThan(53)
    await expect(scene.getByTestId('p3w-status')).toHaveCount(1)

    await scene.getByTestId('p3w-nav-archived').click()
    await expect(scene.getByTestId('p3w-result-count')).toHaveText('4')
    await expect(scene.locator('[data-testid^="p3w-row-"]')).toHaveCount(4)
  })

  test('the real resizable handle widens the navigation column without page overflow', async ({
    page,
  }) => {
    await openDocs(page)
    const scene = page.getByTestId('p3-workbench')
    await scene.scrollIntoViewIfNeeded()
    const nav = scene.getByTestId('p3w-nav-panel')
    const handle = scene.getByTestId('p3w-handle-nav')
    const before = await nav.boundingBox()
    const grip = await handle.boundingBox()
    if (before === null || grip === null) throw new Error('scene A resizable boxes are missing')

    await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2)
    await page.mouse.down()
    await page.mouse.move(grip.x + grip.width / 2 + 70, grip.y + grip.height / 2, { steps: 8 })
    await page.mouse.up()

    const after = await nav.boundingBox()
    if (after === null) throw new Error('navigation pane disappeared after resize')
    expect(after.width).toBeGreaterThan(before.width + 30)
    await expectNoPageOverflow(page)
  })

  test('scenes B, C, and D are assembled on both language routes', async ({ page }) => {
    for (const lang of ['zh', 'en'] as const) {
      await test.step(lang, async () => {
        await openDocs(page, { lang })
        for (const id of ['navigation', 'desktop', 'data', 'display', 'workbench']) {
          await expect(page.locator(`#${id}`), `${lang} #${id}`).toBeVisible()
        }
        await expect(page.getByTestId('p3-scene-b')).toBeVisible()
        await expect(page.getByTestId('p3-data-showcase')).toBeVisible()
        await expect(page.getByTestId('p3-display-showcase')).toBeVisible()
        await expect(page.getByTestId('p3-workbench')).toBeVisible()
        await expectNoPageOverflow(page)
      })
    }
  })

  test('narrow viewports keep scene A inside its own horizontal scroller', async ({ page }) => {
    for (const width of [390, 320] as const) {
      await test.step(`${width}px`, async () => {
        await setPreferences(page, 'trading-dark', 'default', 'zh')
        await page.setViewportSize({ width, height: 844 })
        await page.goto('/design-system/')
        await expect(page.getByTestId('p3-workbench')).toBeVisible()
        await expectNoPageOverflow(page)
        const scroller = await page.getByTestId('p3-workbench').locator('.p3w-scroll').evaluate(
          (element) => ({
            scrollWidth: element.scrollWidth,
            clientWidth: element.clientWidth,
            overflowX: getComputedStyle(element).overflowX,
          }),
        )
        expect(scroller.overflowX).toBe('auto')
        expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth)
      })
    }
  })

  test('reduced motion opens the scene A filter without a transition', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openDocs(page)
    const scene = page.getByTestId('p3-workbench')
    await scene.scrollIntoViewIfNeeded()
    const trigger = scene.getByRole('button', { name: '筛选' })
    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const duration = await trigger
      .locator('.x-collapsible-indicator')
      .evaluate((element) => getComputedStyle(element).transitionDuration)
    expect(duration).toBe('0s')
  })
})

test.describe('P3 docs link ink', () => {  test('breadcrumb and toolbar links keep published colors in both themes', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const theme of ['trading-dark', 'trading-light'] as const) {
      await test.step(theme, async () => {
        await openDocs(page, { theme })
        const scene = page.getByTestId('p3-workbench')
        await scene.scrollIntoViewIfNeeded()

        const breadcrumbLink = scene.locator('.x-breadcrumb-link').first()
        expect(await computedColor(breadcrumbLink)).toBe(
          await tokenColor(page, '--x-muted-foreground'),
        )
        await breadcrumbLink.hover()
        expect(await computedColor(breadcrumbLink)).toBe(await tokenColor(page, '--x-foreground'))

        const toolbarLink = scene.locator('.x-toolbar-link').first()
        expect(await computedColor(toolbarLink)).toBe(await tokenColor(page, '--x-foreground'))

        const docsInk = await page.evaluate(() => {
          const probe = document.createElement('a')
          probe.href = '#docs-ink-probe'
          probe.textContent = 'docs link'
          document.body.append(probe)
          const color = getComputedStyle(probe).color
          probe.remove()
          return color
        })
        expect(docsInk).toBe(await tokenColor(page, '--x-info'))
      })
    }
  })
})

test.describe('P3 accessibility', () => {
  test('the assembled P3 sections have no axe violations in both themes', async ({ page }) => {
    for (const theme of ['trading-dark', 'trading-light'] as const) {
      await test.step(theme, async () => {
        await openDocs(page, { theme })
        const results = await new AxeBuilder({ page })
          .include('#navigation')
          .include('#desktop')
          .include('#data')
          .include('#display')
          .include('#workbench')
          // A gallery repeats Breadcrumb/Pagination/Accordion examples; their
          // default landmark labels are identical by design. All other rules
          // still run on the assembled sections.
          .disableRules(['landmark-unique'])
          .analyze()
        expect(results.violations).toEqual([])
      })
    }
  })
})
