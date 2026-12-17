import { expect, test, type Locator, type Page } from '@playwright/test'

interface Manifest {
  core: { package: string; version: string }
  dataGrid: { package: string; version: string; stability: string }
  sourceHash: string
  components: Array<{ slug: string; name: string }>
}

const GUIDES = ['installation', 'theming', 'ai', 'data-grid'] as const
const LANGS = [
  { key: 'zh', prefix: '' },
  { key: 'en', prefix: '/en' },
] as const

const DATAGRID_EXAMPLES = ['basic', 'columns', 'controlled', 'realtime', 'manual-sorting'] as const

const SECTION_ANCHORS: Record<'ai' | 'data-grid', string[]> = {
  ai: ['ai-ready', 'ai-workflow', 'ai-artifacts', 'generated-guide', 'next'],
  'data-grid': ['overview', 'examples', 'capabilities', 'limits', 'playground', 'reference', 'next'],
}

async function setPreferences(page: Page, lang: 'zh' | 'en' = 'zh') {
  await page.addInitScript((value) => {
    window.localStorage.setItem('x-docs-theme', 'trading-dark')
    window.localStorage.setItem('x-docs-density', 'default')
    window.localStorage.setItem('x-docs-lang', value)
  }, lang)
}

async function expectNoPageOverflow(page: Page, width: number, label: string) {
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
  expect(scrollWidth, label).toBeLessThanOrEqual(width + 1)
}

async function expectAnchorBelowHeader(page: Page, id: string) {
  await expect
    .poll(
      async () =>
        page.evaluate((targetId) => {
          const header = document.querySelector('.docs-header')
          const target = document.getElementById(targetId)
          if (!(header instanceof HTMLElement) || !(target instanceof HTMLElement)) return false
          const headerBottom = header.getBoundingClientRect().bottom
          const targetTop = target.getBoundingClientRect().top
          const atBottom =
            window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
          return targetTop >= headerBottom - 1 && (targetTop <= headerBottom + 96 || atBottom)
        }, id),
      `#${id} lands below the sticky header`,
    )
    .toBe(true)
}

async function expectSingleH1(page: Page, label: string): Promise<Locator> {
  const headings = page.locator('main h1')
  await expect(headings, label).toHaveCount(1)
  const h1 = headings.first()
  await expect(h1, label).toBeVisible()
  await expect(h1, label).not.toHaveText('')
  return h1
}

function guidePath(slug: (typeof GUIDES)[number], prefix: string): string {
  return `${prefix}/guides/${slug}/`
}

test.describe('R04 guide responsiveness', () => {
  test('four guides keep one H1 and no page overflow at 320/390 and 200% zoom', async ({
    page,
    browser,
  }) => {
    test.setTimeout(180_000)
    await setPreferences(page)
    for (const lang of LANGS) {
      for (const slug of GUIDES) {
        for (const width of [390, 320]) {
          await page.setViewportSize({ width, height: 844 })
          await page.goto(guidePath(slug, lang.prefix))
          await expectSingleH1(page, `${lang.key}/${slug}/${width}`)
          await expectNoPageOverflow(page, width, `${lang.key}/${slug}/${width}`)
        }
      }
    }

    const zoomContext = await browser.newContext({
      viewport: { width: 720, height: 450 },
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
    })
    await zoomContext.addInitScript(() => {
      window.localStorage.setItem('x-docs-theme', 'trading-light')
      window.localStorage.setItem('x-docs-density', 'default')
      window.localStorage.setItem('x-docs-lang', 'en')
    })
    const zoom = await zoomContext.newPage()
    try {
      for (const slug of GUIDES) {
        await zoom.goto(guidePath(slug, '/en'))
        await expectSingleH1(zoom, `zoom en/${slug}`)
        await expectNoPageOverflow(zoom, 720, `zoom en/${slug}`)
      }
    } finally {
      await zoomContext.close()
    }
  })

  test('narrow tables and instruction code scroll locally without widening the page', async ({
    page,
  }) => {
    await setPreferences(page)
    await page.setViewportSize({ width: 320, height: 844 })
    await page.goto('/guides/ai/')
    const artifactScroll = page
      .getByTestId('ai-artifacts')
      .locator('.x-ai-artifact-scroll')
    const instructionPre = page.getByTestId('docs-ai-instruction-1-pre')
    for (const target of [artifactScroll, instructionPre]) {
      await expect(target).toBeVisible()
      const metrics = await target.evaluate((element) => ({
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
      }))
      expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth)
      await target.evaluate((element) => {
        element.scrollLeft = element.scrollWidth
      })
      expect(
        await target.evaluate((element) => element.scrollLeft),
      ).toBeGreaterThan(0)
      await expectNoPageOverflow(page, 320, 'AI local scroll')
    }

    await page.goto('/guides/data-grid/')
    const compareScroll = page
      .getByTestId('datagrid-overview')
      .locator('.x-datagrid-compare-scroll')
    await expect(compareScroll).toBeVisible()
    const metrics = await compareScroll.evaluate((element) => ({
      scrollWidth: element.scrollWidth,
      clientWidth: element.clientWidth,
    }))
    expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth)
    await compareScroll.evaluate((element) => {
      element.scrollLeft = element.scrollWidth
    })
    expect(await compareScroll.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
    await expectNoPageOverflow(page, 320, 'DataGrid local scroll')

    const generatedContent = page.getByTestId('ai-generated-content')
    await page.goto('/guides/ai/')
    await page.getByTestId('ai-generated-details').locator('summary').click()
    await expect(generatedContent).toBeVisible()
    const generatedMetrics = await generatedContent.evaluate((element) => ({
      scrollHeight: element.scrollHeight,
      clientHeight: element.clientHeight,
      overflowY: getComputedStyle(element).overflowY,
    }))
    expect(generatedMetrics.overflowY).not.toBe('auto')
    expect(generatedMetrics.overflowY).not.toBe('scroll')
    expect(generatedMetrics.scrollHeight).toBeLessThanOrEqual(generatedMetrics.clientHeight + 1)
    await expectNoPageOverflow(page, 320, 'AI generated panel')
  })

  test('four guides share document scale, readable links, direct anchors, and guide navigation', async ({
    page,
    request,
  }) => {
    test.setTimeout(180_000)
    await setPreferences(page)
    await page.setViewportSize({ width: 1440, height: 900 })
    for (const lang of LANGS) {
      for (const slug of GUIDES) {
        const label = `${lang.key}/${slug}`
        await page.goto(guidePath(slug, lang.prefix))
        const h1 = await expectSingleH1(page, label)
        const h1Size = await h1.evaluate((element) =>
          Number.parseFloat(getComputedStyle(element).fontSize),
        )
        expect(h1Size, `${label} H1`).toBeGreaterThanOrEqual(32)
        expect(h1Size, `${label} H1`).toBeLessThanOrEqual(36)

        const h2Sizes = await page.locator('.x-guide-page h2').evaluateAll((elements) =>
          elements.map((element) => Number.parseFloat(getComputedStyle(element).fontSize)),
        )
        expect(h2Sizes.length, `${label} H2 count`).toBeGreaterThan(0)
        for (const size of h2Sizes) {
          expect(size, `${label} H2`).toBeGreaterThanOrEqual(20)
          expect(size, `${label} H2`).toBeLessThanOrEqual(26)
        }
        const h3Sizes = await page.locator('.x-guide-page h3').evaluateAll((elements) =>
          elements.map((element) => Number.parseFloat(getComputedStyle(element).fontSize)),
        )
        for (const size of h3Sizes) {
          expect(size, `${label} H3`).toBeGreaterThanOrEqual(14)
          expect(size, `${label} H3`).toBeLessThanOrEqual(19)
        }
        const paragraph = page.locator('.x-guide-lede').first()
        await expect(paragraph, label).toBeVisible()
        const paragraphStyle = await paragraph.evaluate((element) => {
          const style = getComputedStyle(element)
          return {
            fontSize: Number.parseFloat(style.fontSize),
            lineHeight: Number.parseFloat(style.lineHeight),
            color: style.color,
          }
        })
        expect(paragraphStyle.fontSize).toBeGreaterThanOrEqual(14)
        expect(paragraphStyle.fontSize).toBeLessThanOrEqual(16)
        const ratio = paragraphStyle.lineHeight / paragraphStyle.fontSize
        expect(ratio).toBeGreaterThanOrEqual(1.45)
        expect(ratio).toBeLessThanOrEqual(1.75)

        const next = page.getByTestId('guide-next')
        await expect(next, label).toBeVisible()
        const hrefs = await next.locator('a').evaluateAll((anchors) =>
          anchors.map((anchor) => anchor.getAttribute('href') ?? ''),
        )
        expect(hrefs.length, label).toBeGreaterThanOrEqual(2)
        for (const href of hrefs) {
          expect(href.startsWith(lang.prefix === '' ? '/' : '/en/'), `${label} ${href}`).toBe(true)
          expect((await request.get(href)).status(), `${label} ${href}`).toBe(200)
        }

        if (slug === 'ai') {
          const link = page.getByTestId('ai-artifact-llms')
          await expect(link).toBeVisible()
          const linkStyle = await link.evaluate((element) => {
            const style = getComputedStyle(element)
            return {
              color: style.color,
              decoration: style.textDecorationLine,
              parentColor:
                element.parentElement === null
                  ? ''
                  : getComputedStyle(element.parentElement).color,
            }
          })
          expect(linkStyle.decoration).toContain('underline')
          expect(linkStyle.color).not.toBe(linkStyle.parentColor)
          await link.focus()
          await page.keyboard.press('Tab')
          await page.keyboard.press('Shift+Tab')
          await expect(link).toBeFocused()
          expect(
            await link.evaluate((element) => getComputedStyle(element).outlineStyle),
          ).toBe('solid')
        }
      }
    }

    for (const slug of ['ai', 'data-grid'] as const) {
      for (const anchor of SECTION_ANCHORS[slug]) {
        await page.goto(`/en/guides/${slug}/#${anchor}`)
        await expect(page.locator(`#${anchor}`), `#${anchor}`).toHaveCount(1)
        await expectAnchorBelowHeader(page, anchor)
      }
    }
  })

  test('legacy guide URLs and the parse route remain reachable in both languages', async ({
    request,
  }) => {
    for (const slug of GUIDES) {
      for (const prefix of ['', '/en']) {
        const response = await request.get(guidePath(slug, prefix))
        expect(response.status(), `${prefix}/${slug}`).toBe(200)
        expect((await response.text()), `${prefix}/${slug}`).toContain('<main')
      }
    }
  })
})

test.describe('R04 AI guide', () => {
  test('explains the shared fact chain and copies all three agent instruction templates', async ({
    page,
    context,
    request,
  }) => {
    test.setTimeout(180_000)
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await setPreferences(page)
    const manifest = (await (await request.get('/components.json')).json()) as Manifest
    expect(manifest.components.length).toBeGreaterThan(0)

    for (const lang of LANGS) {
      const prefix = lang.prefix
      const aiPath = guidePath('ai', prefix)
      await page.goto(aiPath)
      await expect(page.getByTestId('ai-ready')).toBeVisible()
      await expect(page.getByTestId('ai-ready')).toContainText(/manifest/i)
      await expect(page.getByTestId('ai-ready')).toContainText(/Markdown/i)
      await expect(page.getByTestId('ai-ready')).toContainText(/TSX/i)
      const facts = page.getByTestId('ai-facts')
      await expect(facts).toBeVisible()
      await expect(facts).toContainText(manifest.sourceHash)
      await expect(facts).toContainText(manifest.core.version)

      const steps = page.getByTestId('ai-steps').locator('li')
      await expect(steps).toHaveCount(3)
      const expectedInstructionFragments = ['/components.json', '/docs/components/', '/docs/examples/']
      for (let index = 1; index <= 3; index += 1) {
        const block = page.getByTestId(`docs-ai-instruction-${index}`)
        await expect(block, `instruction ${index}`).toBeVisible()
        const pre = block.locator('pre')
        const copy = block.getByTestId(`docs-ai-instruction-${index}-copy`)
        const raw = (await pre.locator('code').textContent()) ?? ''
        expect(raw.length, `instruction ${index} source`).toBeGreaterThan(0)
        expect(raw, `instruction ${index} artifact reference`).toContain(
          expectedInstructionFragments[index - 1],
        )
        await expect(copy).toHaveText(lang.key === 'en' ? 'Copy code' : '复制代码')
        await copy.click()
        await expect(copy).toHaveText(lang.key === 'en' ? 'Copied' : '已复制')
        await expect(block.getByRole('status')).toContainText(
          lang.key === 'en' ? 'Copied' : '已复制',
        )
        await expect
          .poll(() => page.evaluate(() => navigator.clipboard.readText()))
          .toBe(raw)
      }

      const llmsPath = lang.key === 'en' ? '/llms-en.txt' : '/llms.txt'
      const markdownPath =
        lang.key === 'en' ? '/docs/components/en/button.md' : '/docs/components/button.md'
      const tsxPath = '/docs/examples/button/basic.tsx'
      const humanPath = `${prefix}/components/button/`
      const artifactLinks = {
        human: page.getByTestId('ai-artifact-human'),
        markdown: page.getByTestId('ai-artifact-markdown'),
        tsx: page.getByTestId('ai-artifact-tsx'),
        json: page.getByTestId('ai-artifact-json'),
        llms: page.getByTestId('ai-artifact-llms'),
      }
      for (const link of Object.values(artifactLinks)) {
        await expect(link).toBeVisible()
      }
      expect(await artifactLinks.human.getAttribute('href')).toBe(humanPath)
      expect(await artifactLinks.markdown.getAttribute('href')).toBe(markdownPath)
      expect(await artifactLinks.tsx.getAttribute('href')).toBe(tsxPath)
      expect(await artifactLinks.json.getAttribute('href')).toBe('/components.json')
      expect(await artifactLinks.llms.getAttribute('href')).toBe(llmsPath)

      const llmsResponse = await request.get(llmsPath)
      expect(llmsResponse.status()).toBe(200)
      expect(llmsResponse.headers()['content-type']).toContain('text/plain')
      expect(await llmsResponse.text()).toContain('# XUI')
      const jsonResponse = await request.get('/components.json')
      expect(jsonResponse.status()).toBe(200)
      expect(jsonResponse.headers()['content-type']).toContain('application/json')
      expect((await jsonResponse.json()) as Manifest).toHaveProperty('components')
      const markdownResponse = await request.get(markdownPath)
      expect(markdownResponse.status()).toBe(200)
      expect(markdownResponse.headers()['content-type']).toMatch(/text\/markdown|text\/plain/)
      expect(await markdownResponse.text()).toContain('slug: button')
      const tsxResponse = await request.get(tsxPath)
      expect(tsxResponse.status()).toBe(200)
      expect(tsxResponse.headers()['content-type'] ?? '').not.toContain('text/html')
      expect(await tsxResponse.text()).toContain('data-testid="example-button-basic"')
      const humanResponse = await request.get(humanPath)
      expect(humanResponse.status()).toBe(200)
      expect(humanResponse.headers()['content-type']).toContain('text/html')

      const generated = page.getByTestId('ai-generated-guide')
      await expect(generated).toBeVisible()
      await expect(generated).toContainText(
        lang.key === 'en' ? 'Full generated guide' : '完整生成指南',
      )
      await expect(page.getByTestId('ai-raw-llms-link')).toHaveAttribute('href', llmsPath)
    }

    await page.goto('/guides/ai/')
    await page.evaluate(() => {
      ;(window as unknown as { __aiClickMarker?: string }).__aiClickMarker = 'alive'
    })
    const llmsLink = page.getByTestId('ai-artifact-llms')
    const llmsResponsePromise = page.waitForResponse(
      (response) => new URL(response.url()).pathname === '/llms.txt',
    )
    await llmsLink.click()
    const llmsResponse = await llmsResponsePromise
    expect(llmsResponse.status()).toBe(200)
    expect(llmsResponse.headers()['content-type']).toContain('text/plain')
    await expect(page).toHaveURL(/\/llms\.txt$/)
    expect(
      await page.evaluate(
        () => (window as unknown as { __aiClickMarker?: string }).__aiClickMarker ?? null,
      ),
    ).toBeNull()
  })

  test('AI guide keeps its steps, links, templates, and generated source readable without JavaScript', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    try {
      await page.goto('/en/guides/ai/')
      await expect(page.locator('main h1')).toHaveCount(1)
      await expect(page.getByTestId('ai-ready')).toBeVisible()
      await expect(page.getByTestId('ai-steps').locator('li')).toHaveCount(3)
      await expect(page.getByTestId('docs-ai-instruction-1-pre')).toBeVisible()
      await expect(page.getByTestId('ai-artifact-llms')).toBeVisible()
      await expect(page.getByTestId('ai-artifact-json')).toBeVisible()
      const details = page.getByTestId('ai-generated-details')
      await expect(details).not.toHaveAttribute('open', '')
      await details.locator('summary').click()
      await expect(details).toHaveAttribute('open', '')
      await expect(
        page.getByTestId('ai-generated-guide').getByText(/Machine-readable manifest/i),
      ).toBeVisible()
      await expect(page.getByTestId('ai-raw-llms-link')).toHaveAttribute('href', '/llms-en.txt')
    } finally {
      await context.close()
    }
  })
})

test.describe('R04 DataGrid guide', () => {
  test('states beta scope, renders five real examples, and links playground, terminal, and reference entry points', async ({
    page,
    request,
  }) => {
    test.setTimeout(180_000)
    await setPreferences(page)
    const manifest = (await (await request.get('/components.json')).json()) as Manifest
    for (const lang of LANGS) {
      const prefix = lang.prefix
      await page.goto(guidePath('data-grid', prefix))
      await expect(page.getByTestId('datagrid-overview')).toBeVisible()
      const facts = page.getByTestId('datagrid-facts')
      await expect(facts).toContainText(manifest.dataGrid.package)
      await expect(facts).toContainText(manifest.dataGrid.version)
      await expect(facts).toContainText(/beta/i)
      await expect(page.getByTestId('datagrid-overview')).toContainText(/Table/i)
      await expect(page.getByTestId('datagrid-overview')).toContainText(
        lang.key === 'en' ? /row identity/i : /行标识/,
      )

      const examples = page.getByTestId('docs-examples-section')
      await expect(examples).toBeVisible()
      for (const id of DATAGRID_EXAMPLES) {
        const frame = page.getByTestId(`docs-example-data-grid-${id}`)
        await expect(frame, `${lang.key} data-grid/${id}`).toBeVisible()
        await expect(frame.getByRole('heading', { level: 3 })).not.toHaveText('')
      }
      await expect(page.locator('[data-testid^="docs-example-data-grid-"]')).toHaveCount(5)
      await expect(page.getByTestId('docs-example-data-grid-basic').getByRole('grid')).toBeVisible()

      const gridLink = page.getByTestId('datagrid-playground-grid')
      const stressLink = page.getByTestId('datagrid-playground-stress')
      await expect(gridLink).toHaveAttribute('href', `${prefix}/design-system/#grid`)
      await expect(stressLink).toHaveAttribute('href', `${prefix}/design-system/#grid-stress`)
      for (const href of [
        `${prefix}/design-system/`,
        `${prefix}/design-system/`,
        `${prefix}/live-demo/`,
      ]) {
        expect((await request.get(href)).status(), href).toBe(200)
      }

      const terminal = page.getByTestId('datagrid-terminal-link')
      await expect(terminal).toHaveAttribute('href', `${prefix}/live-demo/`)
      await expect(page.getByTestId('datagrid-playground')).toContainText(
        lang.key === 'en' ? /simulated/i : /模拟/,
      )

      await expect(page.getByTestId('datagrid-limits')).toBeVisible()
      await expect(page.getByTestId('datagrid-limits')).toContainText(
        lang.key === 'en' ? /filter/i : /过滤/,
      )
      await expect(page.getByTestId('datagrid-limits')).toContainText(
        lang.key === 'en' ? /group/i : /分组/,
      )
      await expect(page.getByTestId('datagrid-limits')).toContainText(
        lang.key === 'en' ? /edit/i : /编辑/,
      )
      await expect(page.getByTestId('datagrid-limits')).toContainText(
        lang.key === 'en' ? /dynamic row height/i : /动态行高/,
      )

      const api = page.getByTestId('datagrid-reference-api')
      const markdownPath =
        lang.key === 'en'
          ? '/docs/components/en/data-grid.md'
          : '/docs/components/data-grid.md'
      await expect(page.getByTestId('datagrid-reference').locator('pre code')).toContainText(
        '@xunserver/xui/data-grid/styles.css',
      )
      await expect(api).toHaveAttribute('href', `${prefix}/components/data-grid/#api`)
      const markdown = page.getByTestId('datagrid-reference-markdown')
      await expect(markdown).toHaveAttribute('href', markdownPath)
      await expect(page.getByTestId('datagrid-reference-manifest')).toHaveAttribute(
        'href',
        '/components.json',
      )
      const llmsPath = lang.key === 'en' ? '/llms-en.txt' : '/llms.txt'
      await expect(page.getByTestId('datagrid-reference-llms')).toHaveAttribute('href', llmsPath)
      const markdownResponse = await request.get(markdownPath)
      expect(markdownResponse.status()).toBe(200)
      expect(await markdownResponse.text()).toContain('slug: data-grid')
      expect((await request.get(`${prefix}/components/data-grid/`)).status()).toBe(200)
      expect((await request.get('/components.json')).status()).toBe(200)
    }
  })

  test('DataGrid example source stays copyable and matches the published TSX', async ({
    page,
    context,
    request,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await setPreferences(page)
    await page.goto('/en/guides/data-grid/')
    const frame = page.getByTestId('docs-example-data-grid-basic')
    await frame.locator('summary').click()
    const pre = frame.locator('pre')
    await expect(pre).toBeVisible()
    const rawResponse = await request.get('/docs/examples/data-grid/basic.tsx')
    expect(rawResponse.status()).toBe(200)
    const raw = await rawResponse.text()
    await expect(pre.locator('code')).toHaveText(raw)
    await frame.getByTestId('docs-copy-data-grid-basic').click()
    await expect(frame.getByTestId('docs-copy-data-grid-basic')).toHaveText('Copied')
    await expect(frame.getByTestId('docs-copy-data-grid-basic-status')).toContainText('Copied')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(raw)
    await expect(frame.locator('a[href$="/docs/examples/data-grid/basic.tsx"]')).toBeVisible()
  })
})
