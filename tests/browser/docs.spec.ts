import { expect, test } from '@playwright/test'

test.describe('docs site', () => {
  test('serves every route as a real document', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Components that describe themselves')

    await page.goto('/components/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('All components')
    await expect(page.getByTestId('category-actions')).toBeVisible()
    await expect(page.getByTestId('category-data-grid')).toBeVisible()

    await page.goto('/components/button/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Button')
    await expect(page.getByTestId('docs-props')).toContainText('variant')
    await expect(page.getByTestId('docs-theming')).toContainText('.xui-button')
    await expect(page.getByTestId('docs-example-button-basic')).toBeVisible()

    await page.goto('/components/data-grid/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('DataGrid')
    await expect(page.getByTestId('docs-status')).toHaveText('Beta')

    for (const [route, heading] of [
      ['/guides/installation/', 'Installation'],
      ['/guides/theming/', 'Theming'],
      ['/guides/ai/', 'AI guide'],
      ['/guides/data-grid/', 'DataGrid'],
    ] as const) {
      await page.goto(route)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
    }
  })

  test('publishes the manifest and llms artifacts', async ({ request }) => {
    const manifestResponse = await request.get('/components.json')
    expect(manifestResponse.status()).toBe(200)
    const manifest = (await manifestResponse.json()) as {
      schemaVersion: number
      sourceHash: string
      components: unknown[]
    }
    expect(manifest.schemaVersion).toBe(1)
    expect(manifest.sourceHash).toMatch(/^sha256:/)
    expect(manifest.components).toHaveLength(46)

    const llmsResponse = await request.get('/llms.txt')
    expect(llmsResponse.status()).toBe(200)
    const llms = await llmsResponse.text()
    expect(llms).toContain('## Common pitfalls')
    expect(llms).toContain('## Components')

    const fragmentResponse = await request.get('/docs/components/button.md')
    expect(fragmentResponse.status()).toBe(200)
    expect(await fragmentResponse.text()).toContain('slug: "button"')

    const exampleResponse = await request.get('/docs/examples/button/basic.tsx')
    expect(exampleResponse.status()).toBe(200)
    expect(await exampleResponse.text()).toContain('data-testid="example-button-basic"')
  })

  test('switches theme without a reload', async ({ page }) => {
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

  test('hydrates without console errors or page exceptions', async ({ page }) => {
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
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Button')
    await expect(page.locator('h2', { hasText: 'Props' })).toBeVisible()
    await expect(page.getByTestId('docs-props')).toContainText('variant')
    await expect(page.getByTestId('docs-theming')).toContainText('--button-bg')
    await expect(page.locator('table').first()).toBeVisible()
    await context.close()
  })

  test('has a skip link, landmarks, and keyboard-reachable navigation', async ({ page }) => {
    await page.goto('/components/button/')
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
    await expect(page.getByRole('navigation', { name: 'Documentation' })).toBeVisible()
    await expect(page.getByRole('main')).toBeVisible()
  })
})
