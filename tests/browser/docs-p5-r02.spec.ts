import { expect, test, type Page } from '@playwright/test'

interface ManifestProp {
  name: string
  type: string
  optional: boolean
  default?: string
  description: string
  descriptionZh: string
}

interface ManifestPart {
  name: string
  propsType: string
  element: string
  nativeElement: string | null
  nativeProps: Array<{ name: string; note: string; noteZh: string }>
  props: ManifestProp[]
}

interface ManifestComponent {
  name: string
  nameZh: string
  slug: string
  category: string
  package: string
  importPath: string
  imports: string[]
  stability: 'stable' | 'beta' | 'experimental'
  since: string
  summary: string
  summaryZh: string
  contentLocale: 'zh-CN' | null
  parts: ManifestPart[]
  typeShapes: Array<{ name: string; declaration: string }>
  classes: string[]
  dataAttributes: string[]
  cssVariables: string[]
  examples: Array<{ id: string }>
  docs: string
  docsEn: string
}

interface Manifest {
  components: ManifestComponent[]
}

const SECTION_IDS = [
  'examples',
  'when-to-use',
  'notes',
  'api',
  'theming',
  'accessibility',
  'related',
] as const

const CATEGORY_LABELS: Record<'zh' | 'en', Record<string, string>> = {
  zh: {
    actions: '操作',
    forms: '表单',
    overlay: '浮层',
    navigation: '导航',
    feedback: '反馈',
    display: '展示',
    desktop: '桌面',
    data: '数据',
    utility: '工具',
    'data-grid': '数据网格（beta）',
  },
  en: {
    actions: 'Actions',
    forms: 'Forms',
    overlay: 'Overlay',
    navigation: 'Navigation',
    feedback: 'Feedback',
    display: 'Display',
    desktop: 'Desktop',
    data: 'Data',
    utility: 'Utility',
    'data-grid': 'DataGrid (beta)',
  },
}

const CATEGORY_ANCHORS: Record<string, string> = {
  actions: 'controls',
  forms: 'p1-components',
  overlay: 'overlays',
  feedback: 'p2-feedback',
  navigation: 'navigation',
  desktop: 'desktop',
  display: 'display',
  data: 'data',
  utility: 'tools',
  'data-grid': 'grid',
}

const STATUS_LABELS: Record<'zh' | 'en', Record<ManifestComponent['stability'], string>> = {
  zh: { stable: '稳定', beta: 'Beta', experimental: '实验性' },
  en: { stable: 'Stable', beta: 'Beta', experimental: 'Experimental' },
}

type Lang = 'zh' | 'en'

async function setPreferences(page: Page, lang: Lang = 'zh') {
  await page.addInitScript((value) => {
    window.localStorage.setItem('x-docs-theme', 'trading-dark')
    window.localStorage.setItem('x-docs-density', 'default')
    window.localStorage.setItem('x-docs-lang', value)
  }, lang)
}

function localizedName(component: ManifestComponent, lang: Lang): string {
  return lang === 'zh' ? component.nameZh || component.name : component.name
}

function localizedSummary(component: ManifestComponent, lang: Lang): string {
  return lang === 'zh' ? component.summaryZh || component.summary : component.summary
}

function normalizeText(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

function htmlToText(html: string): string {
  return normalizeText(
    html
      .replace(/<script[\s\S]*?<\/script>/g, ' ')
      .replace(/<style[\s\S]*?<\/style>/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&quot;/g, '"')
      .replace(/&#x27;|&#39;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&'),
  )
}

function componentRoute(component: ManifestComponent, lang: Lang): string {
  return lang === 'zh' ? component.docs : component.docsEn
}

function prefixFor(lang: Lang): string {
  return lang === 'en' ? '/en' : ''
}

test.describe('R02 component header and full page contract', () => {
  test('every manifest entry has a complete bilingual header, sections, imports, and public hooks', async ({
    page,
    request,
  }) => {
    test.setTimeout(240_000)
    const manifest = (await (await request.get('/components.json')).json()) as Manifest
    expect(manifest.components.length).toBeGreaterThanOrEqual(45)

    await setPreferences(page)
    for (const component of manifest.components) {
      for (const lang of ['zh', 'en'] as const) {
        const label = `${component.slug} ${lang}`
        await page.goto(componentRoute(component, lang))
        await expect(page.locator('main h1'), label).toBeVisible()

        const crumb = page.getByTestId('docs-breadcrumb')
        await expect(crumb, label).toBeVisible()
        const crumbLinks = crumb.locator('a')
        await expect(crumbLinks, label).toHaveCount(2)
        const crumbHrefs = await crumbLinks.evaluateAll((links) =>
          links.map((link) => link.getAttribute('href') ?? ''),
        )
        const prefix = prefixFor(lang)
        expect(crumbHrefs[0], `${label} components crumb`).toBe(`${prefix}/components/`)
        expect(crumbHrefs[1], `${label} category crumb`).toBe(
          `${prefix}/design-system/#${CATEGORY_ANCHORS[component.category]}`,
        )
        const crumbItems = await crumb.locator('li').allTextContents()
        expect(crumbItems[0], `${label} components label`).toContain(
          lang === 'zh' ? '组件' : 'Components',
        )
        expect(crumbItems[1], `${label} category label`).toContain(
          CATEGORY_LABELS[lang][component.category],
        )
        await expect(crumb.locator('[aria-current="page"]'), label).toHaveText(
          localizedName(component, lang),
        )

        const heading = page.locator('main h1')
        await expect(heading, label).toContainText(localizedName(component, lang))
        if (lang === 'zh' && component.nameZh !== component.name) {
          await expect(heading.locator('.docs-title-en'), label).toHaveText(component.name)
        }

        await expect(page.getByTestId('docs-summary'), label).toHaveText(
          localizedSummary(component, lang),
        )

        const meta = page.getByTestId('docs-component-meta')
        await expect(meta, label).toBeVisible()
        await expect(meta.getByTestId('docs-status'), label).toHaveText(
          STATUS_LABELS[lang][component.stability],
        )
        await expect(meta, label).toContainText(component.package)
        await expect(meta, label).toContainText(component.since)
        for (const specifier of component.imports) {
          await expect(meta, `${label} ${specifier}`).toContainText(specifier)
        }

        const importBlock = page.getByTestId('docs-import')
        await expect(importBlock, label).toBeVisible()
        const importCode = ((await importBlock.locator('pre code').textContent()) ?? '').trim()
        const importMatch = /^import \{ ([A-Za-z0-9_]+) \} from '(@xunserver\/xui(?:\/[a-z0-9-]+)?)'$/.exec(
          importCode,
        )
        expect(importMatch, `${label} import ${importCode}`).not.toBeNull()
        expect(component.imports, `${label} import specifier`).toContain(importMatch?.[2] ?? '')

        const quickLinks = page.getByTestId('docs-quick-links')
        await expect(quickLinks, label).toBeVisible()
        await expect(quickLinks.locator('a[href="#examples"]'), label).toHaveCount(1)
        await expect(quickLinks.locator('a[href="#api"]'), label).toHaveCount(1)

        await expect(page.getByTestId('docs-source-links'), label).toBeVisible()

        for (const id of SECTION_IDS) {
          await expect(page.locator(`#${id}`), `${label} #${id}`).toHaveCount(1)
        }

        if (lang === 'zh' && component.contentLocale === null) {
          await expect(page.getByTestId('docs-content-notice'), label).toBeVisible()
        } else {
          await expect(page.getByTestId('docs-content-notice'), label).toHaveCount(0)
        }

        const theming = await page.getByTestId('docs-theming').evaluate((root) => ({
          classes: [...root.querySelectorAll('[data-testid="docs-theming-classes"] li code')].map(
            (element) => element.textContent ?? '',
          ),
          dataAttributes: [
            ...root.querySelectorAll('[data-testid="docs-theming-data"] li code'),
          ].map((element) => element.textContent ?? ''),
          cssVariables: [
            ...root.querySelectorAll('[data-testid="docs-theming-css"] li code'),
          ].map((element) => element.textContent ?? ''),
        }))
        expect(theming.classes, `${label} classes`).toEqual(component.classes)
        expect(theming.dataAttributes, `${label} data attributes`).toEqual(
          component.dataAttributes,
        )
        expect(theming.cssVariables, `${label} css variables`).toEqual(component.cssVariables)
      }
    }
  })

  test('SSR HTML for every component matches manifest content and sections', async ({ request }) => {
    test.setTimeout(180_000)
    const manifest = (await (await request.get('/components.json')).json()) as Manifest
    for (const component of manifest.components) {
      for (const lang of ['zh', 'en'] as const) {
        const route = componentRoute(component, lang)
        const response = await request.get(route)
        expect(response.status(), route).toBe(200)
        const html = await response.text()
        const text = htmlToText(html)
        expect(html, route).toContain('data-testid="docs-breadcrumb"')
        expect(html, route).toContain('data-testid="docs-summary"')
        expect(html, route).toContain('data-testid="docs-import"')
        expect(html, route).toContain('data-testid="docs-props"')
        expect(html, route).toContain('data-testid="docs-theming"')
        expect(text, `${route} name`).toContain(localizedName(component, lang))
        expect(text, `${route} summary`).toContain(normalizeText(localizedSummary(component, lang)))
        expect(text, `${route} package`).toContain(component.package)
        expect(text, `${route} since`).toContain(component.since)
        for (const id of SECTION_IDS) {
          expect(html, `${route} #${id}`).toContain(`id="${id}"`)
        }
        for (const example of component.examples) {
          expect(html, `${route} example ${example.id}`).toContain(
            `data-testid="docs-example-${component.slug}-${example.id}"`,
          )
        }
        for (const hook of [
          ...component.classes,
          ...component.dataAttributes,
          ...component.cssVariables,
        ]) {
          expect(text, `${route} hook ${hook}`).toContain(hook)
        }
      }
    }

    const markdown = await request.get('/docs/components/button.md')
    expect(markdown.status()).toBe(200)
    expect(await markdown.text()).toContain('slug: button')
    const example = await request.get('/docs/examples/data-grid/basic.tsx')
    expect(example.status()).toBe(200)
    expect(await example.text()).toContain('data-testid="example-data-grid-basic"')
    const englishMarkdown = await request.get('/docs/components/en/data-grid.md')
    expect(englishMarkdown.status()).toBe(200)
    expect(await englishMarkdown.text()).toContain('#### `DataGridHandle`')
  })
})

test.describe('R02 API, types, and public hooks', () => {
  test('DataGrid, Popover, Tooltip, and Tabs expose complete contracts without empty defaults', async ({
    page,
    context,
    request,
  }) => {
    test.setTimeout(120_000)
    const manifest = (await (await request.get('/components.json')).json()) as Manifest
    const bySlug = new Map(manifest.components.map((component) => [component.slug, component]))
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await setPreferences(page, 'en')

    const assertPartProps = async (component: ManifestComponent, partName: string) => {
      const part = component.parts.find((entry) => entry.name === partName)
      expect(part, `${component.slug} part ${partName}`).toBeDefined()
      if (part === undefined) return
      const partLocator = page.locator(`[data-x-part="${partName}"]`)
      await expect(partLocator, `${component.slug} ${partName}`).toHaveCount(1)
      const rows = partLocator.locator('tr[data-x-prop]')
      await expect(rows, `${component.slug} ${partName} rows`).toHaveCount(part.props.length)
      for (const prop of part.props) {
        const row = partLocator.locator(`tr[data-x-prop="${prop.name}"]`)
        await expect(row, `${component.slug} ${partName}.${prop.name}`).toHaveCount(1)
        const nameCell = row.locator('th')
        await expect(nameCell, `${component.slug}.${prop.name} name`).toContainText(prop.name)
        if (prop.optional) {
          await expect(nameCell, `${component.slug}.${prop.name} optional`).toContainText(
            /optional/i,
          )
        } else {
          await expect(nameCell, `${component.slug}.${prop.name} required`).toContainText(
            /required/i,
          )
        }
        const cells = row.locator('td')
        if (prop.description.length > 0) {
          await expect(cells.nth(0), `${component.slug}.${prop.name} description`).not.toBeEmpty()
        }
        await expect(cells.nth(1), `${component.slug}.${prop.name} type`).toHaveText(prop.type)
        const defaultCell = cells.nth(2)
        if (prop.default === undefined) {
          await expect(defaultCell, `${component.slug}.${prop.name} default`).toHaveText('—')
          await expect(
            defaultCell.locator('code'),
            `${component.slug}.${prop.name} default code`,
          ).toHaveCount(0)
        } else {
          await expect(
            defaultCell.locator('code'),
            `${component.slug}.${prop.name} default`,
          ).toHaveText(prop.default)
        }
      }
    }

    const assertNoEmptyDefaultCode = async (label: string) => {
      const empty = await page.locator('tr[data-x-prop] td:last-child code').evaluateAll((nodes) =>
        nodes.filter((node) => (node.textContent ?? '').trim().length === 0).length,
      )
      expect(empty, `${label} empty default code`).toBe(0)
      const emptyCells = await page.locator('tr[data-x-prop] td:last-child').evaluateAll((nodes) =>
        nodes.filter((node) => (node.textContent ?? '').trim().length === 0).length,
      )
      expect(emptyCells, `${label} empty default cell`).toBe(0)
    }

    const dataGrid = bySlug.get('data-grid')
    expect(dataGrid).toBeDefined()
    if (dataGrid !== undefined) {
      await page.goto('/en/components/data-grid/')
      await expect(page.locator('main h1')).toHaveText('DataGrid')
      await assertPartProps(dataGrid, 'DataGrid')
      await assertNoEmptyDefaultCode('data-grid')
      for (const shapeName of ['DataGridState', 'DataGridColumn', 'DataGridHandle']) {
        const shape = dataGrid.typeShapes.find((entry) => entry.name === shapeName)
        expect(shape, shapeName).toBeDefined()
        const block = page.getByTestId(`docs-type-shape-${shapeName}`)
        await expect(block, shapeName).toBeVisible()
        await expect(
          page.locator(`[data-x-prop-shape="${shapeName}"] h4`),
          `${shapeName} heading`,
        ).toContainText(shapeName)
        const pre = block.locator('pre')
        await expect(pre).toHaveAttribute('role', 'region')
        await expect(pre).toHaveAttribute('tabindex', '0')
        await expect(pre.locator('code'), shapeName).toHaveText(shape?.declaration ?? '')
      }
      const handleShape = dataGrid.typeShapes.find((entry) => entry.name === 'DataGridHandle')
      const handleBlock = page.getByTestId('docs-type-shape-DataGridHandle')
      await handleBlock.getByTestId('docs-type-shape-DataGridHandle-copy').click()
      await expect(handleBlock.getByTestId('docs-type-shape-DataGridHandle-copy')).toHaveText(
        'Copied',
      )
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        handleShape?.declaration ?? '',
      )
    }

    const popover = bySlug.get('popover')
    expect(popover).toBeDefined()
    if (popover !== undefined) {
      await page.goto('/en/components/popover/')
      await assertPartProps(popover, 'Popover.Content')
      await assertNoEmptyDefaultCode('popover')
    }

    const tooltip = bySlug.get('tooltip')
    expect(tooltip).toBeDefined()
    if (tooltip !== undefined) {
      await page.goto('/en/components/tooltip/')
      await assertPartProps(tooltip, 'Tooltip.Provider')
      await assertPartProps(tooltip, 'Tooltip.Content')
      await assertPartProps(tooltip, 'Tooltip.Trigger')
      await assertNoEmptyDefaultCode('tooltip')
    }

    const tabs = bySlug.get('tabs')
    expect(tabs).toBeDefined()
    if (tabs !== undefined) {
      await page.goto('/en/components/tabs/')
      await assertPartProps(tabs, 'Tabs.Root')
      await assertPartProps(tabs, 'Tabs.List')
      await assertPartProps(tabs, 'Tabs.Trigger')
      await assertPartProps(tabs, 'Tabs.Content')
      await assertNoEmptyDefaultCode('tabs')
      const activation = page.locator('[data-x-part="Tabs.Root"] tr[data-x-prop="activationMode"]')
      await expect(activation.locator('td').nth(1)).toHaveText("'automatic' | 'manual'")
      await expect(activation.locator('td').nth(2)).toHaveText('—')
    }
  })

  test('long API types and declarations stay readable at 320, 390, and 200% zoom', async ({
    page,
    browser,
    request,
  }) => {
    test.setTimeout(120_000)
    const manifest = (await (await request.get('/components.json')).json()) as Manifest
    const bySlug = new Map(manifest.components.map((component) => [component.slug, component]))
    const dataGrid = bySlug.get('data-grid')
    const tooltip = bySlug.get('tooltip')
    expect(dataGrid).toBeDefined()
    expect(tooltip).toBeDefined()
    const columnShape = dataGrid?.typeShapes.find((shape) => shape.name === 'DataGridColumn')
    expect(columnShape).toBeDefined()
    await setPreferences(page, 'en')

    for (const width of [390, 320]) {
      const label = `data-grid ${width}px`
      await page.setViewportSize({ width, height: 844 })
      await page.goto('/en/components/data-grid/')
      await expect(page.locator('main h1'), label).toHaveText('DataGrid')
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        `${label} page width`,
      ).toBeLessThanOrEqual(width + 1)

      const scroller = page.locator('#api .x-table-scroll').first()
      await expect(scroller, label).toBeVisible()
      await expect(scroller, label).toHaveAttribute('role', 'region')
      await expect(scroller, label).toHaveAttribute('tabindex', '0')
      expect(
        await scroller.evaluate((element) => element.scrollWidth > element.clientWidth),
        `${label} local table scroll`,
      ).toBe(true)
      await scroller.focus()
      await page.keyboard.press('End')
      await expect
        .poll(() => scroller.evaluate((element) => element.scrollLeft))
        .toBeGreaterThan(0)
      await page.keyboard.press('Home')
      await expect.poll(() => scroller.evaluate((element) => element.scrollLeft)).toBe(0)

      const block = page.getByTestId('docs-type-shape-DataGridColumn')
      const pre = block.locator('pre')
      await expect(pre.locator('code'), `${label} declaration`).toHaveText(
        columnShape?.declaration ?? '',
      )
      expect(
        await pre.evaluate((element) => element.scrollWidth > element.clientWidth),
        `${label} local declaration scroll`,
      ).toBe(true)
      await pre.focus()
      await page.keyboard.press('End')
      await expect
        .poll(() => pre.evaluate((element) => element.scrollLeft))
        .toBeGreaterThan(0)
      await page.keyboard.press('Home')
      await expect.poll(() => pre.evaluate((element) => element.scrollLeft)).toBe(0)
    }

    await page.setViewportSize({ width: 320, height: 844 })
    await page.goto('/en/components/tooltip/')
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      'tooltip 320 page width',
    ).toBeLessThanOrEqual(321)
    const viewportPadding = tooltip?.parts
      .find((part) => part.name === 'Tooltip.Content')
      ?.props.find((prop) => prop.name === 'viewportPadding')
    expect(viewportPadding).toBeDefined()
    const typeCell = page
      .locator('[data-x-part="Tooltip.Content"] tr[data-x-prop="viewportPadding"] td')
      .nth(1)
    await expect(typeCell).toHaveText(viewportPadding?.type ?? '')
    const typeStyle = await typeCell.locator('code').evaluate((element) => {
      const style = getComputedStyle(element)
      return { textOverflow: style.textOverflow, overflow: style.overflow }
    })
    expect(typeStyle.textOverflow).not.toBe('ellipsis')
    expect(typeStyle.overflow).not.toBe('hidden')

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
      await zoom.goto('/en/components/data-grid/')
      await expect(zoom.locator('main h1')).toHaveText('DataGrid')
      expect(
        await zoom.evaluate(() => document.documentElement.scrollWidth),
        '200% zoom page width',
      ).toBeLessThanOrEqual(721)
      await expect(zoom.locator('#api .x-table-scroll').first()).toHaveAttribute('tabindex', '0')
      const zoomBlock = zoom.getByTestId('docs-type-shape-DataGridColumn')
      await expect(zoomBlock).toBeVisible()
      await expect(zoomBlock.locator('pre')).toHaveAttribute('tabindex', '0')
    } finally {
      await zoomContext.close()
    }
  })

  test('header typography, import copy, source links, and status emphasis meet the reading spec', async ({
    page,
    context,
    request,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await setPreferences(page, 'zh')
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/components/button/')

    const headingSize = await page
      .locator('main h1')
      .evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize))
    expect(headingSize).toBeGreaterThanOrEqual(32)
    expect(headingSize).toBeLessThanOrEqual(36)
    const summarySize = await page
      .getByTestId('docs-summary')
      .evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize))
    expect(summarySize).toBeGreaterThanOrEqual(14)
    expect(summarySize).toBeLessThanOrEqual(16)

    const importBlock = page.getByTestId('docs-import')
    const snippet = ((await importBlock.locator('pre code').textContent()) ?? '').trim()
    expect(snippet).toBe("import { Button } from '@xunserver/xui'")
    await importBlock.getByTestId('docs-import-copy').click()
    await expect(importBlock.getByTestId('docs-import-copy')).toHaveText('已复制')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(snippet)

    const quickLinks = page.getByTestId('docs-quick-links')
    await expect(quickLinks.locator('a[href="#examples"]')).toHaveCount(1)
    await expect(quickLinks.locator('a[href="#api"]')).toHaveCount(1)
    await quickLinks.locator('a[href="#api"]').click()
    await expect(page).toHaveURL(/#api$/)

    const sourceLinks = page.getByTestId('docs-source-links')
    await expect(sourceLinks.locator('a[href$="/docs/components/button.md"]')).toHaveCount(1)
    await expect(sourceLinks.locator('a[href$="/components.json"]')).toHaveCount(1)
    const markdown = await request.get('/docs/components/button.md')
    expect(markdown.status()).toBe(200)
    expect(await markdown.text()).toContain('slug: button')

    const stable = page.locator('.docs-component-intro [data-testid="docs-status"]')
    await expect(stable).toHaveCount(1)
    await expect(stable).toHaveText('稳定')
    const stableStyle = await stable.evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        borderTopStyle: style.borderTopStyle,
        borderTopWidth: style.borderTopWidth,
        backgroundColor: style.backgroundColor,
      }
    })
    expect(
      stableStyle.borderTopStyle === 'none' || stableStyle.borderTopWidth === '0px',
      'stable status is not highlighted',
    ).toBe(true)
    expect(
      stableStyle.backgroundColor === 'rgba(0, 0, 0, 0)' ||
        stableStyle.backgroundColor === 'transparent',
      'stable status has no pill background',
    ).toBe(true)

    await page.goto('/en/components/data-grid/')
    const beta = page.locator('.docs-component-intro [data-testid="docs-status"]')
    await expect(beta).toHaveCount(1)
    await expect(beta).toHaveText('Beta')
    const betaStyle = await beta.evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        borderTopStyle: style.borderTopStyle,
        borderTopWidth: Number.parseFloat(style.borderTopWidth),
        fontSize: Number.parseFloat(style.fontSize),
      }
    })
    expect(betaStyle.borderTopStyle, 'beta badge border').toBe('solid')
    expect(betaStyle.borderTopWidth).toBeGreaterThan(0)
    expect(betaStyle.fontSize).toBeLessThanOrEqual(12)

    await page.goto('/en/components/locale/')
    expect(((await page.getByTestId('docs-import').locator('pre code').textContent()) ?? '').trim()).toBe(
      "import { LocaleProvider } from '@xunserver/xui'",
    )
    await page.goto('/en/components/data-grid/')
    expect(((await page.getByTestId('docs-import').locator('pre code').textContent()) ?? '').trim()).toBe(
      "import { DataGrid } from '@xunserver/xui/data-grid'",
    )
  })

  test('DataGrid header, API props, and type declarations stay readable without JavaScript', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/en/components/data-grid/')
    await expect(page.getByTestId('docs-breadcrumb')).toBeVisible()
    await expect(page.locator('main h1')).toHaveText('DataGrid')
    await expect(page.getByTestId('docs-props')).toBeVisible()
    await expect(page.getByTestId('docs-type-shapes')).toBeVisible()
    const handle = page.getByTestId('docs-type-shape-DataGridHandle')
    await expect(handle).toBeVisible()
    expect((await handle.locator('pre code').textContent()) ?? '').toContain(
      'setColumnSize(columnId: string, width: number): void',
    )
    await context.close()
  })
})
