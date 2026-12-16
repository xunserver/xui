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
    await page.setViewportSize({ width: 1440, height: 900 })
    await openDocs(page)
    const scene = page.getByTestId('p3-workbench')
    await scene.scrollIntoViewIfNeeded()

    await expect(scene.getByTestId('p3w-nav-panel')).toBeVisible()
    await expect(scene.getByTestId('p3w-main-panel')).toBeVisible()
    await expect(scene.getByTestId('p3w-detail-panel')).toBeVisible()
    await expect(scene.getByTestId('p3w-result-count')).toHaveText('53')
    await expect(scene.locator('[data-testid^="p3w-row-"]')).toHaveCount(10)

    const sceneBox = await scene.boundingBox()
    const navBox = await scene.getByTestId('p3w-nav-panel').boundingBox()
    const mainBox = await scene.getByTestId('p3w-main-panel').boundingBox()
    const detailBox = await scene.getByTestId('p3w-detail-panel').boundingBox()
    const topBox = await scene.locator('.p3w-top').boundingBox()
    if (sceneBox === null || navBox === null || mainBox === null || detailBox === null || topBox === null) {
      throw new Error('scene A layout boxes are missing')
    }
    expect(sceneBox.width).toBeGreaterThan(1150)
    expect(navBox.width).toBeGreaterThanOrEqual(216)
    expect(navBox.width).toBeLessThanOrEqual(224)
    expect(mainBox.width).toBeGreaterThan(600)
    expect(detailBox.width).toBeGreaterThanOrEqual(316)
    expect(detailBox.width).toBeLessThanOrEqual(324)
    expect(topBox.height).toBe(40)

    const tableScroll = await scene.getByTestId('p3w-table-scroll').evaluate((element) => ({
      scrollWidth: element.scrollWidth,
      clientWidth: element.clientWidth,
    }))
    expect(tableScroll.scrollWidth).toBeLessThanOrEqual(tableScroll.clientWidth + 1)
    await expect(scene.getByTestId('p3w-row-STR-001')).toContainText('STR-001-8F3A9C1E7B2D4F6A8C0E2B4D6F8A0C2E')
    await expect(scene.locator('th').filter({ hasText: '价格' })).toBeVisible()

    await scene.getByTestId('p3w-row-STR-003').getByRole('button').click()
    await expect(scene.getByTestId('p3w-detail-name')).toHaveText('Spread Monitor')
    await expect(scene.getByTestId('p3w-detail-status')).toHaveText('失败')

    await scene.getByTestId('p3w-copy').click()
    await expect(scene.getByTestId('p3w-status')).toContainText('STR-003')
  })

  test('scene D exposes the four section entries and localized tool notes', async ({ page }) => {
    await openDocs(page)
    const nav = page.getByTestId('p3-section-nav')
    await expect(nav).toBeVisible()
    for (const href of ['#navigation', '#desktop', '#data', '#display', '#workbench']) {
      await expect(nav.locator(`a[href="${href}"]`)).toHaveCount(1)
    }
    const tools = page.getByTestId('p3-tools-compat')
    await expect(tools).toBeVisible()
    await expect(tools).toContainText('LocaleProvider')
    await expect(tools).toContainText('VisuallyHidden')
    const navigationText = await page.locator('#navigation').innerText()
    expect(navigationText).not.toContain('All strategies.')
    expect(navigationText).not.toContain('Summary')

    const multiple = page.getByTestId('p3-scene-b-multiple')
    await multiple.scrollIntoViewIfNeeded()
    await expect(multiple.locator('.x-accordion-trigger[aria-expanded="true"]')).toHaveCount(2)
    await multiple.getByRole('button', { name: '执行' }).click()
    await expect(multiple.locator('.x-accordion-trigger[aria-expanded="true"]')).toHaveCount(1)
    await expect(multiple.getByRole('button', { name: '权限' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  test('scene A stays inside the docs main area across wide screens and densities', async ({
    page,
  }) => {
    for (const width of [1440, 1500, 1600, 1920, 2560] as const) {
      for (const density of ['compact', 'default', 'comfortable'] as const) {
        await test.step(`${width} ${density}`, async () => {
          await page.setViewportSize({ width, height: 900 })
          await openDocs(page, { density })
          const scene = page.getByTestId('p3-workbench')
          await scene.scrollIntoViewIfNeeded()
          const sceneBox = await scene.boundingBox()
          const mainBox = await page.locator('.docs-main').boundingBox()
          if (sceneBox === null || mainBox === null) throw new Error('missing scene/main box')
          await expect(page.locator('.docs-sidebar')).toHaveCount(0)
          expect(sceneBox.x).toBeGreaterThanOrEqual(mainBox.x - 1)
          expect(sceneBox.x + sceneBox.width).toBeLessThanOrEqual(mainBox.x + mainBox.width + 1)
          expect(sceneBox.x + sceneBox.width).toBeLessThanOrEqual(width)
          await expectNoPageOverflow(page)
          if (width === 1440) {
            const tableScroll = await scene
              .getByTestId('p3w-table-scroll')
              .evaluate((element) => ({
                scrollWidth: element.scrollWidth,
                clientWidth: element.clientWidth,
              }))
            expect(
              tableScroll.scrollWidth,
              `${density} table fits the desktop column`,
            ).toBeLessThanOrEqual(tableScroll.clientWidth + 1)
          }
        })
      }
    }
  })

  test('scene A theme and density controls stay in sync with the docs header', async ({ page }) => {
    await openDocs(page)
    const scene = page.getByTestId('p3-workbench')
    await scene.scrollIntoViewIfNeeded()
    const themeToggle = scene.getByTestId('p3w-theme-toggle')
    const densityToggle = scene.getByTestId('p3w-density-toggle')
    const headerTheme = page.getByTestId('docs-theme-toggle')
    const headerDensity = page.getByTestId('docs-density-toggle')

    await themeToggle.click()
    await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
    await expect(themeToggle).toHaveAttribute('aria-pressed', 'true')
    await expect(headerTheme).toHaveAttribute('aria-pressed', 'true')
    await expect(themeToggle).toHaveText('深色主题')
    await expect(headerTheme).toContainText('深色主题')

    await headerTheme.click()
    await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-dark')
    await expect(themeToggle).toHaveAttribute('aria-pressed', 'false')
    await expect(headerTheme).toHaveAttribute('aria-pressed', 'false')

    await headerDensity.click()
    await expect(page.locator('html')).toHaveAttribute('data-x-density', 'comfortable')
    await expect(densityToggle).toHaveText('密度：宽松')
    await expect(headerDensity).toContainText('密度：宽松')

    await densityToggle.click()
    await expect(page.locator('html')).toHaveAttribute('data-x-density', 'compact')
    await expect(headerDensity).toContainText('密度：紧凑')
    await expect(densityToggle).toHaveText('密度：紧凑')

    await openDocs(page, { lang: 'en' })
    const englishScene = page.getByTestId('p3-workbench')
    await englishScene.scrollIntoViewIfNeeded()
    await expect(englishScene.getByTestId('p3w-theme-toggle')).toHaveText('Light theme')
    await expect(englishScene.getByTestId('p3w-density-toggle')).toHaveText(
      'Density: Default',
    )
  })

  test('scene A footer totals align with quantity and amount in both view states', async ({
    page,
  }) => {
    await openDocs(page)
    const scene = page.getByTestId('p3-workbench')
    await scene.scrollIntoViewIfNeeded()
    const headers = scene.locator('.p3w-table thead th')
    const footerCells = scene.locator('.p3w-table tfoot td')
    const centerInside = async (headerIndex: number, cellIndex: number) => {
      const header = await headers.nth(headerIndex).boundingBox()
      const cell = await footerCells.nth(cellIndex).boundingBox()
      if (header === null || cell === null) throw new Error('missing footer boxes')
      const center = cell.x + cell.width / 2
      expect(center).toBeGreaterThanOrEqual(header.x - 1)
      expect(center).toBeLessThanOrEqual(header.x + header.width + 1)
    }
    await expect(headers).toHaveCount(7)
    await centerInside(3, 1)
    await centerInside(5, 3)
    await centerInside(6, 4)

    await scene.getByTestId('p3w-view-trigger').click()
    await page.getByTestId('p3w-view-price').click()
    await page.keyboard.press('Escape')
    await expect(headers).toHaveCount(6)
    await expect(footerCells).toHaveCount(4)
    await centerInside(3, 1)
    await centerInside(4, 2)
    await centerInside(5, 3)
  })

  test('scene A and B menus operate with keyboard focus return', async ({ page }) => {
    await openDocs(page)
    const scene = page.getByTestId('p3-workbench')
    await scene.scrollIntoViewIfNeeded()

    await scene.getByTestId('p3w-filter-trigger').click()
    await expect(page.getByTestId('p3w-filter-menu')).toBeVisible()
    await page.getByTestId('p3w-filter-running').click()
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('p3w-filter-menu')).toHaveCount(0)
    await expect(scene.getByTestId('p3w-result-count')).not.toHaveText('53')
    await expect(scene.getByTestId('p3w-filter-trigger')).toBeFocused()

    await scene.getByTestId('p3w-view-trigger').click()
    await expect(page.getByTestId('p3w-view-menu')).toBeVisible()
    await page.getByTestId('p3w-view-price').click()
    await page.keyboard.press('Escape')
    await expect(scene.locator('th').filter({ hasText: '价格' })).toHaveCount(0)

    await scene.getByTestId('p3w-more-trigger').click()
    await expect(page.getByTestId('p3w-more-menu')).toBeVisible()
    await page.getByTestId('p3w-more-refresh').click()
    await expect(page.getByTestId('p3w-more-menu')).toHaveCount(0)
    await expect(scene.getByTestId('p3w-status')).toHaveText('列表已刷新')

    await scene.getByTestId('p3w-more-trigger').click()
    const countBeforeDuplicate = Number(await scene.getByTestId('p3w-result-count').textContent())
    await page.getByTestId('p3w-more-duplicate').click()
    await expect(scene.getByTestId('p3w-result-count')).toHaveText(
      String(countBeforeDuplicate + 1),
    )
    await expect(scene.getByTestId('p3w-status')).toContainText('已复制策略')
    await scene.getByTestId('p3w-more-trigger').click()
    await page.getByTestId('p3w-more-archive').click()
    await expect(scene.getByTestId('p3w-detail-status')).toHaveText('已归档')
    await expect(scene.getByTestId('p3w-status')).toContainText('已归档')

    const sceneB = page.getByTestId('p3-scene-b')
    await sceneB.scrollIntoViewIfNeeded()
    await sceneB.getByTestId('p3-scene-b-more').click()
    await expect(page.getByTestId('p3-scene-b-more-menu')).toBeVisible()
    await page.getByTestId('p3-scene-b-menu-duplicate').click()
    await expect(page.getByTestId('p3-scene-b-more-menu')).toHaveCount(0)
    await expect(sceneB.getByTestId('p3-scene-b-more')).toBeFocused()
    await expect(sceneB.getByTestId('p3-scene-b-feedback')).toContainText('设置已复制')
    await expect(sceneB.getByTestId('p3-scene-b-alert')).toHaveCount(0)
    await expect(sceneB.getByTestId('p3-scene-b-copy-state')).toHaveText('草稿副本')
    await expect(sceneB.getByTestId('p3-scene-b-status')).toHaveText('运行中')
    await sceneB.getByTestId('p3-scene-b-more').click()
    await page.getByTestId('p3-scene-b-menu-archive').click()
    await expect(sceneB.getByTestId('p3-scene-b-feedback')).toContainText('策略已归档')
    await expect(sceneB.getByTestId('p3-scene-b-feedback')).not.toContainText('归档视图')
    await expect(sceneB.getByTestId('p3-scene-b-status')).toHaveText('已归档')
    await expect(sceneB.getByTestId('p3-scene-b-detail-status')).toHaveText('已归档')
    await sceneB.getByTestId('p3-scene-b-more').click()
    await page.getByTestId('p3-scene-b-menu-duplicate').click()
    await expect(sceneB.getByTestId('p3-scene-b-feedback')).toContainText('设置已复制')
    await expect(sceneB.getByTestId('p3-scene-b-status')).toHaveText('已归档')
    await sceneB.getByTestId('p3-scene-b-more').click()
    await page.getByTestId('p3-scene-b-menu-save').click()
    await expect(sceneB.getByTestId('p3-scene-b-feedback')).toHaveCount(0)
    await expect(sceneB.getByTestId('p3-scene-b-alert')).toBeVisible()
    await expect(sceneB.getByTestId('p3-scene-b-more')).toBeFocused()

    await openDocs(page, { lang: 'en' })
    const englishSceneB = page.getByTestId('p3-scene-b')
    await englishSceneB.scrollIntoViewIfNeeded()
    await englishSceneB.getByTestId('p3-scene-b-more').click()
    await page.getByTestId('p3-scene-b-menu-duplicate').click()
    await expect(englishSceneB.getByTestId('p3-scene-b-feedback')).toContainText(
      'Settings duplicated as a draft copy.',
    )
    await expect(englishSceneB.getByTestId('p3-scene-b-copy-state')).toHaveText('Draft copy')
    await englishSceneB.getByTestId('p3-scene-b-more').click()
    await page.getByTestId('p3-scene-b-menu-archive').click()
    await expect(englishSceneB.getByTestId('p3-scene-b-feedback')).toContainText(
      'Strategy archived.',
    )
    await expect(englishSceneB.getByTestId('p3-scene-b-status')).toHaveText('Archived')
    await englishSceneB.getByTestId('p3-scene-b-save').click()
    await expect(englishSceneB.getByTestId('p3-scene-b-feedback')).toHaveCount(0)
    await expect(englishSceneB.getByTestId('p3-scene-b-alert')).toBeVisible()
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
    const trigger = scene.getByTestId('p3w-advanced-filter')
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
        await page.mouse.move(1, 1)
        const scene = page.getByTestId('p3-workbench')
        await scene.scrollIntoViewIfNeeded()

        const breadcrumbLink = scene.locator('.x-breadcrumb-link').first()
        expect(await computedColor(breadcrumbLink)).toBe(
          await tokenColor(page, '--x-muted-foreground'),
        )
        await breadcrumbLink.hover()
        expect(await computedColor(breadcrumbLink)).toBe(await tokenColor(page, '--x-foreground'))
        await page.mouse.move(1, 1)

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

test.describe('P3 docs style isolation', () => {
  test('published component typography wins over docs element rules', async ({ page }) => {
    await openDocs(page)
    const card = page.getByTestId('p3-card-stats')
    const cardStyle = await card.locator('.x-card-title').evaluate((element) => {
      const style = getComputedStyle(element)
      return [style.fontSize, style.marginTop, style.marginBottom]
    })
    expect(cardStyle).toEqual(['15px', '0px', '0px'])
    expect(
      await card.locator('.x-card-description').evaluate((element) => {
        const style = getComputedStyle(element)
        return [style.marginTop, style.marginBottom]
      }),
    ).toEqual(['0px', '0px'])

    const scene = page.getByTestId('p3-workbench')
    await scene.scrollIntoViewIfNeeded()
    expect(
      await scene.locator('.x-breadcrumb-list').evaluate((element) => getComputedStyle(element).marginBottom),
    ).toBe('0px')
    expect(
      await scene.locator('.x-pagination-list').evaluate((element) => getComputedStyle(element).marginBottom),
    ).toBe('0px')
    const accordion = page.getByTestId('p3-nav-states').locator('.x-accordion').first()
    await page.getByTestId('p3-nav-states').scrollIntoViewIfNeeded()
    const accordionHeader = accordion.locator('.x-accordion-header').first()
    expect(
      await accordionHeader.evaluate((element) => {
        const style = getComputedStyle(element)
        return [style.marginTop, style.marginBottom]
      }),
    ).toEqual(['0px', '0px'])

    await page.getByTestId('p3-state-empty').click()
    const emptyTitle = page.getByTestId('p3-data-empty').locator('.x-empty-state-title')
    expect(
      await emptyTitle.evaluate((element) => {
        const style = getComputedStyle(element)
        return [style.fontSize, style.marginTop, style.marginBottom]
      }),
    ).toEqual(['15px', '0px', '0px'])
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
