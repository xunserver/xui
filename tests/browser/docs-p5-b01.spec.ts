import { readFileSync } from 'node:fs'
import path from 'node:path'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { homeFactsView } from '../../apps/docs/src/pages/brand/home-facts.ts'

const root = process.cwd()
const manifest = JSON.parse(
  readFileSync(path.join(root, 'apps/docs/src/generated/manifest.json'), 'utf8'),
) as {
  releaseStage: string
  themes: string[]
  densities: string[]
  tokens: unknown[]
  core: { package: string; version: string }
  dataGrid: { package: string; version: string; stability: string }
  components: Array<{
    slug: string
    category: string
    package: string
    examples: unknown[]
  }>
}
const packageJson = JSON.parse(
  readFileSync(path.join(root, 'packages/xui/package.json'), 'utf8'),
) as { version: string; exports: Record<string, unknown> }

const expectedCore = manifest.components.filter(
  (component) => component.category !== 'data-grid' && component.package === manifest.core.package,
).length
const expectedThemes = manifest.themes.filter(
  (theme) =>
    theme !== 'company' &&
    theme.startsWith('trading-') &&
    Object.prototype.hasOwnProperty.call(packageJson.exports, `./theme/${theme}.css`),
)

const COPY = {
  zh: {
    title: '为精密交互而设计',
    subtitle: '面向高密度桌面应用的 React UI 基础设施',
    ctaComponents: '浏览组件',
    ctaDemo: '体验交易终端',
    ctaQuickStart: '快速开始',
    save: '保存更改',
    saved: '已在此示例中保存。',
    error: '请输入有效的电子邮箱。',
    email: '电子邮箱',
    strategy2: '动量突破',
    start: '开始模拟',
    pause: '暂停模拟',
    live: '实时更新',
    liveOn: '实时更新已开启。',
    liveOff: '实时更新已关闭。',
  },
  en: {
    title: 'Built for precision.',
    subtitle: 'A refined UI foundation for data-intensive apps.',
    ctaComponents: 'Explore components',
    ctaDemo: 'View live demo',
    ctaQuickStart: 'Quick start',
    save: 'Save changes',
    saved: 'Saved in this demo.',
    error: 'Enter a valid email address.',
    email: 'Email address',
    strategy2: 'Momentum breakout',
    start: 'Start simulation',
    pause: 'Pause simulation',
    live: 'Live updates',
    liveOn: 'Live updates are on.',
    liveOff: 'Live updates are off.',
  },
} as const

async function prepare(
  page: Page,
  preferences: { theme?: string; density?: string } = {},
): Promise<void> {
  const { theme = 'trading-dark', density = 'default' } = preferences
  await page.addInitScript(
    ({ nextTheme, nextDensity }) => {
      window.localStorage.setItem('x-docs-theme', nextTheme)
      window.localStorage.setItem('x-docs-density', nextDensity)
    },
    { nextTheme: theme, nextDensity: density },
  )
}

async function boxOf(locator: Locator) {
  await expect(locator).toBeVisible()
  const box = await locator.boundingBox()
  expect(box).not.toBeNull()
  return box!
}

async function expectNoHorizontalOverflow(page: Page, label: string) {
  const widths = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }))
  expect(widths.scroll, `${label}: horizontal overflow`).toBeLessThanOrEqual(widths.client + 1)
}

test.describe('B01 home hero, workbench, and facts', () => {
  test('1440 and 1280 first screens show nav, title, copy, CTAs, and preview core together', async ({
    page,
  }) => {
    await prepare(page)
    const cases = [
      { path: '/', lang: 'zh' as const },
      { path: '/en/', lang: 'en' as const },
    ]
    for (const entry of cases) {
      const copy = COPY[entry.lang]
      for (const viewport of [
        { width: 1440, height: 900 },
        { width: 1280, height: 800 },
      ]) {
        await page.setViewportSize(viewport)
        await page.goto(entry.path)
        const label = `${entry.path} ${viewport.width}x${viewport.height}`

        const header = await boxOf(page.locator('.docs-header'))
        expect(header.y, label).toBeGreaterThanOrEqual(-1)
        await expect(page.locator('.x-site-topnav')).toBeVisible()
        await expect(page.getByTestId('header-components')).toBeVisible()
        await expect(page.locator('.docs-sidebar')).toHaveCount(0)

        const h1 = await boxOf(page.getByRole('heading', { level: 1 }))
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(copy.title)
        expect(h1.y, label).toBeGreaterThanOrEqual(header.y + header.height - 1)
        expect(h1.y + h1.height, label).toBeLessThanOrEqual(viewport.height)

        const subtitle = page.locator('.x-home-subtitle')
        await expect(subtitle).toHaveText(copy.subtitle)
        expect((await boxOf(subtitle)).y + (await boxOf(subtitle)).height, label).toBeLessThanOrEqual(
          viewport.height,
        )
        const lede = page.locator('.x-home-lede')
        await expect(lede).toBeVisible()
        expect((await boxOf(lede)).y + (await boxOf(lede)).height, label).toBeLessThanOrEqual(
          viewport.height,
        )

        for (const testId of [
          'home-cta-components',
          'home-cta-demo',
          'home-cta-quickstart',
        ] as const) {
          const box = await boxOf(page.getByTestId(testId))
          expect(box.x, `${label} ${testId}`).toBeGreaterThanOrEqual(0)
          expect(box.x + box.width, `${label} ${testId}`).toBeLessThanOrEqual(viewport.width + 1)
          expect(box.y + box.height, `${label} ${testId}`).toBeLessThanOrEqual(viewport.height)
        }

        const frame = await boxOf(page.getByTestId('home-preview-frame'))
        expect(frame.width, `${label} preview width`).toBeGreaterThanOrEqual(1000)
        expect(frame.width, `${label} preview width`).toBeLessThanOrEqual(1130)
        expect(frame.height, `${label} preview height`).toBeGreaterThanOrEqual(400)
        expect(frame.height, `${label} preview height`).toBeLessThanOrEqual(480)
        const visiblePreview = Math.max(
          0,
          Math.min(frame.y + frame.height, viewport.height) - Math.max(frame.y, 0),
        )
        expect(visiblePreview, `${label} visible preview`).toBeGreaterThanOrEqual(
          viewport.width === 1440 ? 380 : 280,
        )
        await expect(page.getByTestId('home-workbench-bar')).toBeVisible()
        await expect(page.getByTestId('home-row-STR-01')).toBeVisible()
        await expect(page.getByTestId('home-tab-overview')).toBeVisible()
        const firstRow = await boxOf(page.getByTestId('home-row-STR-01'))
        expect(firstRow.y + firstRow.height, `${label} first row in viewport`).toBeLessThanOrEqual(
          viewport.height,
        )
      }
    }
  })

  test('390px single column keeps all CTAs unclipped and stacks the workbench', async ({
    page,
  }) => {
    await prepare(page)
    for (const path of ['/', '/en/'] as const) {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.goto(path)
      await expect(page.locator('.docs-sidebar')).toHaveCount(0)
      for (const testId of [
        'home-cta-components',
        'home-cta-demo',
        'home-cta-quickstart',
      ] as const) {
        const box = await boxOf(page.getByTestId(testId))
        expect(box.x, `${path} ${testId}`).toBeGreaterThanOrEqual(0)
        expect(box.x + box.width, `${path} ${testId}`).toBeLessThanOrEqual(390 + 0.5)
        expect(box.height, `${path} ${testId}`).toBeGreaterThanOrEqual(20)
      }
      const nav = await boxOf(page.getByTestId('home-workbench-nav'))
      const list = await boxOf(page.getByTestId('home-workbench-list'))
      const detail = await boxOf(page.getByTestId('home-workbench-detail'))
      expect(nav.y + nav.height, `${path} nav stacks above list`).toBeLessThanOrEqual(list.y + 1)
      expect(list.y + list.height, `${path} list stacks above detail`).toBeLessThanOrEqual(
        detail.y + 1,
      )
      expect(await boxOf(page.getByTestId('home-preview-frame'))).toMatchObject({
        width: expect.any(Number),
      })
      expect((await boxOf(page.getByTestId('home-preview-frame'))).width).toBeLessThanOrEqual(390)
      await expectNoHorizontalOverflow(page, `${path} 390`)
    }
  })

  test('hero CTAs are real same-language links with native new-tab and keyboard behavior', async ({
    page,
  }) => {
    await prepare(page)
    const cases = [
      {
        path: '/',
        hrefs: {
          'home-cta-components': '/components/',
          'home-cta-demo': '/live-demo/',
          'home-cta-quickstart': '#quick-start',
        },
        copy: COPY.zh,
      },
      {
        path: '/en/',
        hrefs: {
          'home-cta-components': '/en/components/',
          'home-cta-demo': '/en/live-demo/',
          'home-cta-quickstart': '#quick-start',
        },
        copy: COPY.en,
      },
    ] as const
    for (const entry of cases) {
      await page.goto(entry.path)
      for (const [testId, href] of Object.entries(entry.hrefs)) {
        const link = page.getByTestId(testId)
        await expect(link).toHaveText(
          testId === 'home-cta-components'
            ? entry.copy.ctaComponents
            : testId === 'home-cta-demo'
              ? entry.copy.ctaDemo
              : entry.copy.ctaQuickStart,
        )
        await expect(link).toHaveAttribute('href', href)
        expect(await link.evaluate((element) => element.tagName)).toBe('A')
        await expect(link).not.toHaveAttribute('target', /.+/)
      }
      await expect(page.locator('#quick-start')).toBeVisible()
      await expect(page.getByTestId('home-quickstart-link')).toHaveAttribute(
        'href',
        entry.path === '/' ? '/guides/installation/' : '/en/guides/installation/',
      )
      const ctrlClickKept = await page
        .getByTestId('home-cta-components')
        .evaluate((element) => {
          const event = new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
            ctrlKey: true,
          })
          return element.dispatchEvent(event)
        })
      expect(ctrlClickKept).toBe(true)
      await expect(page).toHaveURL(new RegExp(`${entry.path.replace(/\//g, '\\/')}$`))
      await page.getByTestId('home-cta-quickstart').focus()
      await expect(page.getByTestId('home-cta-quickstart')).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(/#quick-start$/)
    }
    await page.goto('/')
    await page.getByTestId('home-cta-components').focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/components\/$/)
  })

  test('summary facts come from the manifest and react to constructed data', async ({ page }) => {
    expect(expectedCore).toBeGreaterThan(0)
    expect(expectedThemes).toEqual(['trading-dark', 'trading-light'])

    const source = {
      coreComponents: expectedCore,
      officialThemes: expectedThemes,
      densities: manifest.densities,
      version: manifest.core.version,
      releaseStage: manifest.releaseStage,
      packageName: manifest.core.package,
      dataGrid: {
        version: manifest.dataGrid.version,
        stability: manifest.dataGrid.stability,
        beta: manifest.dataGrid.stability === 'beta',
      },
    }
    const view = homeFactsView(source)
    expect(view.coreComponents).toBe(expectedCore)
    expect(view.officialThemeCount).toBe(expectedThemes.length)
    expect(view.densityCount).toBe(manifest.densities.length)
    expect(view.dataGridLabel).toBe(`${manifest.dataGrid.version} beta`)
    expect(view.coreAndGridLabel).toBe(`${expectedCore} Core + DataGrid beta`)

    const constructedSmall = homeFactsView({
      coreComponents: 2,
      officialThemes: ['trading-dark'],
      densities: ['compact'],
      version: '9.9.9-test.1',
      releaseStage: 'pre-2.0',
      packageName: '@xunserver/xui',
      dataGrid: { version: '9.9.9-test.1', stability: 'experimental', beta: false },
    })
    expect(constructedSmall).toMatchObject({
      coreComponents: 2,
      officialThemeCount: 1,
      densityCount: 1,
      dataGridLabel: '9.9.9-test.1 experimental',
      coreAndGridLabel: '2 Core + DataGrid experimental',
      version: '9.9.9-test.1',
      releaseStage: 'pre-2.0',
    })
    const constructedLarger = homeFactsView({
      coreComponents: 3,
      officialThemes: ['trading-dark', 'trading-light'],
      densities: ['compact', 'default', 'comfortable'],
      version: '10.0.0-test.1',
      releaseStage: 'pre-2.1',
      packageName: '@xunserver/xui',
      dataGrid: { version: '10.0.0-test.1', stability: 'beta', beta: true },
    })
    expect(constructedLarger.coreComponents).not.toBe(constructedSmall.coreComponents)
    expect(constructedLarger.officialThemeCount).not.toBe(constructedSmall.officialThemeCount)
    expect(constructedLarger.densityCount).not.toBe(constructedSmall.densityCount)
    expect(constructedLarger.dataGridLabel).not.toBe(constructedSmall.dataGridLabel)

    await prepare(page)
    const builtTimes: string[] = []
    for (const entry of [
      { path: '/', lang: 'zh' as const },
      { path: '/en/', lang: 'en' as const },
    ]) {
      await page.goto(entry.path)
      const summary = page.getByTestId('site-status')
      await expect(summary).toBeVisible()
      await expect(page.getByTestId('home-fact-core')).toHaveText(String(view.coreComponents))
      await expect(page.getByTestId('home-fact-themes')).toHaveText(
        String(view.officialThemeCount),
      )
      await expect(page.getByTestId('home-fact-densities')).toHaveText(String(view.densityCount))
      await expect(page.getByTestId('home-fact-grid')).toHaveText(view.dataGridLabel)
      const meta = await summary.innerText()
      expect(meta, entry.path).toContain(manifest.core.version)
      expect(meta, entry.path).toContain(manifest.releaseStage)
      expect(meta, entry.path).toContain(`${expectedCore} Core + DataGrid beta`)
      expect(meta, entry.path).toContain(`${manifest.dataGrid.version} beta`)
      expect(meta, entry.path).toContain('scripts/docs/build-site.mjs')
      expect(meta, entry.path).toContain(entry.lang === 'zh' ? '最后更新' : 'Last updated')
      const time = await page.getByTestId('home-fact-build').innerText()
      expect(time).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/)
      builtTimes.push(time)
      const metaText = await page.getByTestId('home-fact-meta').innerText()
      expect(metaText).toContain('1.0.0-rc.0')
      expect(metaText).toContain('2026-12-16')
      expect(metaText).toContain(entry.lang === 'zh' ? '尚未发布' : 'not published')
      await expect(page.getByTestId('home-fact-hash')).toHaveAttribute('data-x-source-hash', /.+/)
    }
    expect(builtTimes[0]).toBe(builtTimes[1])
  })

  test('workbench selects records, switches tabs, toggles switches, and opens a legal menu', async ({
    page,
  }) => {
    await prepare(page)
    await page.goto('/')
    const row1 = page.getByTestId('home-row-STR-01')
    const row2 = page.getByTestId('home-row-STR-02')
    await expect(row1).toBeVisible()
    await expect(page.getByTestId('home-detail-id')).toContainText('STR-01')
    await expect(row1).toHaveAttribute('aria-pressed', 'true')

    await row2.click()
    await expect(page.getByTestId('home-detail-id')).toContainText('STR-02')
    await expect(page.getByTestId('home-detail-name')).toContainText(COPY.zh.strategy2)
    await expect(row2).toHaveAttribute('aria-pressed', 'true')
    await expect(row1).toHaveAttribute('aria-pressed', 'false')

    await page.getByTestId('home-tab-settings').click()
    await expect(page.getByTestId('home-detail-settings')).toBeVisible()
    await expect(page.getByTestId('home-detail-overview')).toBeHidden()
    const live = page.getByTestId('home-detail-live')
    await expect(live).toHaveAttribute('aria-checked', 'false')
    await expect(page.getByTestId('home-live-state')).toHaveText(COPY.zh.liveOff)
    await live.click()
    await expect(live).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByTestId('home-live-state')).toHaveText(COPY.zh.liveOn)
    await live.press('Space')
    await expect(live).toHaveAttribute('aria-checked', 'false')

    await page.getByTestId('home-tab-overview').click()
    await expect(page.getByTestId('home-detail-overview')).toBeVisible()
    await expect(page.getByTestId('home-detail-settings')).toBeHidden()

    await page.getByTestId('home-more-trigger').click()
    const menu = page.getByTestId('home-more-menu')
    await expect(menu).toBeVisible()
    await expect(page.getByTestId('home-more-failed')).toBeVisible()
    await page.getByTestId('home-more-failed').click()
    await expect(page.getByTestId('home-workbench-notice')).toContainText('已选中失败记录')
    await expect(page.getByTestId('home-detail-status')).toContainText('失败')

    await page.getByTestId('home-more-trigger').click()
    await page.getByTestId('home-more-reset').click()
    await expect(page.getByTestId('home-detail-id')).toContainText('STR-01')
  })

  test('workbench preview follows the page theme and density', async ({ page }) => {
    await prepare(page)
    await page.goto('/')
    await expect(page.getByTestId('home-preview-mode')).toContainText('trading-dark')
    await expect(page.getByTestId('home-preview-mode')).toContainText('default')
    const frame = page.getByTestId('home-preview-frame')
    const backgroundBefore = await frame.evaluate(
      (element) => getComputedStyle(element).backgroundColor,
    )
    const button = page.getByTestId('home-use-create')
    const heightBefore = (await boxOf(button)).height

    await page.getByTestId('docs-theme-toggle').click()
    await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
    await expect(page.getByTestId('home-preview-mode')).toContainText('trading-light')
    await expect
      .poll(() => frame.evaluate((element) => getComputedStyle(element).backgroundColor))
      .not.toBe(backgroundBefore)

    await page.getByTestId('docs-density-toggle').click()
    await expect(page.locator('html')).toHaveAttribute('data-x-density', 'comfortable')
    await expect(page.getByTestId('home-preview-mode')).toContainText('comfortable')
    expect((await boxOf(button)).height).toBeGreaterThan(heightBefore)
  })

  test('HomeForm validates empty, invalid, and valid email with focus and local-only feedback', async ({
    page,
  }) => {
    await prepare(page)
    for (const entry of [
      { path: '/', copy: COPY.zh },
      { path: '/en/', copy: COPY.en },
    ] as const) {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.goto(entry.path)
      const form = page.getByTestId('home-form')
      await expect(form).toBeVisible()
      const input = form.getByRole('textbox', { name: entry.copy.email })
      const submit = form.getByRole('button', { name: entry.copy.save })

      await submit.click()
      await expect(input).toHaveAttribute('aria-invalid', 'true')
      await expect(input).toBeFocused()
      await expect(form.locator('.x-field-error')).toBeVisible()
      await expect(form.locator('.x-field-error')).toHaveText(entry.copy.error)

      await input.fill('not-an-email')
      await input.press('Enter')
      await expect(input).toHaveAttribute('aria-invalid', 'true')
      await expect(input).toBeFocused()
      await expect(form.getByRole('status')).toHaveText('')

      await input.fill('dev@example.com')
      await input.press('Enter')
      await expect(input).not.toHaveAttribute('aria-invalid', 'true')
      await expect(form.getByRole('status')).toHaveText(entry.copy.saved)
      expect(await page.evaluate(() => document.body.textContent ?? '')).not.toContain(
        '已发送到服务器',
      )
      await expectNoHorizontalOverflow(page, `${entry.path} form 390`)
    }
  })

  test('quick start matches the installation guide and reports copy success and clipboard denial', async ({
    page,
    context,
  }) => {
    await prepare(page)
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto('/')
    const quick = page.getByTestId('home-quickstart')
    await expect(quick).toBeVisible()
    const code = await page.getByTestId('home-quickstart-pre').locator('code').innerText()
    expect(code).toContain('pnpm add @xunserver/xui')
    expect(code).not.toContain('@xunserver/xui/theme.css')
    expect(code).toContain('# 应用入口')
    expect(code).toContain("import { Button } from '@xunserver/xui'")
    expect(code).toContain('保存更改')
    const order = [
      '@xunserver/xui/theme/trading-dark.css',
      '@xunserver/xui/styles.css',
      '@xunserver/xui/data-grid/styles.css',
      '@xunserver/xui/tailwind',
    ].map((specifier) => code.indexOf(specifier))
    expect(order.every((index) => index >= 0)).toBe(true)
    expect([...order].sort((a, b) => a - b)).toEqual(order)

    await page.getByTestId('home-quickstart-copy').click()
    await expect(page.getByTestId('home-quickstart-feedback')).toHaveText('已复制')
    const clipboard = await page.evaluate(() => navigator.clipboard.readText())
    expect(clipboard).toBe(code)

    await page.evaluate(() => {
      Object.defineProperty(navigator.clipboard, 'writeText', {
        configurable: true,
        value: () => Promise.reject(new DOMException('denied', 'NotAllowedError')),
      })
    })
    await page.getByTestId('home-quickstart-copy').click()
    await expect(page.getByTestId('home-quickstart-feedback')).toHaveText(
      '复制失败，请手动选择代码。',
    )
    await expect(page.getByTestId('home-quickstart-pre')).toBeFocused()
    expect(errors).toEqual([])

    await page.goto('/en/')
    const enCode = await page.getByTestId('home-quickstart-pre').locator('code').innerText()
    expect(enCode).toContain('pnpm add @xunserver/xui')
    expect(enCode).toContain('# app entry')
    expect(enCode).toContain('Save changes')
    expect(enCode).not.toMatch(/[㐀-鿿]/)
    const enOrder = [
      '@xunserver/xui/theme/trading-dark.css',
      '@xunserver/xui/styles.css',
      '@xunserver/xui/data-grid/styles.css',
      '@xunserver/xui/tailwind',
    ].map((specifier) => enCode.indexOf(specifier))
    expect(enOrder.every((index) => index >= 0)).toBe(true)
    expect([...enOrder].sort((a, b) => a - b)).toEqual(enOrder)

    await page.goto('/guides/installation/')
    const guideCode = await page.locator('pre code').first().innerText()
    expect(guideCode).toContain('pnpm add @xunserver/xui')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('安装')
  })

  test('DataGrid preview keeps ticks paused by default and runs app-owned updates on demand', async ({
    page,
  }) => {
    await prepare(page)
    await page.goto('/')
    const status = page.getByTestId('home-grid-status')
    await expect(status).toContainText('模拟更新已暂停')
    await page.waitForTimeout(900)
    await expect(status).toContainText('0 次更新')
    await expect(page.getByTestId('home-grid-start')).toHaveAttribute('aria-pressed', 'false')

    await page.getByTestId('home-grid-start').click()
    await expect(page.getByTestId('home-grid-start')).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByTestId('home-grid-start')).toHaveText(COPY.zh.pause)
    await expect.poll(async () => status.innerText(), { timeout: 5000 }).toMatch(
      /[1-9]\d* 次更新/,
    )
    await page.getByTestId('home-grid-start').click()
    await expect(page.getByTestId('home-grid-start')).toHaveText(COPY.zh.start)
    const pausedTicks = await status.innerText()
    await page.waitForTimeout(800)
    expect(await status.innerText()).toBe(pausedTicks)

    await page.getByTestId('home-grid-cols-trigger').click()
    await expect(page.getByTestId('home-grid-menu')).toBeVisible()
    const noteColumn = page.locator('[data-testid="home-grid-data"] [data-column-id="note"]')
    expect(await noteColumn.count()).toBeGreaterThan(0)
    await page.getByTestId('home-grid-col-note').click()
    await expect(
      page.locator('[data-testid="home-grid-data"] [data-column-id="note"]'),
    ).toHaveCount(0)
  })

  test('theming section renders both scoped themes and all three densities with real controls', async ({
    page,
  }) => {
    await prepare(page)
    await page.goto('/')
    const dark = page.getByTestId('home-theme-dark')
    const light = page.getByTestId('home-theme-light')
    await expect(dark).toHaveAttribute('data-x-theme', 'trading-dark')
    await expect(light).toHaveAttribute('data-x-theme', 'trading-light')
    for (const scope of [dark, light]) {
      await expect(scope.getByRole('textbox', { name: '标的代码' })).toBeVisible()
      await expect(scope.getByRole('button', { name: '提交委托' })).toBeVisible()
      await expect(scope.getByRole('progressbar')).toBeVisible()
    }
    const darkValue = await dark.evaluate((element) =>
      getComputedStyle(element).getPropertyValue('--x-background').trim(),
    )
    const lightValue = await light.evaluate((element) =>
      getComputedStyle(element).getPropertyValue('--x-background').trim(),
    )
    expect(darkValue).not.toBe(lightValue)

    const heights: number[] = []
    for (const density of ['compact', 'default', 'comfortable'] as const) {
      const card = page.getByTestId(`home-density-${density}`)
      await expect(card).toHaveAttribute('data-x-density', density)
      const control = card.getByRole('button', { name: '应用' })
      heights.push((await boxOf(control)).height)
    }
    expect(heights[0]).toBeLessThan(heights[1]!)
    expect(heights[1]).toBeLessThan(heights[2]!)
    await expect(page.getByTestId('home-theming-link')).toHaveAttribute(
      'href',
      '/guides/theming/',
    )
  })

  test('highlights render real previews with links to component docs', async ({ page }) => {
    await prepare(page)
    await page.goto('/')
    const section = page.getByTestId('home-highlights')
    await expect(section).toBeVisible()
    const links = await section
      .locator('a[data-x-highlight-link]')
      .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute('href') ?? ''))
    for (const href of [
      '/components/button/',
      '/components/select/',
      '/components/switch/',
      '/components/field/',
      '/components/dropdown-menu/',
      '/components/table/',
      '/components/panel/',
      '/components/resizable/',
      '/components/progress/',
      '/components/toast/',
    ]) {
      expect(links).toContain(href)
    }
    await expect(section.getByRole('button', { name: '运行' })).toBeVisible()
    await expect(section.getByRole('button', { name: '操作' })).toBeVisible()
    await section.getByRole('button', { name: '操作' }).click()
    await expect(page.getByRole('menu')).toBeVisible()
    await page.keyboard.press('Escape')

    await section.getByRole('button', { name: '显示通知' }).click()
    await expect(page.getByTestId('home-toast-demo')).toBeVisible()
    await expect(page.getByText('已模拟保存')).toBeVisible()
  })

  test('AI section links real artifacts and copies the short prompt', async ({ page, context }) => {
    await prepare(page)
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/')
    for (const [testId, href] of [
      ['home-ai-manifest', '/components.json'],
      ['home-ai-llms', '/llms.txt'],
      ['home-ai-markdown', '/docs/components/button.md'],
      ['home-ai-example', '/docs/examples/button/basic.tsx'],
    ] as const) {
      await expect(page.getByTestId(testId)).toHaveAttribute('href', href)
    }
    await page.goto('/en/')
    for (const [testId, href] of [
      ['home-ai-manifest', '/components.json'],
      ['home-ai-llms', '/llms-en.txt'],
      ['home-ai-markdown', '/docs/components/en/button.md'],
      ['home-ai-example', '/docs/examples/button/basic.tsx'],
    ] as const) {
      await expect(page.getByTestId(testId)).toHaveAttribute('href', href)
    }
  })
})

test.describe('B01 static resilience and viewport overflow', () => {
  test('core copy, links, install command, and preview content remain readable without JavaScript', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 1440, height: 900 },
    })
    const page = await context.newPage()
    try {
      for (const entry of [
        { path: '/', copy: COPY.zh, heading: '# 应用入口' },
        { path: '/en/', copy: COPY.en, heading: '# app entry' },
      ] as const) {
        await page.goto(entry.path)
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(entry.copy.title)
        await expect(page.locator('.x-home-subtitle')).toHaveText(entry.copy.subtitle)
        await expect(page.locator('.x-home-lede')).toBeVisible()
        for (const testId of [
          'home-cta-components',
          'home-cta-demo',
          'home-cta-quickstart',
        ] as const) {
          await expect(page.getByTestId(testId)).toBeVisible()
        }
        const links = await page.locator('main a[href]').count()
        expect(links).toBeGreaterThan(6)
        const code = await page.getByTestId('home-quickstart-pre').locator('code').innerText()
        expect(code).toContain('pnpm add @xunserver/xui')
        expect(code).toContain(entry.heading)
        await expect(page.getByTestId('home-row-STR-01')).toBeVisible()
        await expect(page.getByTestId('home-tab-overview')).toBeVisible()
        const mainBox = await boxOf(page.locator('main#main'))
        expect(mainBox.height).toBeGreaterThan(1200)
        await expect(page.locator('.docs-footer')).toBeVisible()
      }
    } finally {
      await context.close()
    }
  })

  test('a blocked client bundle keeps the prerendered home copy and links visible', async ({
    page,
  }) => {
    await prepare(page)
    await page.route('**/assets/*.js', (route) => route.abort())
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(COPY.zh.title)
    await expect(page.locator('.x-home-lede')).toBeVisible()
    await expect(page.getByTestId('home-cta-components')).toHaveAttribute('href', '/components/')
    await expect(page.getByTestId('home-cta-demo')).toHaveAttribute('href', '/live-demo/')
    const code = await page.getByTestId('home-quickstart-pre').locator('code').innerText()
    expect(code).toContain('pnpm add @xunserver/xui')
    await expect(page.getByTestId('home-preview-frame')).toBeVisible()
  })

  test('blocked webfont requests do not blank the first screen', async ({ page }) => {
    await prepare(page)
    await page.route('**/*.woff2', (route) => route.abort())
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.locator('.x-home-lede')).toBeVisible()
    await expect(page.getByTestId('home-cta-components')).toBeVisible()
    await expect(page.getByTestId('home-preview-frame')).toBeVisible()
  })

  test('no horizontal overflow from 320 to 1920 in both languages and themes', async ({ page }) => {
    for (const width of [320, 390, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: width >= 1024 ? 900 : 844 })
      for (const path of ['/', '/en/'] as const) {
        await prepare(page, { theme: width === 768 ? 'trading-light' : 'trading-dark' })
        await page.goto(path)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        await expectNoHorizontalOverflow(page, `${path} at ${width}`)
      }
    }
  })

  test('reduced motion keeps the page quiet with no running animations', async ({ page }) => {
    await prepare(page)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const running = await page.evaluate(
      () => document.getAnimations().filter((animation) => animation.playState === 'running').length,
    )
    expect(running).toBe(0)
    await expect(page.getByTestId('home-grid-status')).toContainText('模拟更新已暂停')
  })
})
