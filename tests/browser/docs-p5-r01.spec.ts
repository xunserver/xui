import { expect, test, type Locator, type Page } from '@playwright/test'

async function prepare(
  page: Page,
  preferences: { theme?: string; density?: string; lang?: string } = {},
) {
  const { theme = 'trading-dark', density = 'default', lang = 'zh' } = preferences
  await page.addInitScript(
    ({ theme: nextTheme, density: nextDensity, lang: nextLang }) => {
      window.localStorage.setItem('x-docs-theme', nextTheme)
      window.localStorage.setItem('x-docs-density', nextDensity)
      window.localStorage.setItem('x-docs-lang', nextLang)
    },
    { theme, density, lang },
  )
}

async function denyClipboard(page: Page) {
  await page.addInitScript(() => {
    const denied = {
      writeText: () => Promise.reject(new DOMException('Clipboard permission denied', 'NotAllowedError')),
      readText: () => Promise.resolve(''),
    }
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      get: () => denied,
    })
  })
}

function example(page: Page, slug: string, id = 'basic'): Locator {
  return page.getByTestId(`docs-example-${slug}-${id}`)
}

async function openExampleSource(frame: Locator) {
  const details = frame.locator('details')
  const open = await details.evaluate((element) => (element as HTMLDetailsElement).open)
  if (!open) {
    await frame.locator('summary').focus()
    await frame.locator('summary').press('Enter')
  }
  await expect(details).toHaveAttribute('open', '')
}

test.describe('R01 code reading surface', () => {
  test('CodeBlock keeps copy exact, announces success, and scrolls long lines with Home and End', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.setViewportSize({ width: 320, height: 844 })
    await prepare(page)
    await page.goto('/guides/installation/')

    const block = page.getByTestId('docs-code-order')
    const pre = block.getByTestId('docs-code-order-pre')
    const copy = block.getByTestId('docs-code-order-copy')
    const code = pre.locator('code')
    const raw = (await code.textContent()) ?? ''
    expect(raw).toContain('@import "@xunserver/xui/styles.css";')
    expect(await pre.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true)

    await expect(pre).toHaveAttribute('role', 'region')
    await expect(pre).toHaveAttribute('tabindex', '0')
    await copy.click()
    await expect(copy).toHaveText('已复制')
    await expect(block.getByRole('status')).toContainText('已复制')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(raw)

    await pre.focus()
    await page.keyboard.press('End')
    await expect
      .poll(() => pre.evaluate((element) => element.scrollLeft))
      .toBeGreaterThan(0)
    await page.keyboard.press('Home')
    await expect.poll(() => pre.evaluate((element) => element.scrollLeft)).toBe(0)
    await page.keyboard.press('ArrowRight')
    await expect
      .poll(() => pre.evaluate((element) => element.scrollLeft))
      .toBeGreaterThan(0)
  })

  test('CodeBlock failure never claims success and offers a selectable manual path', async ({
    page,
  }) => {
    await denyClipboard(page)
    await page.goto('/en/guides/installation/')

    const block = page.getByTestId('docs-code-install')
    const copy = block.getByTestId('docs-code-install-copy')
    const pre = block.getByTestId('docs-code-install-pre')

    await copy.click()
    await expect(copy).toHaveText('Copy code')
    await expect(block.getByRole('alert')).toBeVisible()
    await expect(block.getByRole('alert')).toContainText(/select|manual/i)
    await expect(pre).toBeFocused()
    const selection = await page.evaluate(() => window.getSelection()?.toString() ?? '')
    expect(selection).toContain('pnpm add @xunserver/xui')
    const userSelect = await pre
      .locator('code')
      .evaluate((element) => getComputedStyle(element).userSelect)
    expect(userSelect).not.toBe('none')
  })
})
