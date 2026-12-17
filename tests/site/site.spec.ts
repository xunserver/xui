import AxeBuilder from '@axe-core/playwright'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import path from 'node:path'
import { expect, test } from '@playwright/test'

const root = process.cwd()
const coreVersion = (JSON.parse(readFileSync(path.join(root, 'packages/xui/package.json'), 'utf8')) as { version: string }).version
const manifest = JSON.parse(readFileSync(path.join(root, 'apps/docs/public/components.json'), 'utf8')) as { components: Array<{ slug: string; importPath: string; package: string }>; dataGrid: { version: string } }

const ROOT_SERVER_MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.tsx': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}

async function startRootDocsServer() {
  execFileSync(process.execPath, [path.join(root, 'scripts/docs/build-site.mjs')], {
    cwd: root,
    env: { ...process.env, X_SITE_BASE: '/' },
    stdio: 'ignore',
  })
  const docsDist = path.join(root, 'apps/docs/dist')
  const server = createServer((request, response) => {
    const url = new URL(request.url ?? '/', 'http://127.0.0.1')
    let relative = decodeURIComponent(url.pathname).replace(/^\/+/, '')
    if (relative === '' || relative.endsWith('/')) relative += 'index.html'
    const file = path.resolve(docsDist, relative)
    if (!file.startsWith(docsDist + path.sep) || !existsSync(file) || !statSync(file).isFile()) {
      response.writeHead(404, { 'content-type': 'text/html; charset=utf-8' })
      response.end('<!doctype html><html><body><h1>Not found</h1></body></html>')
      return
    }
    response.writeHead(200, {
      'content-type': ROOT_SERVER_MIME[path.extname(file)] ?? 'application/octet-stream',
    })
    response.end(readFileSync(file))
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  if (address === null || typeof address === 'string') throw new Error('missing server address')
  return {
    origin: `http://127.0.0.1:${address.port}`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  }
}

async function expectBasedLinks(page: import('@playwright/test').Page) {
  const hrefs = await page.locator('a[href]').evaluateAll((anchors) =>
    anchors.map((anchor) => anchor.getAttribute('href') ?? ''),
  )
  for (const href of hrefs) {
    if (href.startsWith('/') && !href.startsWith('/xui/')) {
      throw new Error(`root-absolute link in /xui site: ${href}`)
    }
  }
}

async function expectLocaleLinks(
  page: import('@playwright/test').Page,
  lang: 'zh' | 'en',
) {
  const hrefs = await page
    .locator('a[href]:not(.docs-language-toggle)')
    .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute('href') ?? ''))
  const componentOrGuide = hrefs.filter((href) =>
    /^\/xui\/(en\/)?(components|guides)\//.test(href),
  )
  expect(componentOrGuide.length).toBeGreaterThan(0)
  for (const href of componentOrGuide) {
    if (lang === 'zh') {
      expect(href, href).not.toMatch(/^\/xui\/en\/(components|guides)\//)
    } else {
      expect(href, href).toMatch(/^\/xui\/en\/(components|guides)\//)
    }
  }
}

async function expectAnchorBelowHeader(
  page: import('@playwright/test').Page,
  id: string,
) {
  await expect
    .poll(
      async () =>
        page.evaluate((targetId) => {
          const header = document.querySelector('.docs-header')
          const target = document.getElementById(targetId)
          if (!(header instanceof HTMLElement) || !(target instanceof HTMLElement)) return false
          const headerStyle = getComputedStyle(document.documentElement)
          const configured = Number.parseFloat(headerStyle.getPropertyValue('--docs-header'))
          const headerBottom = header.getBoundingClientRect().bottom
          const targetTop = target.getBoundingClientRect().top
          if (!Number.isFinite(configured) || configured <= 0) return false
          if (Math.abs(header.getBoundingClientRect().height - configured) > 2) return false
          const atBottom =
            window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
          return targetTop >= headerBottom - 1 && (targetTop <= headerBottom + 96 || atBottom)
        }, id),
      { timeout: 5000, message: `#${id} should settle below the sticky header` },
    )
    .toBe(true)
}

test('serves prerendered routes, assets, and AI artifacts under /xui/', async ({ page, request }) => {
  const response = await page.goto('./')
  expect(response?.status()).toBe(200)
  await expect(page.getByTestId('site-status')).toContainText(coreVersion)
  const coreComponents = manifest.components.filter((component) => component.package === '@xunserver/xui').length
  await expect(page.getByTestId('site-status')).toContainText(`${coreComponents} Core + DataGrid beta`)
  await expect(page.getByTestId('site-status')).toContainText(`${manifest.dataGrid.version} beta`)
  await expect(page.getByTestId('site-status')).toContainText('最后更新')

  const html = await page.content()
  expect(html).not.toMatch(/src="\/assets\//)
  const assets = [...html.matchAll(/(?:src|href)="(\/xui\/assets\/[^"]+)"/g)].map((match) => match[1]!)
  expect(assets.length).toBeGreaterThan(0)
  for (const asset of assets.slice(0, 6)) {
    expect((await request.get(asset)).status(), asset).toBe(200)
  }

  await expectBasedLinks(page)
  const requestedManifest = await (await request.get('components.json')).json()
  expect(requestedManifest.components).toHaveLength(manifest.components.length)
  for (const component of manifest.components) {
    for (const prefix of ['', 'en/']) {
      const pageResponse = await page.goto(`${prefix}components/${component.slug}/`)
      expect(pageResponse?.status(), `${prefix}${component.slug}`).toBe(200)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    }
  }
  for (const route of [
    'guides/installation/',
    'guides/theming/',
    'guides/ai/',
    'guides/data-grid/',
    'components/',
    'live-demo/',
    'en/',
    'en/guides/installation/',
    'en/guides/theming/',
    'en/guides/ai/',
    'en/guides/data-grid/',
    'en/components/',
    'en/live-demo/',
  ]) {
    expect((await page.goto(route))?.status(), route).toBe(200)
  }
  for (const artifact of [
    'components.json',
    'llms.txt',
    'llms-en.txt',
    'docs/components/button.md',
    'docs/components/en/button.md',
  ]) {
    expect((await request.get(artifact)).status(), artifact).toBe(200)
  }
  for (const name of ['llms.txt', 'llms-en.txt']) {
    const llms = await (await request.get(name)).text()
    for (const match of llms.matchAll(/\]\((\/[^)\s]+)\)/g)) {
      expect(match[1]!.startsWith('/xui/'), `${name}: ${match[1]!}`).toBe(true)
    }
  }
  for (const component of requestedManifest.components as Array<{ docs: string; docsEn: string }>) {
    expect(component.docs.startsWith('/xui/'), component.docs).toBe(true)
    expect(component.docsEn.startsWith('/xui/'), component.docsEn).toBe(true)
  }
  await page.goto('components/button/')
  await expectBasedLinks(page)
  await expectLocaleLinks(page, 'zh')
  await page.goto('en/components/button/')
  await expectBasedLinks(page)
  await expectLocaleLinks(page, 'en')
  await page.goto('guides/ai/')
  await expectBasedLinks(page)
  await expectLocaleLinks(page, 'zh')
  await page.goto('en/guides/ai/')
  await expectBasedLinks(page)
  await expectLocaleLinks(page, 'en')
})

test('serves the bundled Chinese font and OFL license under /xui/', async ({ page, request }) => {
  await page.goto('./')
  const stylesheetHrefs = await page
    .locator('link[rel="stylesheet"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))
  expect(stylesheetHrefs.length).toBeGreaterThan(0)

  const fontPaths = new Set()
  for (const href of stylesheetHrefs) {
    const cssPath = href.startsWith('http') ? new URL(href).pathname : href
    const cssResponse = await request.get(cssPath)
    expect(cssResponse.status(), cssPath).toBe(200)
    const css = await cssResponse.text()
    for (const match of css.matchAll(/url\(([^)]*NotoSansSC[^)]*\.woff2)\)/g)) {
      const raw = (match[1] ?? '').replaceAll('"', '').replaceAll("'", '')
      fontPaths.add(raw.startsWith('http') ? new URL(raw).pathname : raw)
    }
  }
  expect(fontPaths.size, [...fontPaths].join(', ')).toBeGreaterThanOrEqual(2)
  for (const fontPath of fontPaths) {
    const response = await request.get(fontPath)
    expect(response.status(), fontPath).toBe(200)
    expect(response.headers()['content-type'], fontPath).toContain('font/woff2')
  }

  const license = await request.get('fonts/OFL.txt')
  expect(license.status()).toBe(200)
  expect(license.headers()['content-type']).toContain('text/plain')
  expect(await license.text()).toContain('SIL Open Font License')
})

test('the live demo loads in the site iframe and remains interactive', async ({ page }) => {
  await page.goto('live-demo/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('模拟交易终端')
  await expect(page.getByTestId('demo-frame')).toHaveAttribute('src', /\/xui\/demo\/$/)
  const frame = page.frameLocator('[data-testid="demo-frame"]')
  await expect(frame.getByTestId('terminal-root')).toBeVisible()
  await expect(frame.getByTestId('stream-toggle')).toHaveText('Pause')
  await frame.getByTestId('stream-toggle').click()
  await expect(frame.getByTestId('stream-toggle')).toHaveText('Resume')
  await expect(frame.getByTestId('order-buy')).toBeVisible()
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(results.violations.map((violation) => ({ id: violation.id, targets: violation.nodes.map((node) => node.target) }))).toEqual([])
})

test('unknown routes return HTTP 404, preserve the address, and render a localized missing page', async ({
  page,
}) => {
  for (const entry of [
    { path: 'components/missing/', lang: 'zh', heading: '页面不存在', title: '页面不存在 · XUI' },
    { path: 'en/components/missing/', lang: 'en', heading: 'Page not found', title: 'Page not found · XUI' },
    { path: 'guides/missing/', lang: 'zh', heading: '页面不存在', title: '页面不存在 · XUI' },
    { path: 'en/guides/missing/', lang: 'en', heading: 'Page not found', title: 'Page not found · XUI' },
    { path: 'unknown/', lang: 'zh', heading: '页面不存在', title: '页面不存在 · XUI' },
    { path: 'en/unknown/', lang: 'en', heading: 'Page not found', title: 'Page not found · XUI' },
  ]) {
    const response = await page.goto(entry.path)
    expect(response?.status(), entry.path).toBe(404)
    expect(new URL(page.url()).pathname, entry.path).toBe(`/xui/${entry.path}`)
    await expect(page.locator('html'), entry.path).toHaveAttribute(
      'lang',
      entry.lang === 'zh' ? 'zh-CN' : 'en',
    )
    await expect(page.locator('html'), entry.path).toHaveAttribute('data-x-lang', entry.lang)
    await expect(page.getByRole('heading', { level: 1 }), entry.path).toHaveText(entry.heading)
    await expect(page, entry.path).toHaveTitle(entry.title)
    await expect(page.getByTestId('not-found-page'), entry.path).toBeVisible()
    await expect(page.getByTestId('site-status'), entry.path).toHaveCount(0)
    await expect(
      page.locator(`a[href="/xui/${entry.lang === 'en' ? 'en/' : ''}"]`).first(),
      entry.path,
    ).toBeVisible()
    await expect(
      page.locator(`a[href="/xui/${entry.lang === 'en' ? 'en/components/' : 'components/'}"]`).first(),
      entry.path,
    ).toBeVisible()
    await expect(page.getByTestId('not-found-search'), entry.path).toBeVisible()
  }
})

test('missing-page search uses the shared component search and count semantics', async ({ page }) => {
  const response = await page.goto('components/missing/')
  expect(response?.status()).toBe(404)
  const search = page.getByTestId('not-found-search')
  await search.fill('@xunserver/xui/data-grid')
  await expect(page.locator('[data-testid="not-found-results"] a[href="/xui/components/data-grid/"]')).toBeVisible()
  await expect(page.locator('[data-testid="not-found-results"] a[href="/xui/components/button/"]')).toHaveCount(0)
  await expect(page.getByTestId('not-found-count')).toHaveText('1')
  await search.fill('不存在的组件')
  await expect(page.getByText('没有匹配的组件。')).toBeVisible()
  await expect(page.getByTestId('not-found-count')).toHaveText('0')
  await search.fill('按钮')
  await expect(page.locator('[data-testid="not-found-results"] a[href="/xui/components/button/"]').first()).toBeVisible()
  const count = Number(await page.getByTestId('not-found-count').textContent())
  expect(count).toBeGreaterThan(0)
  expect(count).toBe(await page.locator('[data-testid="not-found-results"] a').count())
})

test('unknown English route with stored English preference stays put without a redirect loop', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem('x-docs-lang', 'en')
    window.localStorage.setItem('x-docs-theme', 'trading-dark')
    window.localStorage.setItem('x-docs-density', 'default')
  })
  const documents: string[] = []
  page.on('request', (request) => {
    if (request.resourceType() === 'document') documents.push(request.url())
  })
  const response = await page.goto('en/components/missing/')
  expect(response?.status()).toBe(404)
  await page.waitForTimeout(1500)
  expect(new URL(page.url()).pathname).toBe('/xui/en/components/missing/')
  expect(documents.length).toBeLessThanOrEqual(2)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('html')).toHaveAttribute('data-x-lang', 'en')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found')
  await expect(page.getByTestId('not-found-page')).toBeVisible()
})

test('keeps the static 404 fallback visible until React commits the missing page', async ({
  page,
}) => {
  test.setTimeout(30_000)
  await page.route('**/assets/main-*.js', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500))
    await route.continue()
  })
  const response = await page.goto('components/missing/', { waitUntil: 'commit' })
  expect(response?.status()).toBe(404)
  await page.waitForSelector('#not-found-fallback')
  await page.evaluate(() => {
    const samples: Array<{ children: number; fallbackVisible: boolean }> = []
    const read = () => {
      const root = document.getElementById('root')
      const fallback = document.getElementById('not-found-fallback')
      return {
        children: root === null ? -1 : root.childElementCount,
        fallbackVisible:
          fallback instanceof HTMLElement && getComputedStyle(fallback).display !== 'none',
      }
    }
    const root = document.getElementById('root')
    const body = document.body
    const observer = new MutationObserver(() => samples.push(read()))
    if (root !== null) observer.observe(root, { childList: true })
    observer.observe(body, { childList: true })
    let running = true
    const tick = () => {
      samples.push(read())
      if (running) window.requestAnimationFrame(tick)
    }
    window.requestAnimationFrame(tick)
    ;(
      window as unknown as {
        __missingPageProbe?: {
          stop: () => Array<{ children: number; fallbackVisible: boolean }>
        }
      }
    ).__missingPageProbe = {
      stop: () => {
        running = false
        observer.disconnect()
        samples.push(read())
        return samples
      },
    }
  })
  await expect(page.getByTestId('not-found-page')).toBeVisible({ timeout: 10_000 })
  await page.waitForTimeout(300)
  const samples = await page.evaluate(() => {
    const probe = (
      window as unknown as {
        __missingPageProbe?: {
          stop: () => Array<{ children: number; fallbackVisible: boolean }>
        }
      }
    ).__missingPageProbe
    if (probe === undefined) throw new Error('missing missing-page probe')
    return probe.stop()
  })
  expect(samples.length).toBeGreaterThan(5)
  expect(samples.filter((sample) => sample.children <= 0 && !sample.fallbackVisible)).toEqual([])
})

test('prerenders standalone missing pages in both languages', async ({ page, request }) => {
  for (const entry of [
    { path: '404/', lang: 'zh', heading: '页面不存在' },
    { path: 'en/404/', lang: 'en', heading: 'Page not found' },
  ]) {
    const response = await page.goto(entry.path)
    expect(response?.status(), entry.path).toBe(200)
    await expect(page.locator('html'), entry.path).toHaveAttribute('data-x-lang', entry.lang)
    await expect(page.getByRole('heading', { level: 1 }), entry.path).toHaveText(entry.heading)
    await expect(page.getByTestId('not-found-search'), entry.path).toBeVisible()
    const raw = await request.get(entry.path)
    expect(raw.status(), entry.path).toBe(200)
    expect(raw.headers()['content-type'], entry.path).toContain('text/html')
    const body = await raw.text()
    expect(body, entry.path).toContain('<h1>')
    expect(body, entry.path).toContain(entry.heading)
  }
})

test('serves bilingual native recovery links for unknown paths without JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  const response = await page.goto('/xui/en/components/missing/')
  expect(response?.status()).toBe(404)
  expect(new URL(page.url()).pathname).toBe('/xui/en/components/missing/')
  await expect(page.getByTestId('not-found-fallback')).toBeVisible()
  await expect(page.getByRole('heading', { name: '页面不存在' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  for (const href of ['/xui/', '/xui/components/', '/xui/en/', '/xui/en/components/']) {
    await expect(page.locator(`a[href="${href}"]`).first(), href).toBeVisible()
  }
  const body = await page.locator('body').innerText()
  expect(body).not.toContain('会描述自己的组件库')
  expect(body).not.toContain('Components that describe themselves')
  await context.close()
})

test('every published TSX source and Markdown artifact is served as text, not an HTML shell', async ({
  request,
}) => {
  test.setTimeout(180_000)
  const rawManifest = (await (await request.get('components.json')).json()) as {
    components: Array<{
      slug: string
      examples: Array<{ id: string; path: string }>
    }>
  }
  for (const component of rawManifest.components) {
    for (const [published, original, type] of [
      [`docs/components/${component.slug}.md`, `apps/docs/public/docs/components/${component.slug}.md`, 'text/markdown'],
      [`docs/components/en/${component.slug}.md`, `apps/docs/public/docs/components/en/${component.slug}.md`, 'text/markdown'],
    ] as const) {
      const response = await request.get(published)
      expect(response.status(), published).toBe(200)
      expect(response.headers()['content-type'], published).toContain(type)
      const body = await response.text()
      expect(body, published).not.toContain('<div id="root">')
      expect(body, published).toMatch(
        new RegExp(`^slug: "?${component.slug}"?\\s*$`, 'm'),
      )
      expect(body, published).toBe(readFileSync(path.join(root, original), 'utf8'))
    }
    for (const example of component.examples) {
      const response = await request.get(`docs/examples/${component.slug}/${example.id}.tsx`)
      expect(response.status(), `${component.slug}/${example.id}`).toBe(200)
      expect(response.headers()['content-type'], `${component.slug}/${example.id}`).toContain(
        'text/plain',
      )
      expect(response.headers()['content-type'], `${component.slug}/${example.id}`).not.toContain(
        'application/octet-stream',
      )
      const body = await response.text()
      expect(body, `${component.slug}/${example.id}`).not.toContain('<div id="root">')
      expect(body, `${component.slug}/${example.id}`).toBe(
        readFileSync(path.join(root, example.path), 'utf8'),
      )
    }
  }
})

test('direct artifact responses keep their content types and bodies', async ({ request }) => {
  const manifestResponse = await request.get('components.json')
  expect(manifestResponse.status()).toBe(200)
  expect(manifestResponse.headers()['content-type']).toContain('application/json')
  const manifestBody = await manifestResponse.text()
  expect(manifestBody).not.toContain('<div id="root">')
  const parsed = JSON.parse(manifestBody) as {
    components: Array<{ docs: string; docsEn: string }>
  }
  expect(parsed.components.length).toBeGreaterThan(0)
  for (const component of parsed.components) {
    expect(component.docs.startsWith('/xui/'), component.docs).toBe(true)
    expect(component.docsEn.startsWith('/xui/'), component.docsEn).toBe(true)
  }
  for (const [pathname, type, marker] of [
    ['llms.txt', 'text/plain', '# XUI'],
    ['llms-en.txt', 'text/plain', '# XUI'],
  ] as const) {
    const response = await request.get(pathname)
    expect(response.status(), pathname).toBe(200)
    expect(response.headers()['content-type'], pathname).toContain(type)
    const body = await response.text()
    expect(body, pathname).toContain(marker)
    expect(body, pathname).not.toContain('<div id="root">')
    expect(body, pathname).not.toMatch(/\]\(\/(?!xui\/)/)
  }
})

test('static artifact links keep browser navigation instead of entering the SPA router', async ({
  page,
}) => {
  await page.goto('guides/ai/')
  await page.evaluate(() => {
    ;(window as unknown as { __docsSpaMarker?: string }).__docsSpaMarker = 'alive'
  })
  const llmsLink = page.locator('a[href="/xui/llms.txt"]').first()
  const llmsResponse = page.waitForResponse(
    (response) => new URL(response.url()).pathname === '/xui/llms.txt',
  )
  await llmsLink.click()
  const response = await llmsResponse
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toContain('text/plain')
  await page.waitForURL(/\/xui\/llms\.txt$/)
  expect(
    await page.evaluate(() => (window as unknown as { __docsSpaMarker?: string }).__docsSpaMarker ?? null),
  ).toBeNull()
  expect(await page.locator('body').innerText()).toContain('# XUI')
  expect(await page.content()).not.toContain('<div id="root">')

  await page.goto('components/button/')
  const example = page.getByTestId('docs-example-button-basic')
  await example.locator('details').evaluate((element) => {
    ;(element as HTMLDetailsElement).open = true
  })
  await page.evaluate(() => {
    ;(window as unknown as { __docsSpaMarker?: string }).__docsSpaMarker = 'alive'
  })
  const sourceLink = example.locator('a[href$="/docs/examples/button/basic.tsx"]')
  const sourceResponse = page.waitForResponse(
    (response) => new URL(response.url()).pathname === '/xui/docs/examples/button/basic.tsx',
  )
  await sourceLink.click()
  const source = await sourceResponse
  expect(source.status()).toBe(200)
  expect(source.headers()['content-type']).toContain('text/plain')
  await page.waitForURL(/\/xui\/docs\/examples\/button\/basic\.tsx$/)
  expect(
    await page.evaluate(() => (window as unknown as { __docsSpaMarker?: string }).__docsSpaMarker ?? null),
  ).toBeNull()
  expect(await page.locator('body').innerText()).toContain('data-testid="example-button-basic"')

  await page.goto('./')
  await page.evaluate(() => {
    ;(window as unknown as { __docsSpaMarker?: string }).__docsSpaMarker = 'alive'
  })
  const manifestLink = page.locator('a[href="/xui/components.json"]').first()
  const manifestResponse = page.waitForResponse(
    (response) => new URL(response.url()).pathname === '/xui/components.json',
  )
  await manifestLink.click()
  const manifest = await manifestResponse
  expect(manifest.status()).toBe(200)
  expect(manifest.headers()['content-type']).toContain('application/json')
  await page.waitForURL(/\/xui\/components\.json$/)
  expect(
    await page.evaluate(() => (window as unknown as { __docsSpaMarker?: string }).__docsSpaMarker ?? null),
  ).toBeNull()
  expect(await page.locator('body').innerText()).toContain('"schemaVersion"')

  await page.goto('components/button/')
  await page.evaluate(() => {
    ;(window as unknown as { __docsSpaMarker?: string }).__docsSpaMarker = 'alive'
  })
  const markdownLink = page.locator('a[href="/xui/docs/components/button.md"]').first()
  const markdownResponse = page.waitForResponse(
    (response) => new URL(response.url()).pathname === '/xui/docs/components/button.md',
  )
  await markdownLink.click()
  const markdown = await markdownResponse
  expect(markdown.status()).toBe(200)
  expect(markdown.headers()['content-type']).toContain('text/markdown')
  await page.waitForURL(/\/xui\/docs\/components\/button\.md$/)
  expect(
    await page.evaluate(() => (window as unknown as { __docsSpaMarker?: string }).__docsSpaMarker ?? null),
  ).toBeNull()
  expect(await page.locator('body').innerText()).toContain('slug: button')
})

test('clicking the live demo subtree keeps default browser navigation', async ({ page }) => {
  await page.goto('live-demo/')
  await page.evaluate(() => {
    const anchor = document.createElement('a')
    anchor.id = 'demo-subtree-probe'
    anchor.href = '/xui/demo/'
    anchor.textContent = 'demo probe'
    document.querySelector('main')?.append(anchor)
    ;(window as unknown as { __docsSpaMarker?: string }).__docsSpaMarker = 'alive'
  })
  await page.locator('#demo-subtree-probe').click()
  await page.waitForURL(/\/xui\/demo\/$/)
  expect(
    await page.evaluate(() => (window as unknown as { __docsSpaMarker?: string }).__docsSpaMarker ?? null),
  ).toBeNull()
  await expect(page.getByTestId('terminal-root')).toBeVisible()
})

test('target, download, and new-tab links stay native', async ({ page, context }) => {
  await page.goto('components/button/')
  await page.evaluate(() => {
    const open = document.createElement('a')
    open.id = 'new-tab-probe'
    open.href = '/xui/components/input/'
    open.target = '_blank'
    open.textContent = 'open input'
    document.querySelector('main')?.append(open)
    const download = document.createElement('a')
    download.id = 'download-probe'
    download.href = '/xui/components.json'
    download.download = 'components.json'
    download.textContent = 'download manifest'
    document.querySelector('main')?.append(download)
    ;(window as unknown as { __docsSpaMarker?: string }).__docsSpaMarker = 'alive'
  })
  const [popup] = await Promise.all([
    context.waitForEvent('page'),
    page.locator('#new-tab-probe').click(),
  ])
  await popup.waitForLoadState()
  expect(new URL(popup.url()).pathname).toBe('/xui/components/input/')
  await expect(popup.getByRole('heading', { level: 1 })).toContainText('输入框')
  await popup.close()
  expect(new URL(page.url()).pathname).toBe('/xui/components/button/')
  expect(
    await page.evaluate(() => (window as unknown as { __docsSpaMarker?: string }).__docsSpaMarker ?? null),
  ).toBe('alive')

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#download-probe').click(),
  ])
  expect(download.suggestedFilename()).toBe('components.json')
  expect(new URL(page.url()).pathname).toBe('/xui/components/button/')
  expect(
    await page.evaluate(() => (window as unknown as { __docsSpaMarker?: string }).__docsSpaMarker ?? null),
  ).toBe('alive')
})

test('serves /xui/en/components/button/ directly, on refresh, and without JavaScript', async ({
  browser,
  page,
  request,
}) => {
  const direct = await request.get('en/components/button/')
  expect(direct.status()).toBe(200)
  expect(direct.headers()['content-type']).toContain('text/html')
  const html = await direct.text()
  expect(html).toContain('<h1>Button</h1>')
  expect(html).toContain('data-testid="docs-props"')
  expect(html).not.toContain('<div id="root"></div>')

  const response = await page.goto('en/components/button/')
  expect(response?.status()).toBe(200)
  expect(new URL(page.url()).pathname).toBe('/xui/en/components/button/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Button')
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Button')

  const context = await browser.newContext({ javaScriptEnabled: false })
  const noJs = await context.newPage()
  const noJsResponse = await noJs.goto('/xui/en/components/button/')
  expect(noJsResponse?.status()).toBe(200)
  expect(new URL(noJs.url()).pathname).toBe('/xui/en/components/button/')
  await expect(noJs.getByRole('heading', { level: 1 })).toHaveText('Button')
  await expect(noJs.getByTestId('docs-props')).toContainText('variant')
  await expect(noJs.getByTestId('docs-theming')).toContainText('.x-button')
  await expect(noJs.locator('h2', { hasText: 'API' })).toBeVisible()
  await context.close()
})

test('cross-page and hash navigation updates history and scroll position', async ({ page }) => {
  await page.goto('./')
  await page.evaluate(() => {
    const anchor = document.createElement('a')
    anchor.id = 'query-hash-probe'
    anchor.href = '/xui/components/button/?from=home&tab=api#api'
    anchor.textContent = 'query hash probe'
    document.querySelector('main')?.append(anchor)
    ;(window as unknown as { __docsSpaMarker?: string }).__docsSpaMarker = 'alive'
  })
  await page.locator('#query-hash-probe').click()
  await expect(page).toHaveURL(/\/xui\/components\/button\/\?from=home&tab=api#api$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('按钮')
  expect(
    await page.evaluate(() => (window as unknown as { __docsSpaMarker?: string }).__docsSpaMarker ?? null),
  ).toBe('alive')
  await expectAnchorBelowHeader(page, 'api')

  await page.goto('components/button/#theming')
  await expectAnchorBelowHeader(page, 'theming')
  await expect(page.getByTestId('docs-language-toggle')).toHaveAttribute(
    'href',
    '/xui/en/components/button/#theming',
  )
  await page.getByTestId('docs-language-toggle').click()
  await expect(page).toHaveURL(/\/xui\/en\/components\/button\/#theming$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Button')
  await expectAnchorBelowHeader(page, 'theming')

  await page.goto('components/button/')
  await page.evaluate(() => {
    const anchor = document.createElement('a')
    anchor.id = 'same-page-hash-probe'
    anchor.href = '#api'
    anchor.textContent = 'same page hash'
    document.querySelector('main')?.append(anchor)
  })
  await page.locator('#same-page-hash-probe').click()
  await expect(page).toHaveURL(/\/xui\/components\/button\/#api$/)
  await expectAnchorBelowHeader(page, 'api')
  await page.goBack()
  await expect(page).toHaveURL(/\/xui\/components\/button\/$/)
  await page.goForward()
  await expect(page).toHaveURL(/\/xui\/components\/button\/#api$/)
  await expectAnchorBelowHeader(page, 'api')

  await page.goto('components/button/')
  await page.evaluate(() => {
    window.scrollTo(0, 800)
    const anchor = document.createElement('a')
    anchor.id = 'components-link-probe'
    anchor.href = '/xui/components/'
    anchor.textContent = 'components index'
    document.querySelector('main')?.append(anchor)
  })
  await page.locator('#components-link-probe').click()
  await expect(page).toHaveURL(/\/xui\/components\/$/)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
})

test('old design-system anchors land below the sticky header', async ({ page }) => {
  for (const id of [
    'foundations',
    'controls',
    'tools',
    'workbench',
    'p1-components',
    'grid',
  ]) {
    await page.goto(`design-system/#${id}`)
    await expectAnchorBelowHeader(page, id)
  }
})

test('language toggle replaces only the language segment on page, guide, demo, and missing routes', async ({
  page,
}) => {
  for (const entry of [
    { from: 'components/button/', to: '/xui/en/components/button/', heading: 'Button' },
    { from: 'en/components/button/', to: '/xui/components/button/', heading: '按钮' },
    { from: 'guides/ai/', to: '/xui/en/guides/ai/', heading: 'AI guide' },
    { from: 'en/guides/ai/', to: '/xui/guides/ai/', heading: 'AI 指南' },
    { from: 'design-system/', to: '/xui/en/design-system/', heading: 'Design system' },
    { from: 'en/design-system/', to: '/xui/design-system/', heading: '设计系统' },
    { from: 'live-demo/', to: '/xui/en/live-demo/', heading: 'Simulated trading terminal' },
  ]) {
    await page.goto(entry.from)
    await page.getByTestId('docs-language-toggle').click()
    await expect(page, entry.from).toHaveURL(new RegExp(`${entry.to.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`))
    await expect(page.getByRole('heading', { level: 1 }), entry.from).toContainText(entry.heading)
  }

  const missing = await page.goto('en/components/missing/')
  expect(missing?.status()).toBe(404)
  await expect(page.getByTestId('docs-language-toggle')).toHaveAttribute(
    'href',
    '/xui/components/missing/',
  )
  const switched = page.waitForResponse(
    (response) => new URL(response.url()).pathname === '/xui/components/missing/',
  )
  await page.getByTestId('docs-language-toggle').click()
  const switchedResponse = await switched
  expect(switchedResponse.status()).toBe(404)
  await expect(page).toHaveURL(/\/xui\/components\/missing\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('页面不存在')
})

test('fresh pages without a hash scroll to top while links with query and hash keep both', async ({
  page,
}) => {
  await page.goto('components/button/?from=share#api')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('按钮')
  await expectAnchorBelowHeader(page, 'api')
  await expect(page.getByTestId('docs-language-toggle')).toHaveAttribute(
    'href',
    '/xui/en/components/button/?from=share#api',
  )
})

test('restores stored theme and density before hydration without flashing or hydration errors', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem('x-docs-theme', 'trading-light')
    window.localStorage.setItem('x-docs-density', 'compact')
  })
  let release = () => {}
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  let held = false
  await page.route('**/assets/*.js', async (route) => {
    if (!held) {
      held = true
      await gate
    }
    await route.continue()
  })
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  const navigation = page.goto('./', { waitUntil: 'commit' })
  try {
    await page.waitForSelector('h1')
    const frames: Array<{ theme?: string; density?: string; background: string }> = []
    for (let index = 0; index < 5; index += 1) {
      frames.push(
        await page.evaluate(() => ({
          theme: document.documentElement.dataset.xTheme,
          density: document.documentElement.dataset.xDensity,
          background: getComputedStyle(document.body).backgroundColor,
        })),
      )
      await page.waitForTimeout(30)
    }
    expect(frames.every((frame) => frame.theme === 'trading-light')).toBe(true)
    expect(frames.every((frame) => frame.density === 'compact')).toBe(true)
    expect(new Set(frames.map((frame) => frame.background)).size).toBe(1)
    expect(frames[0]?.background).not.toBe('rgb(8, 9, 10)')
    expect(frames[0]?.background).toBe('rgb(247, 248, 250)')
  } finally {
    release()
    await navigation.catch(() => {})
  }
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
  await expect(page.locator('html')).toHaveAttribute('data-x-density', 'compact')
  await expect(page.getByTestId('docs-theme-toggle')).toHaveAttribute('aria-pressed', 'true')
  expect(errors).toEqual([])
})

test('denied storage falls back to defaults without blanking the site or throwing', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('Storage is disabled', 'SecurityError')
      },
    })
  })
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.text().includes('Failed to load resource')) {
      errors.push(message.text())
    }
  })
  page.on('pageerror', (error) => errors.push(error.message))
  const response = await page.goto('./')
  expect(response?.status()).toBe(200)
  await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-dark')
  await expect(page.locator('html')).toHaveAttribute('data-x-density', 'default')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.getByTestId('docs-theme-toggle').click()
  await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
  await page.getByTestId('docs-density-toggle').click()
  await expect(page.locator('html')).toHaveAttribute('data-x-density', 'comfortable')
  await page.goto('components/missing/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('页面不存在')
  expect(errors).toEqual([])
})

test('inline-restored theme and density hydrate cleanly after a long main-bundle delay', async ({
  page,
}) => {
  test.setTimeout(30_000)
  await page.addInitScript(() => {
    window.localStorage.setItem('x-docs-theme', 'trading-light')
    window.localStorage.setItem('x-docs-density', 'compact')
  })
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  await page.route('**/assets/main-*.js', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 3500))
    await route.continue()
  })
  const response = await page.goto('./', { waitUntil: 'commit' })
  expect(response?.status()).toBe(200)
  await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
  await expect(page.locator('html')).toHaveAttribute('data-x-density', 'compact')
  await expect(page.getByTestId('docs-theme-toggle')).toHaveText('深色主题')
  await expect(page.getByTestId('docs-density-toggle')).toHaveText('密度：紧凑')
  await expect(page.locator('html')).toHaveAttribute('data-x-booted', '1', {
    timeout: 15_000,
  })
  await expect(page.getByTestId('docs-theme-toggle')).toHaveText('深色主题')
  await expect(page.getByTestId('docs-theme-toggle')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByTestId('docs-density-toggle')).toHaveText('密度：紧凑')
  await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
  await expect(page.locator('html')).toHaveAttribute('data-x-density', 'compact')
  expect(errors).toEqual([])
})

test('read-only storage keeps readable preferences consistent through hydration', async ({
  page,
}) => {
  await page.addInitScript(() => {
    try {
      window.localStorage.setItem('x-docs-theme', 'trading-light')
      window.localStorage.setItem('x-docs-density', 'compact')
    } catch {
      // Ignore unavailable storage during setup.
    }
    const prototype = window.Storage && window.Storage.prototype
    if (prototype) {
      Object.defineProperty(prototype, 'setItem', {
        configurable: true,
        value() {
          throw new DOMException('Storage is read-only', 'QuotaExceededError')
        },
      })
    }
  })
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  const response = await page.goto('./')
  expect(response?.status()).toBe(200)
  await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
  await expect(page.locator('html')).toHaveAttribute('data-x-density', 'compact')
  await expect(page.getByTestId('docs-theme-toggle')).toHaveText('深色主题')
  await expect(page.getByTestId('docs-theme-toggle')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByTestId('docs-density-toggle')).toHaveText('密度：紧凑')
  await page.getByTestId('docs-theme-toggle').click()
  await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-dark')
  await expect(page.getByTestId('docs-theme-toggle')).toHaveText('浅色主题')
  expect(errors).toEqual([])
})

test('root base serves direct routes, refresh, history, preferences, slow scripts, and no-JS documents', async ({ browser }) => {
  test.setTimeout(120_000)
  const server = await startRootDocsServer()
  const origin = server.origin
  try {
    const context = await browser.newContext()
    const page = await context.newPage()
    const response = await page.goto(`${origin}/en/components/button/`)
    expect(response?.status()).toBe(200)
    expect(new URL(page.url()).pathname).toBe('/en/components/button/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Button')
    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Button')

    await page.getByTestId('docs-language-toggle').click()
    await expect(page).toHaveURL(new RegExp(`${origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/components/button/$`))
    await expect(page.getByRole('heading', { level: 1 })).toContainText('按钮')
    await page.goBack()
    await expect(page).toHaveURL(new RegExp(`${origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/en/components/button/$`))
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Button')
    await page.goForward()
    await expect(page).toHaveURL(new RegExp(`${origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/components/button/$`))
    await expect(page.getByRole('heading', { level: 1 })).toContainText('按钮')

    await page.goto(`${origin}/components/button/#api`)
    await expectAnchorBelowHeader(page, 'api')

    await page.goto(`${origin}/`)
    await page.evaluate((base) => {
      const anchor = document.createElement('a')
      anchor.id = 'root-query-hash-probe'
      anchor.href = `${base}/components/button/?from=root#theming`
      anchor.textContent = 'root query hash'
      document.querySelector('main')?.append(anchor)
      ;(window as unknown as { __docsSpaMarker?: string }).__docsSpaMarker = 'alive'
    }, origin)
    await page.locator('#root-query-hash-probe').click()
    await expect(page).toHaveURL(
      new RegExp(`${origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/components/button/\\?from=root#theming$`),
    )
    expect(
      await page.evaluate(() => (window as unknown as { __docsSpaMarker?: string }).__docsSpaMarker ?? null),
    ).toBe('alive')
    await expectAnchorBelowHeader(page, 'theming')
    await context.close()

    const noJsContext = await browser.newContext({ javaScriptEnabled: false })
    const noJs = await noJsContext.newPage()
    const noJsResponse = await noJs.goto(`${origin}/en/components/button/`)
    expect(noJsResponse?.status()).toBe(200)
    await expect(noJs.getByRole('heading', { level: 1 })).toHaveText('Button')
    await expect(noJs.getByTestId('docs-props')).toContainText('variant')
    await noJsContext.close()

    const deniedContext = await browser.newContext()
    await deniedContext.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        get() {
          throw new DOMException('Storage is disabled', 'SecurityError')
        },
      })
    })
    const denied = await deniedContext.newPage()
    const deniedErrors: string[] = []
    denied.on('pageerror', (error) => deniedErrors.push(error.message))
    denied.on('console', (message) => {
      if (message.type() === 'error') deniedErrors.push(message.text())
    })
    const deniedResponse = await denied.goto(`${origin}/`)
    expect(deniedResponse?.status()).toBe(200)
    await expect(denied.locator('html')).toHaveAttribute('data-x-theme', 'trading-dark')
    await expect(denied.locator('html')).toHaveAttribute('data-x-density', 'default')
    await expect(denied.getByRole('heading', { level: 1 })).toBeVisible()
    await denied.getByTestId('docs-theme-toggle').click()
    await expect(denied.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
    expect(deniedErrors).toEqual([])
    await deniedContext.close()

    const slowContext = await browser.newContext()
    await slowContext.addInitScript(() => {
      window.localStorage.setItem('x-docs-theme', 'trading-light')
      window.localStorage.setItem('x-docs-density', 'compact')
    })
    const slow = await slowContext.newPage()
    let release = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    let held = false
    await slow.route('**/assets/*.js', async (route) => {
      if (!held) {
        held = true
        await gate
      }
      await route.continue()
    })
    const slowErrors: string[] = []
    slow.on('pageerror', (error) => slowErrors.push(error.message))
    slow.on('console', (message) => {
      if (message.type() === 'error') slowErrors.push(message.text())
    })
    const navigation = slow.goto(`${origin}/`, { waitUntil: 'commit' })
    try {
      await slow.waitForSelector('h1')
      const frame = await slow.evaluate(() => ({
        theme: document.documentElement.dataset.xTheme,
        density: document.documentElement.dataset.xDensity,
        background: getComputedStyle(document.body).backgroundColor,
      }))
      expect(frame.theme).toBe('trading-light')
      expect(frame.density).toBe('compact')
      expect(frame.background).toBe('rgb(247, 248, 250)')
    } finally {
      release()
      await navigation.catch(() => {})
    }
    await expect(slow.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(slow.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
    await expect(slow.getByTestId('docs-theme-toggle')).toHaveAttribute('aria-pressed', 'true')
    expect(slowErrors).toEqual([])
    await slowContext.close()
  } finally {
    await server.close()
  }
})

test('the site chrome has no axe violations in dark and light', async ({ page }) => {
  await page.goto('./')
  const dark = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(dark.violations.map((violation) => violation.id)).toEqual([])
  await page.getByTestId('docs-theme-toggle').click()
  await expect(page.locator('html')).toHaveAttribute('data-x-theme', 'trading-light')
  const light = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(light.violations.map((violation) => violation.id)).toEqual([])
})


test('every prerendered HTML anchor stays under the site base', () => {
  const violations: string[] = []
  const walk = (directory: string) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name)
      if (entry.isDirectory()) {
        walk(full)
        continue
      }
      if (!entry.name.endsWith('.html')) continue
      const html = readFileSync(full, 'utf8')
      for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)) {
        const href = match[1] ?? ''
        if (href.startsWith('/') && !href.startsWith('//') && !href.startsWith('/xui/')) {
          violations.push(`${path.relative(root, full)}: ${href}`)
        }
      }
    }
  }
  walk(path.join(root, 'site-dist'))
  expect(violations).toEqual([])
})
