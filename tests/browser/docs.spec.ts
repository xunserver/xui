import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator } from '@playwright/test'

function dateSegment(example: Locator, type: 'year' | 'month' | 'day'): Locator {
  return example.locator(`.xui-date-picker-segment[data-segment-type="${type}"]`)
}

test.describe('docs site', () => {
  for (const lang of ['', '/en']) {
    for (const theme of ['trading-dark', 'trading-light']) {
      for (const width of [320, 390]) {
        test(`Calendar and Toolbar fit in ${lang || '/'} at ${width}px (${theme})`, async ({ page }) => {
          await page.setViewportSize({ width, height: 844 })
          await page.addInitScript((value) => localStorage.setItem('xui-docs-theme', value), theme)
          await page.goto(`${lang}/components/calendar/`)
          await expect(page.locator('html')).toHaveAttribute('data-xui-theme', theme)
          const calendar = page.getByTestId('docs-example-calendar-basic')
          const panel = calendar.locator('.xui-calendar')
          await expect(panel.getByRole('columnheader')).toHaveCount(7)
          const calendarBounds = (await calendar.boundingBox())!
          const panelBounds = (await panel.boundingBox())!
          expect(panelBounds.x + panelBounds.width + 4).toBeLessThan(calendarBounds.x + calendarBounds.width)
          const next = panel.locator('.xui-calendar-nav').last()
          const title = panel.locator('.xui-calendar-title')
          const initialMonth = await title.innerText()
          await next.click()
          await expect(title).not.toHaveText(initialMonth)
          const nextMonth = await title.innerText()
          await next.press('Enter')
          await expect(title).not.toHaveText(nextMonth)
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)

          await page.goto(`${lang}/components/toolbar/`)
          const toolbar = page.getByTestId('docs-example-toolbar-states')
          const link = toolbar.getByRole('link', { name: 'Components' })
          await toolbar.getByRole('button', { name: 'Bold' }).press('End')
          await expect(link).toBeFocused()
          await expect(link).toHaveCSS('outline-style', 'solid')
          const card = (await toolbar.boundingBox())!
          const target = (await link.boundingBox())!
          expect(target.x + target.width + 4).toBeLessThan(card.x + card.width)
          await link.press('Enter')
          await expect(page).toHaveURL(/#components$/)
          await link.click()
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
        })
      }
    }
  }

  for (const { path, email, save, saved, error } of [
    { path: '/', email: '电子邮箱', save: '保存更改', saved: '已在此示例中保存。', error: '请输入有效的电子邮箱。' },
    { path: '/en/', email: 'Email address', save: 'Save changes', saved: 'Saved in this demo.', error: 'Enter a valid email address.' },
  ]) {
    test(`home form validates and saves at phone width (${path})`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.goto(path)
      await expect(page.getByTestId('docs-language-toggle')).toBeVisible()
      await expect(page.getByTestId('docs-nav-search')).toBeHidden()
      await page.getByTestId('docs-mobile-nav').press('Space')
      await expect(page.getByTestId('docs-nav-search')).toBeVisible()
      await page.getByTestId('docs-mobile-nav').press('Space')

      const input = page.getByRole('textbox', { name: email })
      const submit = page.getByRole('button', { name: save })
      await input.fill('invalid')
      await input.press('Enter')
      await expect(input).toHaveAttribute('aria-invalid', 'true')
      await expect(input).toHaveAccessibleDescription(new RegExp(error.replace('.', '\\.')))
      await input.fill('dev@example.com')
      await input.press('Enter')
      await expect(page.locator('main').getByRole('status')).toHaveText(saved)
      await expect(input).not.toHaveAttribute('aria-invalid', 'true')
      await input.press('Tab')
      await expect(submit).toBeFocused()
      await expect(submit).toHaveCSS('outline-style', 'solid')
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    })
  }

  test('component detail starts with a working example and keeps related navigation', async ({ page }) => {
    await page.goto('/en/components/field/')
    await expect(page.locator('.docs-component-page > section').first()).toHaveAttribute('id', 'examples')
    const example = page.getByTestId('docs-example-field-validation')
    await example.getByRole('button', { name: 'Save' }).click()
    await expect(example.getByRole('textbox', { name: 'Email' })).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByTestId('docs-toc').getByRole('link', { name: 'When to use' })).toBeVisible()
  })

  test('English Field keeps its API table and source within a phone viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/en/components/field/')
    const example = page.getByTestId('docs-example-field-basic')
    await example.locator('summary').press('Enter')
    await expect(example.locator('pre')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  })

  for (const { lang, copied } of [{ lang: '', copied: '已复制' }, { lang: '/en', copied: 'Copied' }]) {
    for (const width of [390, 1440]) {
      test(`source controls follow reading order in ${lang || '/'} at ${width}px`, async ({ page, context }) => {
        await context.grantPermissions(['clipboard-read', 'clipboard-write'])
        await page.setViewportSize({ width, height: 844 })
        await page.goto(`${lang}/components/field/`)
        const example = page.getByTestId('docs-example-field-basic')
        const summary = example.locator('summary')
        const copy = example.getByTestId('docs-copy-field-basic')
        const file = example.locator('a[href$="/field/basic.tsx"]')
        const code = example.locator('pre')

        await expect(file).toBeHidden()
        await summary.focus()
        await page.keyboard.press('Tab')
        await expect(copy).toBeFocused()
        await page.keyboard.press('Shift+Tab')
        await expect(summary).toBeFocused()

        await page.keyboard.press('Enter')
        await expect(file).toBeVisible()
        await page.keyboard.press('Tab')
        await expect(copy).toBeFocused()
        await expect(copy).toHaveCSS('outline-style', 'solid')
        await page.keyboard.press('Space')
        await expect(copy).toHaveText(copied)
        expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('function FieldBasic')

        await page.keyboard.press('Tab')
        await expect(file).toBeFocused()
        await page.keyboard.press('Tab')
        await expect(code).toBeFocused()
        await expect(code).toHaveCSS('outline-style', 'solid')
        if (width === 390) {
          await page.keyboard.press('ArrowRight')
          await expect.poll(() => code.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
        }
        for (const control of [file, copy, summary]) {
          await page.keyboard.press('Shift+Tab')
          await expect(control).toBeFocused()
        }
        await page.keyboard.press('Space')
        await expect(file).toBeHidden()
        await page.keyboard.press('Tab')
        await expect(copy).toBeFocused()
        await page.evaluate(() => navigator.clipboard.writeText(''))
        await page.keyboard.press('Enter')
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('function FieldBasic')
      })
    }
  }

  test('serves every Chinese route as a real document', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('会描述自己的组件库')
    await expect(page.locator('.docs-prose pre code').first()).toContainText('# 应用入口')
    await expect(page.locator('.docs-prose pre code').first()).toContainText('保存更改')

    await page.goto('/components/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('全部组件')
    await expect(page.getByTestId('category-actions')).toBeVisible()
    await expect(page.getByTestId('category-data-grid')).toBeVisible()

    await page.goto('/components/button/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('按钮')
    await expect(page.getByTestId('docs-props')).toContainText('variant')
    await expect(page.getByTestId('docs-theming')).toContainText('.xui-button')
    await expect(page.getByTestId('docs-example-button-basic')).toBeVisible()
    await expect(page.getByTestId('docs-toc')).toBeVisible()
    await expect(page.locator('#when-to-use')).toContainText('何时使用')
    await expect(page.locator('#notes')).toContainText('注意事项')

    await page.goto('/components/data-grid/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('数据网格')
    await expect(page.getByTestId('docs-status')).toHaveText('Beta')

    for (const [route, heading] of [
      ['/guides/installation/', '安装'],
      ['/guides/theming/', '主题'],
      ['/guides/ai/', 'AI 指南'],
      ['/guides/data-grid/', 'DataGrid'],
    ] as const) {
      await page.goto(route)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
    }
  })

  test('serves every English route as a real document', async ({ page }) => {
    await page.goto('/en/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Components that describe themselves')
    await expect(page.locator('.docs-prose pre code').first()).toContainText('# app entry')
    await expect(page.locator('.docs-prose pre code').first()).toContainText('Save changes')
    await expect(page.locator('.docs-prose pre code').first()).not.toContainText('应用入口')

    await page.goto('/en/components/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('All components')

    await page.goto('/en/components/button/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Button')
    await expect(page.locator('#when-to-use')).toContainText('When to use')
    await expect(page.locator('#notes')).toContainText('Caveats')
    await expect(page.getByTestId('docs-example-button-basic')).toBeVisible()

    for (const [route, heading] of [
      ['/en/guides/installation/', 'Installation'],
      ['/en/guides/theming/', 'Theming'],
      ['/en/guides/ai/', 'AI guide'],
      ['/en/guides/data-grid/', 'DataGrid'],
    ] as const) {
      await page.goto(route)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
    }
  })

  test('publishes the manifest and bilingual llms artifacts', async ({ request }) => {
    const manifestResponse = await request.get('/components.json')
    expect(manifestResponse.status()).toBe(200)
    const manifest = (await manifestResponse.json()) as {
      schemaVersion: number
      sourceHash: string
      releaseStage: string
      defaultLocale: string
      locales: string[]
      components: Array<{
        slug: string
        name: string
        nameZh: string
        docs: string
        docsEn: string
        typeShapes: Array<{ name: string }>
        examples: Array<{ id: string; source: string; publishedPath: string }>
      }>
    }
    expect(manifest.schemaVersion).toBe(1)
    expect(manifest.releaseStage).toBe('pre-1.0')
    expect(manifest.defaultLocale).toBe('zh-CN')
    expect(manifest.locales).toEqual(['zh-CN', 'en'])
    expect(manifest.sourceHash).toMatch(/^sha256:/)
    expect(manifest.components).toHaveLength(49)
    for (const component of manifest.components) {
      expect(component.docs).toBe(`/components/${component.slug}/`)
      expect(component.docsEn).toBe(`/en/components/${component.slug}/`)
      for (const example of component.examples) {
        expect(example.source).toContain(`data-testid="example-${component.slug}-${example.id}"`)
        expect(example.publishedPath).toBe(`docs/examples/${component.slug}/${example.id}.tsx`)
      }
    }
    const dataGrid = manifest.components.find((component) => component.slug === 'data-grid')
    expect(dataGrid?.typeShapes.map((shape) => shape.name)).toContain('DataGridColumn')
    expect(dataGrid?.typeShapes.map((shape) => shape.name)).toContain('DataGridState')

    const llmsResponse = await request.get('/llms.txt')
    expect(llmsResponse.status()).toBe(200)
    const llms = await llmsResponse.text()
    expect(llms).toContain('## 常见陷阱')
    expect(llms).toContain('## 组件')
    expect(llms).toContain('## 快速开始示例')
    expect(llms).toContain('发布阶段：`pre-1.0`')
    expect(llms).toContain('noValidate')

    const llmsEnResponse = await request.get('/llms-en.txt')
    expect(llmsEnResponse.status()).toBe(200)
    const llmsEn = await llmsEnResponse.text()
    expect(llmsEn).toContain('## Common pitfalls')
    expect(llmsEn).toContain('## Components')
    expect(llmsEn).toContain('## Quick start examples')
    expect(llmsEn).toContain('Release stage: `pre-1.0`')
    expect(llmsEn).toContain('noValidate')

    const fragmentResponse = await request.get('/docs/components/button.md')
    expect(fragmentResponse.status()).toBe(200)
    const fragment = await fragmentResponse.text()
    expect(fragment).toContain('slug: button')
    expect(fragment).toContain('| 参数 | 说明 | 类型 | 默认值 |')
    expect(fragment).toContain('已发布源码：')
    expect(fragment).toContain("import { Button } from '@xunserver/xui'")

    const englishFragment = await (await request.get('/docs/components/en/button.md')).text()
    expect(englishFragment).toContain('slug: button')
    expect(englishFragment).toContain('| Prop | Description | Type | Default |')
    expect(englishFragment).toContain('Published source:')

    const inputFragment = await (await request.get('/docs/components/input.md')).text()
    expect(inputFragment).toContain('原生 `<input>` 属性')
    expect(inputFragment).toContain('`placeholder`')
    expect(inputFragment).toContain('`onChange`')

    const dataGridFragment = await (await request.get('/docs/components/data-grid.md')).text()
    expect(dataGridFragment).toContain('#### `DataGridColumn`')
    expect(dataGridFragment).toContain('accessor')
    expect(dataGridFragment).toContain('cell')
    expect(dataGridFragment).toContain('minWidth')
    expect(dataGridFragment).toContain('maxWidth')

    const exampleResponse = await request.get('/docs/examples/button/basic.tsx')
    expect(exampleResponse.status()).toBe(200)
    expect(await exampleResponse.text()).toContain('data-testid="example-button-basic"')
  })

  test('switches theme and density without a reload', async ({ page }) => {
    await page.goto('/components/')
    const html = page.locator('html')
    const backgroundBefore = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--xui-background').trim(),
    )
    await page.getByTestId('docs-theme-toggle').click()
    await expect(html).toHaveAttribute('data-xui-theme', 'trading-light')
    const backgroundAfter = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--xui-background').trim(),
    )
    expect(backgroundAfter).not.toBe(backgroundBefore)
    await expect(page.getByTestId('docs-theme-toggle')).toHaveAttribute('aria-pressed', 'true')

    const density = page.getByTestId('docs-density-toggle')
    await expect(html).toHaveAttribute('data-xui-density', 'default')
    await density.click()
    await expect(html).toHaveAttribute('data-xui-density', 'comfortable')
    await density.click()
    await expect(html).toHaveAttribute('data-xui-density', 'compact')
  })

  test('sets html lang and data-xui-lang for every locale', async ({ page }) => {
    for (const [route, lang, xuiLang] of [
      ['/', 'zh-CN', 'zh'],
      ['/components/button/', 'zh-CN', 'zh'],
      ['/en/', 'en', 'en'],
      ['/en/components/button/', 'en', 'en'],
    ] as const) {
      await page.goto(route)
      await expect(page.locator('html'), route).toHaveAttribute('lang', lang)
      await expect(page.locator('html'), route).toHaveAttribute('data-xui-lang', xuiLang)
    }
  })

  test('keeps component and guide links in the current language', async ({ page }) => {
    const localeLinks = async () =>
      page.locator('.docs-nav a[href]').evaluateAll((anchors) =>
        anchors
          .map((anchor) => anchor.getAttribute('href') ?? '')
          .filter((href) => href.includes('/components/') || href.includes('/guides/')),
      )

    await page.goto('/components/button/')
    const chineseLinks = await localeLinks()
    expect(chineseLinks.length).toBeGreaterThan(0)
    for (const href of chineseLinks) {
      expect(href, href).not.toMatch(/\/en\/(components|guides)\//)
    }

    await page.goto('/en/components/button/')
    const englishLinks = await localeLinks()
    expect(englishLinks.length).toBeGreaterThan(0)
    for (const href of englishLinks) {
      expect(href, href).toMatch(/\/en\/(components|guides)\//)
    }
  })

  test('applies the remembered language before hydration on home', async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('xui-docs-lang', 'en')
    })
    await page.goto('/')
    await expect(page).toHaveURL(/\/en\/$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.locator('html')).toHaveAttribute('data-xui-lang', 'en')
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Components that describe themselves',
    )
  })

  test('switches language and remembers the choice', async ({ page }) => {
    await page.goto('/components/button/')
    const toggle = page.getByTestId('docs-language-toggle')
    await expect(toggle).toHaveText('EN')
    await toggle.click()
    await expect(page).toHaveURL(/\/en\/components\/button\/$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Button')

    await page.goto('/')
    await expect(page).toHaveURL(/\/en\/$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Components that describe themselves',
    )

    await page.getByTestId('docs-language-toggle').click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('会描述自己的组件库')
  })

  test('searches component navigation by Chinese and English keywords', async ({ page }) => {
    await page.goto('/components/')
    const search = page.getByTestId('docs-nav-search')
    await search.fill('按钮')
    await expect(page.getByTestId('nav-button')).toBeVisible()
    await expect(page.getByTestId('nav-dialog')).toBeHidden()
    await search.fill('dialog')
    await expect(page.getByTestId('nav-dialog')).toBeVisible()
    await expect(page.getByTestId('nav-button')).toBeHidden()
    await search.fill('不存在的组件')
    await expect(page.getByText('没有匹配的组件。')).toBeVisible()
  })

  test('opens an interactive Dialog example and closes it with Escape', async ({ page }) => {
    await page.goto('/components/dialog/')
    const example = page.getByTestId('docs-example-dialog-basic')
    await example.getByRole('button', { name: 'Edit trade' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText('Update the quantity for this order.')
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('hydrates without console errors or page exceptions in both languages', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    page.on('pageerror', (error) => errors.push(error.message))
    for (const route of [
      '/',
      '/components/',
      '/components/button/',
      '/components/data-grid/',
      '/guides/ai/',
      '/en/',
      '/en/components/',
      '/en/components/button/',
      '/en/components/data-grid/',
      '/en/guides/ai/',
    ]) {
      await page.goto(route)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    }
    expect(errors).toEqual([])
  })

  test('shows content with JavaScript disabled', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/components/button/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('按钮')
    await expect(page.locator('h2', { hasText: 'API' })).toBeVisible()
    await expect(page.getByTestId('docs-props')).toContainText('variant')
    await expect(page.getByTestId('docs-theming')).toContainText('--button-bg')
    await expect(page.locator('table').first()).toBeVisible()
    await context.close()

    const english = await browser.newContext({ javaScriptEnabled: false })
    const englishPage = await english.newPage()
    await englishPage.goto('/en/components/button/')
    await expect(englishPage.getByRole('heading', { level: 1 })).toHaveText('Button')
    await expect(englishPage.locator('h2', { hasText: 'API' })).toBeVisible()
    await english.close()
  })

  test('renders every registered example in a browser in both languages', async ({ page, request }) => {
    test.setTimeout(180_000)
    const manifest = (await (await request.get('/components.json')).json()) as {
      components: Array<{ slug: string; examples: Array<{ id: string }> }>
    }
    for (const component of manifest.components) {
      for (const prefix of ['', '/en']) {
        await page.goto(`${prefix}/components/${component.slug}/`)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        for (const example of component.examples) {
          await expect(
            page.getByTestId(`docs-example-${component.slug}-${example.id}`),
            `${prefix}${component.slug}/${example.id}`,
          ).toBeVisible()
        }
      }
    }
  })

  test('opens and closes the controlled Dialog example with Escape', async ({ page }) => {
    await page.goto('/components/dialog/')
    const example = page.getByTestId('docs-example-dialog-controlled')
    const status = example.locator('p[role="status"]')
    await expect(status).toHaveText('Dialog is closed')
    await example.getByRole('button', { name: 'Open controlled dialog' }).click()
    await expect(status).toHaveText('Dialog is open')
    await expect(page.getByRole('dialog', { name: 'Controlled dialog' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(status).toHaveText('Dialog is closed')
    await expect(page.getByRole('dialog', { name: 'Controlled dialog' })).toBeHidden()
  })

  test('Field validation runs onSubmit with noValidate and renders Field.Error', async ({ page }) => {
    await page.goto('/components/field/')
    const example = page.getByTestId('docs-example-field-validation')
    await example.getByRole('button', { name: 'Save' }).click()
    await expect(example.locator('.xui-field-error')).toHaveText('Enter a valid email address.')
    await example.getByRole('textbox', { name: 'Email' }).fill('desk@example.com')
    await example.getByRole('button', { name: 'Save' }).click()
    await expect(example.locator('p[role="status"]')).toHaveText('Saved.')
  })

  test('Select updates controlled value and open state', async ({ page }) => {
    await page.goto('/components/select/')
    const example = page.getByTestId('docs-example-select-controlled')
    const status = example.locator('p[role="status"]')
    await expect(status).toHaveText('Selected aapl; closed')
    await example.getByRole('combobox', { name: 'Symbol' }).click()
    await expect(status).toHaveText('Selected aapl; open')
    await page.getByRole('option', { name: 'Microsoft' }).click()
    await expect(status).toHaveText('Selected msft; closed')
  })

  test('has a skip link, landmarks, and keyboard-reachable navigation', async ({ page }) => {
    await page.goto('/components/button/')
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: '跳到正文' })).toBeFocused()
    await expect(page.getByRole('navigation', { name: '文档导航' })).toBeVisible()
    await expect(page.getByRole('main')).toBeVisible()
  })

  test('English accessibility tables use language-neutral key names', async ({ page }) => {
    for (const slug of ['accordion', 'calendar', 'combobox', 'visually-hidden']) {
      await page.goto(`/en/components/${slug}/`)
      const keys = await page.locator('#accessibility table tbody th').allTextContents()
      expect(keys.length, slug).toBeGreaterThan(0)
      for (const key of keys) {
        expect(key, `${slug}: ${key}`).not.toMatch(/[一-鿿]/)
      }
    }
  })

  test('right-hand table of contents tracks and jumps to sections', async ({ page }) => {
    await page.goto('/components/button/')
    const toc = page.getByTestId('docs-toc')
    await expect(toc).toBeVisible()
    await toc.getByRole('link', { name: '代码演示' }).click()
    await expect(page).toHaveURL(/#examples$/)
    await expect(page.locator('#examples')).toBeVisible()
  })
})

test('Drawer form example opens, selects a Combobox option, and submits', async ({ page }) => {
  await page.goto('/components/drawer/')
  const example = page.getByTestId('docs-example-drawer-form-combobox')
  await example.getByRole('button', { name: 'New order' }).click()
  const drawer = page.getByRole('dialog', { name: 'New order' })
  await expect(drawer).toBeVisible()
  const input = drawer.getByLabel('Symbol')
  await input.click()
  const option = page.getByRole('option', { name: 'MSFT' })
  await expect(option).toBeVisible()
  expect(
    await option.evaluate((element) => element.closest('[aria-hidden="true"]') === null),
  ).toBe(true)
  await option.click()
  await expect(input).toHaveValue('MSFT')
  await drawer.getByRole('button', { name: 'Review order' }).click()
  await expect(page.getByTestId('example-drawer-form-result')).toHaveText('MSFT')
  await expect(drawer).toBeVisible()
})

test('locale docs page renders the provider example and has no axe violations', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'docs', 'docs project only')
  await page.goto('/components/locale/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('语言环境')
  const example = page.getByTestId('example-locale-basic')
  await expect(example.getByTestId('locale-example-value')).toHaveText('de-DE')
  const button = example.getByRole('button', { name: /Locale:/ })
  await page.mouse.click(1, 1)
  for (let index = 0; index < 80; index += 1) {
    await page.keyboard.press('Tab')
    if (await button.evaluate((element) => element === document.activeElement)) {
      expect(await button.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
      break
    }
  }
  await expect(button).toBeFocused()
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(
    results.violations.map((violation) => ({
      id: violation.id,
      targets: violation.nodes.map((node) => node.target),
    })),
  ).toEqual([])
})

test('calendar docs page exposes the APG grid and has no axe violations', async ({ page }) => {
  await page.goto('/components/calendar/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('日历')
  const example = page.getByTestId('example-calendar-basic')
  const grid = example.getByRole('grid')
  await expect(grid).toBeVisible()
  const selected = example.locator('[data-date="2026-03-05"]')
  await expect(example.locator('[role="gridcell"][tabindex="0"]')).toHaveCount(1)
  await page.mouse.click(1, 1)
  for (let index = 0; index < 80; index += 1) {
    await page.keyboard.press('Tab')
    if (await selected.evaluate((element) => element === document.activeElement)) break
  }
  await expect(selected).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(example.locator('[data-date="2026-03-06"]')).toBeFocused()
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(
    results.violations.map((violation) => ({
      id: violation.id,
      targets: violation.nodes.map((node) => node.target),
    })),
  ).toEqual([])
})


test('date-picker docs page exposes segments and calendar and has no axe violations', async ({ page }) => {
  await page.goto('/components/date-picker/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('日期选择器')
  const example = page.getByTestId('example-date-picker-basic')
  await expect(example.locator('.xui-date-picker-segment').first()).toBeVisible()
  const segments = example.getByRole('spinbutton')
  await expect(segments).toHaveCount(3)
  await page.mouse.click(1, 1)
  for (let index = 0; index < 80; index += 1) {
    await page.keyboard.press('Tab')
    if (await segments.first().evaluate((element) => element === document.activeElement)) break
  }
  await expect(segments.first()).toBeFocused()
  expect(await segments.first().evaluate((element) => element.matches(':focus-visible'))).toBe(true)
  await dateSegment(example, 'year').click()
  await page.keyboard.type('2026')
  await dateSegment(example, 'month').click()
  await page.keyboard.type('03')
  await dateSegment(example, 'day').click()
  await page.keyboard.type('21')
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('example-date-picker-value')).toHaveText('2026-03-21')
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.evaluate(() => navigator.clipboard.writeText('2026-04-02'))
  await dateSegment(example, 'year').click()
  await page.keyboard.press('Control+V')
  await expect(page.getByTestId('example-date-picker-value')).toHaveText('2026-04-02')
  await example.getByTestId('date-picker-trigger').click()
  await expect(page.getByRole('grid')).toBeVisible()
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(results.violations.map((violation) => violation.id)).toEqual([])
})

test('date-picker locale-order keyboard entry from the month segment', async ({ page }) => {
  await page.goto('/en/components/date-picker/')
  const example = page.getByTestId('example-date-picker-basic')
  const value = page.getByTestId('example-date-picker-value')
  const segments = example.getByRole('spinbutton')

  await example.getByTestId('date-picker-clear').click()
  await segments.nth(0).click()
  await page.keyboard.type('03212026')
  await expect(segments).toHaveText(['3', '21', '2026'])
  // Typing alone never commits.
  await expect(value).toBeEmpty()
  await page.keyboard.press('Enter')
  await expect(value).toHaveText('2026-03-21')
  await expect(segments).toHaveText(['3', '21', '2026'])
})

test('date-picker uses year, month, day order for Chinese docs', async ({ page }) => {
  await page.goto('/components/date-picker/')
  const example = page.getByTestId('example-date-picker-basic')
  const value = page.getByTestId('example-date-picker-value')

  await expect(dateSegment(example, 'year')).toBeVisible()
  await example.getByTestId('date-picker-clear').click()
  await dateSegment(example, 'year').click()
  await page.keyboard.type('2026')
  await dateSegment(example, 'month').click()
  await page.keyboard.type('03')
  await dateSegment(example, 'day').click()
  await page.keyboard.type('21')
  await page.keyboard.press('Enter')
  await expect(value).toHaveText('2026-03-21')
})

test('date-picker does not reorder an unsupported year-first stream', async ({ page }) => {
  await page.goto('/en/components/date-picker/')
  const example = page.getByTestId('example-date-picker-basic')
  const value = page.getByTestId('example-date-picker-value')
  const segments = example.getByRole('spinbutton')

  await example.getByTestId('date-picker-clear').click()
  await segments.nth(2).click()
  await page.keyboard.type('20260321')
  await page.waitForTimeout(400)
  await expect(value).toBeEmpty()
  await expect(example.locator('.xui-date-picker')).toHaveAttribute('data-invalid', '')
})

test('date-picker unit-digit month and day typing commits only on Enter', async ({ page }) => {
  await page.goto('/components/date-picker/')
  const example = page.getByTestId('example-date-picker-basic')
  const value = page.getByTestId('example-date-picker-value')
  const hidden = example.locator('input[type="hidden"]')

  await example.getByTestId('date-picker-clear').click()
  await dateSegment(example, 'year').click()
  await page.keyboard.type('2026')
  await dateSegment(example, 'month').click()
  await page.keyboard.type('3')
  await dateSegment(example, 'day').click()
  await page.keyboard.type('21')

  await expect(dateSegment(example, 'year')).toHaveText('2026')
  await expect(dateSegment(example, 'month')).toHaveText('3')
  await expect(dateSegment(example, 'day')).toHaveText('21')
  await expect(value).toBeEmpty()
  await expect(hidden).toHaveValue('')

  await page.keyboard.press('Enter')
  await expect(value).toHaveText('2026-03-21')
  await expect(hidden).toHaveValue('2026-03-21')
  await page.keyboard.press('Enter')
  await expect(value).toHaveText('2026-03-21')
  await expect(hidden).toHaveValue('2026-03-21')
})

test('date-picker re-entry over an existing value ends on the typed date', async ({ page }) => {
  await page.goto('/components/date-picker/')
  const example = page.getByTestId('example-date-picker-basic')
  const value = page.getByTestId('example-date-picker-value')

  await dateSegment(example, 'year').click()
  await page.keyboard.type('2026')
  await dateSegment(example, 'month').click()
  await page.keyboard.type('3')
  await dateSegment(example, 'day').click()
  await page.keyboard.type('21')

  await expect(dateSegment(example, 'year')).toHaveText('2026')
  await expect(dateSegment(example, 'month')).toHaveText('3')
  await expect(dateSegment(example, 'day')).toHaveText('21')
  // The committed value is untouched until an explicit signal.
  await expect(value).toHaveText('2026-03-05')

  await page.keyboard.press('Enter')
  await expect(value).toHaveText('2026-03-21')
  await expect(dateSegment(example, 'year')).toHaveText('2026')
  await expect(dateSegment(example, 'month')).toHaveText('3')
  await expect(dateSegment(example, 'day')).toHaveText('21')
})

test('date-picker backspace keeps the committed value until an explicit signal', async ({ page }) => {
  await page.goto('/components/date-picker/')
  const example = page.getByTestId('example-date-picker-basic')
  const value = page.getByTestId('example-date-picker-value')
  const hidden = example.locator('input[type="hidden"]')

  await dateSegment(example, 'year').click()
  await page.keyboard.type('2026')
  await dateSegment(example, 'month').click()
  await page.keyboard.type('3')
  await dateSegment(example, 'day').click()
  await page.keyboard.type('21')
  await page.keyboard.press('Enter')
  await expect(value).toHaveText('2026-03-21')

  await dateSegment(example, 'day').click()
  await page.keyboard.press('Backspace')

  // The visible day becomes 2, but Backspace does not rewrite the committed value.
  await expect(dateSegment(example, 'day')).toHaveText('2')
  await expect(value).toHaveText('2026-03-21')
  await expect(hidden).toHaveValue('2026-03-21')
  await expect(example.locator('.xui-date-picker')).toHaveAttribute('data-invalid', '')

  await page.keyboard.press('Enter')
  await expect(value).toHaveText('2026-03-02')
  await expect(hidden).toHaveValue('2026-03-02')
})

test('date-picker rejects the ambiguous 01020304 keyboard stream', async ({ page }) => {
  await page.goto('/en/components/date-picker/')
  const example = page.getByTestId('example-date-picker-basic')
  const value = page.getByTestId('example-date-picker-value')
  const hidden = example.locator('input[type="hidden"]')
  const segments = example.getByRole('spinbutton')

  await example.getByTestId('date-picker-clear').click()
  await segments.nth(0).click()
  await page.keyboard.type('01020304')

  await expect(value).toBeEmpty()
  await expect(hidden).toHaveValue('')
  await expect(example.locator('.xui-date-picker')).toHaveAttribute('data-invalid', '')
})

test('date-picker advances focus between segments as they fill', async ({ page }) => {
  await page.goto('/en/components/date-picker/')
  const example = page.getByTestId('example-date-picker-basic')
  const segments = example.getByRole('spinbutton')

  await example.getByTestId('date-picker-clear').click()
  await segments.nth(0).click()
  await page.keyboard.type('03')
  await expect(segments.nth(1)).toBeFocused()
  await page.keyboard.type('21')
  await expect(segments.nth(2)).toBeFocused()
})
