import { expect, test, type Browser, type Page } from '@playwright/test'

const VIEWPORT = { width: 1440, height: 900 }

async function setPreferences(page: Page, theme = 'trading-dark', lang: 'zh' | 'en' = 'zh') {
  await page.addInitScript(
    ({ nextTheme, nextLang }) => {
      window.localStorage.setItem('x-docs-theme', nextTheme)
      window.localStorage.setItem('x-docs-density', 'default')
      window.localStorage.setItem('x-docs-lang', nextLang)
    },
    { nextTheme: theme, nextLang: lang },
  )
}

const ROUTE_TARGETS = {
  home: {
    path: '/',
    group: 'home',
    selector: '.x-home',
    props: ['--x-home-rule'],
    delayPattern: '**/assets/route-home-*.css',
  },
  catalog: {
    path: '/components/',
    group: 'catalog',
    selector: '.x-catalog',
    props: ['--x-catalog-rule'],
    delayPattern: '**/assets/route-catalog-*.css',
  },
  detail: {
    path: '/components/button/',
    group: 'detail',
    selector: '.x-component-page',
    props: ['font-size', 'line-height'],
    delayPattern: '**/assets/route-detail-*.css',
  },
  guides: {
    path: '/guides/installation/',
    group: 'guides',
    selector: '.x-guide-page',
    props: ['font-size', 'line-height'],
    delayPattern: '**/assets/route-guides-*.css',
  },
  designSystem: {
    path: '/design-system/',
    group: 'design-system',
    selector: '.x-playground-console',
    props: ['display', 'border-top-width', 'gap'],
    delayPattern: '**/assets/route-design-system-*.css',
  },
  liveDemo: {
    path: '/live-demo/',
    group: 'live-demo',
    selector: '.x-demo-page',
    props: ['display', 'flex-direction'],
    delayPattern: '**/assets/route-live-demo-*.css',
  },
} as const

type TargetKey = keyof typeof ROUTE_TARGETS

async function readStyle(
  page: Page,
  selector: string,
  props: readonly string[],
): Promise<Record<string, string> | null> {
  return page.evaluate(
    ({ selector: targetSelector, props: targetProps }) => {
      const element = document.querySelector(targetSelector)
      if (element === null) return null
      const style = getComputedStyle(element)
      return Object.fromEntries(
        targetProps.map((prop) => [prop, style.getPropertyValue(prop).trim()]),
      )
    },
    { selector, props },
  )
}

async function expectedStyles(browser: Browser): Promise<Record<TargetKey, Record<string, string>>> {
  const context = await browser.newContext({ viewport: VIEWPORT })
  await context.addInitScript(() => {
    try {
      window.localStorage.setItem('x-docs-theme', 'trading-dark')
      window.localStorage.setItem('x-docs-density', 'default')
    } catch {
      // Storage is not required for these pages.
    }
  })
  const page = await context.newPage()
  const result = {} as Record<TargetKey, Record<string, string>>
  try {
    for (const key of Object.keys(ROUTE_TARGETS) as TargetKey[]) {
      const target = ROUTE_TARGETS[key]
      await page.goto(target.path, { waitUntil: 'load' })
      const styles = await readStyle(page, target.selector, target.props)
      expect(styles, `${key} expected style`).not.toBeNull()
      result[key] = styles!
    }
  } finally {
    await context.close()
  }
  return result
}

async function installRouteProbe(page: Page, key: TargetKey) {
  const target = ROUTE_TARGETS[key]
  await page.evaluate(
    ({ selector, group, props }) => {
      const probe = { frames: [] as Array<{ path: string; sheet: boolean; styles: Record<string, string> }> }
      ;(window as unknown as { __routeProbe: typeof probe }).__routeProbe = probe
      let active = true
      const sample = () => {
        if (!active) return
        const element = document.querySelector(selector)
        if (element === null) return
        const link = document.querySelector<HTMLLinkElement>(
          `link[data-x-route-style="${group}"]`,
        )
        const style = getComputedStyle(element)
        const styles = Object.fromEntries(
          props.map((prop) => [prop, style.getPropertyValue(prop).trim()]),
        )
        probe.frames.push({
          path: window.location.pathname,
          sheet: link !== null && link.sheet !== null,
          styles,
        })
      }
      const loop = () => {
        sample()
        if (active) window.requestAnimationFrame(loop)
      }
      window.requestAnimationFrame(loop)
      ;(window as unknown as { __stopRouteProbe: () => void }).__stopRouteProbe = () => {
        active = false
      }
    },
    { selector: target.selector, group: target.group, props: target.props },
  )
}

async function stopRouteProbe(page: Page) {
  return page.evaluate(() => {
    const windowWithProbe = window as unknown as {
      __stopRouteProbe?: () => void
      __routeProbe?: {
        frames: Array<{ path: string; sheet: boolean; styles: Record<string, string> }>
      }
    }
    windowWithProbe.__stopRouteProbe?.()
    return windowWithProbe.__routeProbe?.frames ?? []
  })
}

test.describe('P5 review round 2 route style readiness', () => {
  test('SPA navigation keeps the previous page visible until the target route CSS is ready and paints the first target frame styled', async ({
    page,
    browser,
  }) => {
    test.setTimeout(180_000)
    const expected = await expectedStyles(browser)
    await setPreferences(page)
    await page.goto('/', { waitUntil: 'load' })
    await expect(page.locator(ROUTE_TARGETS.home.selector)).toBeVisible()

    const steps: Array<{
      to: TargetKey
      click: string
      previousSelector: string
      url: RegExp
    }> = [
      {
        to: 'catalog',
        click: '[data-testid="header-components"]',
        previousSelector: ROUTE_TARGETS.home.selector,
        url: /\/components\/$/,
      },
      {
        to: 'detail',
        click: '[data-testid="catalog-item-button"]',
        previousSelector: ROUTE_TARGETS.catalog.selector,
        url: /\/components\/button\/$/,
      },
      {
        to: 'guides',
        click: '[data-testid="header-docs"]',
        previousSelector: ROUTE_TARGETS.detail.selector,
        url: /\/guides\/installation\/$/,
      },
      {
        to: 'designSystem',
        click: '[data-testid="header-playground"]',
        previousSelector: ROUTE_TARGETS.guides.selector,
        url: /\/design-system\/$/,
      },
      {
        to: 'liveDemo',
        click: '[data-testid="header-demo"]',
        previousSelector: ROUTE_TARGETS.designSystem.selector,
        url: /\/live-demo\/$/,
      },
      {
        to: 'home',
        click: '[data-testid="docs-brand"]',
        previousSelector: ROUTE_TARGETS.liveDemo.selector,
        url: /\/$/,
      },
    ]

    for (const step of steps) {
      const target = ROUTE_TARGETS[step.to]
      const alreadyLoaded = await page.evaluate((group) => {
        const link = document.querySelector<HTMLLinkElement>(
          `link[data-x-route-style="${group}"]`,
        )
        return link !== null && link.sheet !== null
      }, target.group)
      await page.route(target.delayPattern, async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 1200))
        await route.continue()
      })
      await installRouteProbe(page, step.to)
      await page.locator(step.click).first().click()
      if (!alreadyLoaded) {
        await page.waitForTimeout(250)
        await expect(
          page.locator(step.previousSelector).first(),
          `${step.to}: previous page stays visible during delayed route CSS`,
        ).toBeVisible()
        await expect(
          page.locator(target.selector),
          `${step.to}: target DOM is not rendered before its CSS`,
        ).toHaveCount(0)
        await page.waitForTimeout(1500)
      } else {
        await expect(page).toHaveURL(step.url)
      }
      const frames = await stopRouteProbe(page)
      await page.unroute(target.delayPattern)
      expect(frames.length, `${step.to}: target rendered`).toBeGreaterThan(0)
      for (const frame of frames) {
        expect(frame.sheet, `${step.to}: stylesheet ready on every target frame`).toBe(true)
        expect(frame.styles, `${step.to}: target first frame uses route styles`).toEqual(
          expected[step.to],
        )
      }
      await expect(page).toHaveURL(step.url)
      await expect(page.locator(target.selector)).toBeVisible()
    }
  })

  test('direct loads and refreshes paint every route group with its styles ready', async ({
    browser,
  }) => {
    test.setTimeout(120_000)
    const expected = await expectedStyles(browser)
    for (const key of Object.keys(ROUTE_TARGETS) as TargetKey[]) {
      const target = ROUTE_TARGETS[key]
      const context = await browser.newContext({ viewport: VIEWPORT })
      await context.addInitScript(() => {
        try {
          window.localStorage.setItem('x-docs-theme', 'trading-dark')
          window.localStorage.setItem('x-docs-density', 'default')
        } catch {
          // Storage is not required for these pages.
        }
      })
      const page = await context.newPage()
      try {
        await page.route(target.delayPattern, async (route) => {
          await new Promise((resolve) => setTimeout(resolve, 1200))
          await route.continue()
        })
        await page.addInitScript(
          ({ selector, group, props }) => {
            const frames: Array<{ sheet: boolean; styles: Record<string, string> }> = []
            ;(window as unknown as { __directFrames: typeof frames }).__directFrames = frames
            const started = performance.now()
            const loop = () => {
              const element = document.querySelector(selector)
              if (element !== null) {
                const link = document.querySelector<HTMLLinkElement>(
                  `link[data-x-route-style="${group}"]`,
                )
                const style = getComputedStyle(element)
                frames.push({
                  sheet: link !== null && link.sheet !== null,
                  styles: Object.fromEntries(
                    props.map((prop) => [prop, style.getPropertyValue(prop).trim()]),
                  ),
                })
              }
              if (performance.now() - started < 6000) window.requestAnimationFrame(loop)
            }
            window.requestAnimationFrame(loop)
          },
          { selector: target.selector, group: target.group, props: target.props },
        )
        await page.goto(target.path, { waitUntil: 'load' })
        await page.waitForTimeout(150)
        const frames = await page.evaluate(
          () =>
            (window as unknown as {
              __directFrames: Array<{ sheet: boolean; styles: Record<string, string> }>
            }).__directFrames,
        )
        expect(frames.length, `${key}: first paint frames`).toBeGreaterThan(0)
        for (const frame of frames) {
          expect(frame.sheet, `${key}: direct load stylesheet ready`).toBe(true)
          expect(frame.styles, `${key}: direct load styled`).toEqual(expected[key])
        }
        await page.reload({ waitUntil: 'load' })
        await expect(page.locator(target.selector)).toBeVisible()
        const afterReload = await readStyle(page, target.selector, target.props)
        expect(afterReload, `${key}: reload styled`).toEqual(expected[key])
      } finally {
        await context.close()
      }
    }
  })
})

test.describe('P5 review round 2 AI guide copy and layout', () => {
  test('AI guide describes the generated guide in normal document flow instead of a fixed-height scrolling panel', async ({
    page,
  }) => {
    await setPreferences(page)
    for (const entry of [
      { path: '/guides/ai/', pattern: /正常文档流/, stale: /固定高度|面板内滚动/ },
      { path: '/en/guides/ai/', pattern: /normal (?:page )?flow/i, stale: /fixed-height panel|scrolls inside/i },
    ] as const) {
      await page.goto(entry.path, { waitUntil: 'networkidle' })
      const section = page.getByTestId('ai-generated-guide')
      await expect(section).toBeVisible()
      const text = await section.innerText()
      expect(text, `${entry.path} no stale panel copy`).not.toMatch(entry.stale)
      expect(text, `${entry.path} describes normal document flow`).toMatch(entry.pattern)
      const details = page.getByTestId('ai-generated-details')
      await expect(details).not.toHaveAttribute('open', '')
      await details.locator('summary').click()
      const content = page.getByTestId('ai-generated-content')
      await expect(content).toBeVisible()
      const metrics = await content.evaluate((element) => {
        const style = getComputedStyle(element)
        return {
          overflowY: style.overflowY,
          maxHeight: style.maxHeight,
          scrollHeight: element.scrollHeight,
          clientHeight: element.clientHeight,
        }
      })
      expect(metrics.overflowY).not.toBe('auto')
      expect(metrics.overflowY).not.toBe('scroll')
      expect(metrics.maxHeight).toBe('none')
      expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.clientHeight + 1)
    }
  })

  test('AI guide first copyable instruction template is fully visible in the 1440x900 first screen in both languages and themes', async ({
    browser,
  }) => {
    test.setTimeout(120_000)
    for (const entry of [
      { path: '/guides/ai/', lang: 'zh' },
      { path: '/en/guides/ai/', lang: 'en' },
    ] as const) {
      for (const theme of ['trading-dark', 'trading-light'] as const) {
        const context = await browser.newContext({ viewport: VIEWPORT })
        await context.addInitScript(
          ({ nextTheme, nextLang }) => {
            window.localStorage.setItem('x-docs-theme', nextTheme)
            window.localStorage.setItem('x-docs-density', 'default')
            window.localStorage.setItem('x-docs-lang', nextLang)
          },
          { nextTheme: theme, nextLang: entry.lang },
        )
        const page = await context.newPage()
        try {
          await page.goto(entry.path, { waitUntil: 'networkidle' })
          const metrics = await page.evaluate(() => {
            const rect = (selector: string) => {
              const element = document.querySelector(selector)
              if (element === null) return null
              const box = element.getBoundingClientRect()
              return { top: box.top, bottom: box.bottom, height: box.height }
            }
            const fontSize = (selector: string) => {
              const element = document.querySelector(selector)
              return element === null ? null : getComputedStyle(element).fontSize
            }
            return {
              scrollY: window.scrollY,
              ready: rect('#ai-ready'),
              step1: rect('[data-testid="ai-step-1"]'),
              instruction: rect('[data-testid="docs-ai-instruction-1"]'),
              copy: rect('[data-testid="docs-ai-instruction-1-copy"]'),
              h1Size: fontSize('main h1'),
              bodySize: fontSize('.x-guide-copy'),
              overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            }
          })
          const label = `${entry.lang}/${theme}`
          expect(metrics.scrollY, `${label} top of page`).toBe(0)
          expect(metrics.overflow, `${label} no horizontal overflow`).toBeLessThanOrEqual(1)
          expect(metrics.ready, `${label} ai-ready`).not.toBeNull()
          expect(metrics.ready!.top, `${label} ai-ready in first screen`).toBeGreaterThanOrEqual(0)
          expect(metrics.ready!.top, `${label} ai-ready in first screen`).toBeLessThan(VIEWPORT.height)
          expect(metrics.step1, `${label} step1`).not.toBeNull()
          expect(metrics.step1!.top, `${label} step1 in first screen`).toBeLessThan(VIEWPORT.height)
          expect(metrics.instruction, `${label} instruction`).not.toBeNull()
          expect(metrics.instruction!.top, `${label} instruction top`).toBeGreaterThanOrEqual(0)
          expect(metrics.instruction!.top, `${label} instruction top`).toBeLessThan(VIEWPORT.height)
          expect(metrics.instruction!.bottom, `${label} instruction bottom`).toBeLessThanOrEqual(
            VIEWPORT.height,
          )
          expect(metrics.copy, `${label} copy button`).not.toBeNull()
          expect(metrics.copy!.top, `${label} copy top`).toBeGreaterThanOrEqual(0)
          expect(metrics.copy!.bottom, `${label} copy bottom`).toBeLessThanOrEqual(VIEWPORT.height)
          expect(Number.parseFloat(metrics.h1Size ?? '0'), `${label} H1 not shrunk`).toBeGreaterThanOrEqual(32)
          expect(Number.parseFloat(metrics.bodySize ?? '0'), `${label} body not shrunk`).toBeGreaterThanOrEqual(14)
        } finally {
          await context.close()
        }
      }
    }
  })
})


test.describe('P5 review round 2 header and anchor regressions', () => {
  test('#198 header keeps every visible item non-overlapping at 1024x768, 1280x800 and 200% zoom in both languages and themes', async ({
    browser,
  }) => {
    test.setTimeout(120_000)
    const variants = [
      { label: '1024x768', viewport: { width: 1024, height: 768 }, dpr: 1 },
      { label: '1280x800', viewport: { width: 1280, height: 800 }, dpr: 1 },
      { label: '200% 720x450', viewport: { width: 720, height: 450 }, dpr: 2 },
      { label: '980x768', viewport: { width: 980, height: 768 }, dpr: 1 },
      { label: '1100x768', viewport: { width: 1100, height: 768 }, dpr: 1 },
    ] as const
    for (const entry of [
      { lang: 'zh' as const, path: '/components/button/' },
      { lang: 'en' as const, path: '/en/components/button/' },
    ]) {
      for (const theme of ['trading-dark', 'trading-light'] as const) {
        for (const variant of variants) {
          const context = await browser.newContext({
            viewport: variant.viewport,
            deviceScaleFactor: variant.dpr,
          })
          await context.addInitScript(
            ({ nextTheme, nextLang }) => {
              window.localStorage.setItem('x-docs-theme', nextTheme)
              window.localStorage.setItem('x-docs-density', 'default')
              window.localStorage.setItem('x-docs-lang', nextLang)
            },
            { nextTheme: theme, nextLang: entry.lang },
          )
          const page = await context.newPage()
          try {
            await page.goto(entry.path, { waitUntil: 'networkidle' })
            const info = await page.evaluate(() => {
              const header = document.querySelector('.docs-header')
              if (header === null) return null
              const headerRect = header.getBoundingClientRect()
              const visible = [...header.querySelectorAll<HTMLElement>('a,button')]
                .filter((element) => {
                  const style = getComputedStyle(element)
                  const rect = element.getBoundingClientRect()
                  return (
                    style.display !== 'none' &&
                    style.visibility !== 'hidden' &&
                    rect.width > 0 &&
                    rect.height > 0
                  )
                })
                .map((element) => {
                  const rect = element.getBoundingClientRect()
                  return {
                    id:
                      element.getAttribute('data-testid') ??
                      (element.getAttribute('aria-label') ?? element.textContent ?? '')
                        .trim()
                        .slice(0, 24),
                    left: rect.left,
                    right: rect.right,
                    top: rect.top,
                    bottom: rect.bottom,
                  }
                })
              const overlaps: string[] = []
              for (let i = 0; i < visible.length; i += 1) {
                for (let j = i + 1; j < visible.length; j += 1) {
                  const a = visible[i]!
                  const b = visible[j]!
                  if (
                    Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
                    Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1
                  ) {
                    overlaps.push(`${a.id}~${b.id}`)
                  }
                }
              }
              return {
                overlaps,
                headerHeight: headerRect.height,
                scrollWidth: document.documentElement.scrollWidth,
                clientWidth: document.documentElement.clientWidth,
                minLeft: Math.min(...visible.map((item) => item.left)),
                maxRight: Math.max(...visible.map((item) => item.right)),
                topNavVisible:
                  document.querySelector('.x-site-topnav') !== null &&
                  getComputedStyle(document.querySelector('.x-site-topnav')!).display !== 'none',
                menuVisible:
                  document.querySelector('[data-testid="docs-mobile-nav"]') !== null &&
                  getComputedStyle(document.querySelector('[data-testid="docs-mobile-nav"]')!)
                    .display !== 'none',
              }
            })
            const label = `${entry.lang}/${theme}/${variant.label}`
            expect(info, `${label} header`).not.toBeNull()
            expect(info!.overlaps, `${label} header overlaps`).toEqual([])
            expect(info!.scrollWidth, `${label} no page overflow`).toBeLessThanOrEqual(
              info!.clientWidth + 1,
            )
            expect(info!.minLeft, `${label} header starts in viewport`).toBeGreaterThanOrEqual(-1)
            expect(info!.maxRight, `${label} header ends in viewport`).toBeLessThanOrEqual(
              variant.viewport.width + 1,
            )
            if (variant.dpr === 1) {
              expect(info!.topNavVisible, `${label} main nav remains visible`).toBe(true)
            } else {
              expect(info!.menuVisible, `${label} mobile menu button visible`).toBe(true)
            }
          } finally {
            await context.close()
          }
        }
      }
    }
  })

  test('#199 every fragment link on component examples and showcase pages has a matching target', async ({
    page,
  }) => {
    for (const path of [
      '/components/breadcrumb/',
      '/en/components/breadcrumb/',
      '/components/card/',
      '/en/components/card/',
      '/components/description-list/',
      '/en/components/description-list/',
      '/components/toolbar/',
      '/en/components/toolbar/',
      '/design-system/',
      '/en/design-system/',
    ]) {
      await page.goto(path, { waitUntil: 'networkidle' })
      const missing = await page.evaluate(() => {
        const links = [...document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]
        const missingTargets: string[] = []
        for (const link of links) {
          const hash = link.getAttribute('href') ?? ''
          const id = decodeURIComponent(hash.slice(1))
          if (id.length === 0) continue
          if (document.getElementById(id) === null) {
            missingTargets.push(`${hash} (${link.textContent?.trim().slice(0, 30) ?? ''})`)
          }
        }
        return [...new Set(missingTargets)]
      })
      expect(missing, `${path} fragment links`).toEqual([])
    }
  })

  test('#199 design-system subnav anchors exist without JavaScript in both languages and widths', async ({
    browser,
  }) => {
    for (const path of ['/design-system/', '/en/design-system/']) {
      for (const viewport of [
        { width: 1440, height: 900 },
        { width: 390, height: 844 },
      ]) {
        const context = await browser.newContext({ viewport, javaScriptEnabled: false })
        const page = await context.newPage()
        try {
          await page.goto(path, { waitUntil: 'domcontentloaded' })
          const info = await page.evaluate(() => {
            const nav = document.querySelector('[data-testid="p4-grid-subnav"]')
            const links = nav
              ? [...nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]
              : []
            return links.map((link) => {
              const href = link.getAttribute('href') ?? ''
              const id = decodeURIComponent(href.slice(1))
              return {
                href,
                targetExists: id.length > 0 && document.getElementById(id) !== null,
              }
            })
          })
          const label = `${path} ${viewport.width}`
          expect(info.length, `${label} subnav link count`).toBe(6)
          for (const item of info) {
            expect(item.targetExists, `${label} ${item.href} target`).toBe(true)
          }
        } finally {
          await context.close()
        }
      }
    }
  })
})

test.describe('P5 review round 3 route style resilience', () => {
  test('route stylesheet errors retry and fall back with a notice instead of rendering an unstyled target', async ({
    page,
  }) => {
    test.setTimeout(120_000)
    await setPreferences(page)
    await page.goto('/', { waitUntil: 'load' })
    await expect(page.locator('.x-home')).toBeVisible()

    const catalogPattern = /\/assets\/route-catalog-.*\.css(?:\?.*)?$/
    let catalogAttempts = 0
    await page.route(catalogPattern, async (route) => {
      catalogAttempts += 1
      if (catalogAttempts === 1) await route.abort()
      else await route.continue()
    })
    await page.locator('[data-testid="header-components"]').click()
    await expect(page).toHaveURL(/\/components\/$/)
    await expect(page.locator('.x-catalog')).toBeVisible()
    await expect
      .poll(async () =>
        page
          .locator('.x-catalog')
          .evaluate((element) =>
            getComputedStyle(element).getPropertyValue('--x-catalog-rule').trim(),
          ),
      )
      .not.toBe('')
    expect(catalogAttempts).toBeGreaterThanOrEqual(2)
    await page.unroute(catalogPattern)

    const guidePattern = /\/assets\/route-guides-.*\.css(?:\?.*)?$/
    await page.route(guidePattern, (route) => route.abort())
    await page.locator('[data-testid="header-docs"]').click()
    const notice = page.getByTestId('route-style-error')
    await expect(notice).toBeVisible({ timeout: 10_000 })
    await expect(page).toHaveURL(/\/components\/$/)
    await expect(page.locator('.x-catalog')).toBeVisible()
    await expect(page.locator('.x-guide-page')).toHaveCount(0)
    await expect(notice).toContainText(/样式|style/i)
    await expect(page.getByTestId('route-style-retry')).toBeVisible()

    await page.unroute(guidePattern)
    await page.getByTestId('route-style-retry').click()
    await expect(page).toHaveURL(/\/guides\/installation\/$/)
    await expect(page.locator('.x-guide-page')).toBeVisible()
    await expect(notice).toBeHidden()
  })

  test('route stylesheet timeout falls back with a notice and navigation does not hang', async ({
    page,
  }) => {
    test.setTimeout(30_000)
    await setPreferences(page)
    await page.goto('/', { waitUntil: 'load' })
    await expect(page.locator('.x-home')).toBeVisible()

    let release = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    const pattern = /\/assets\/route-guides-.*\.css(?:\?.*)?$/
    await page.route(pattern, async (route) => {
      await gate
      await route.abort()
    })
    await page.locator('[data-testid="header-docs"]').click()
    const notice = page.getByTestId('route-style-error')
    await expect(notice).toBeVisible({ timeout: 12_000 })
    await expect(page).toHaveURL(/\/$/)
    await expect(page.locator('.x-home')).toBeVisible()
    await expect(page.locator('.x-guide-page')).toHaveCount(0)
    await expect(page.getByTestId('route-style-retry')).toBeVisible()
    release()
  })
})
