import AxeBuilder from '@axe-core/playwright'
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
      releaseStage: string
      components: Array<{
        slug: string
        typeShapes: Array<{ name: string }>
        examples: Array<{ id: string; source: string; publishedPath: string }>
      }>
    }
    expect(manifest.schemaVersion).toBe(1)
    expect(manifest.releaseStage).toBe('pre-1.0')
    expect(manifest.sourceHash).toMatch(/^sha256:/)
    expect(manifest.components).toHaveLength(48)
    for (const component of manifest.components) {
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
    expect(llms).toContain('## Common pitfalls')
    expect(llms).toContain('## Components')
    expect(llms).toContain('## Quick start examples')
    expect(llms).toContain('Release stage: `pre-1.0`')
    expect(llms).toContain('noValidate')

    const fragmentResponse = await request.get('/docs/components/button.md')
    expect(fragmentResponse.status()).toBe(200)
    const fragment = await fragmentResponse.text()
    expect(fragment).toContain('slug: "button"')
    expect(fragment).toContain('| Prop | Type | Optional | Default |')
    expect(fragment).toContain('Published source:')
    expect(fragment).toContain("import { Button } from '@xui/react'")

    const inputFragment = await (await request.get('/docs/components/input.md')).text()
    expect(inputFragment).toContain('Native `<input>` props')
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

  test('renders every registered example in a browser', async ({ page, request }) => {
    test.setTimeout(180_000)
    const manifest = (await (await request.get('/components.json')).json()) as {
      components: Array<{ slug: string; examples: Array<{ id: string }> }>
    }
    for (const component of manifest.components) {
      await page.goto(`/components/${component.slug}/`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      for (const example of component.examples) {
        await expect(
          page.getByTestId(`docs-example-${component.slug}-${example.id}`),
          `${component.slug}/${example.id}`,
        ).toBeVisible()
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
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
    await expect(page.getByRole('navigation', { name: 'Documentation' })).toBeVisible()
    await expect(page.getByRole('main')).toBeVisible()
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
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Locale')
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
  expect(results.violations.map((violation) => violation.id)).toEqual([])
})


test('calendar docs page exposes the APG grid and has no axe violations', async ({ page }) => {
  await page.goto('/components/calendar/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Calendar')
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
  expect(results.violations.map((violation) => violation.id)).toEqual([])
})
