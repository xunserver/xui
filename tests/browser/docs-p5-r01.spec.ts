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

test.describe('R01 example frame reading experience', () => {
  test('example source matches the raw file, keeps line numbers out of copy, and stays escaped', async ({
    page,
    context,
    request,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await prepare(page)
    await page.goto('/en/components/field/')

    const frame = example(page, 'field', 'basic')
    const rawResponse = await request.get('/docs/examples/field/basic.tsx')
    expect(rawResponse.status()).toBe(200)
    const raw = await rawResponse.text()

    await expect(frame.getByRole('heading', { level: 3 })).toHaveText('Basic usage')
    await expect(frame.locator('p', { hasText: 'Compose a label' })).toBeVisible()
    await expect(frame.getByRole('textbox', { name: 'Email' })).toBeVisible()
    await expect(frame.locator('pre')).toBeHidden()

    await openExampleSource(frame)
    const pre = frame.locator('pre')
    const code = pre.locator('code')
    await expect(pre).toBeVisible()
    await expect(code).toHaveText(raw)
    expect(await pre.locator('form, input, button').count()).toBe(0)
    const gutter = pre.locator('.x-code-gutter')
    await expect(gutter).toHaveAttribute('aria-hidden', 'true')
    expect(await gutter.textContent()).toMatch(/^1/)
    await expect(frame.locator('a[href$="/docs/examples/field/basic.tsx"]')).toBeVisible()

    await frame.getByTestId('docs-copy-field-basic').click()
    await expect(frame.getByTestId('docs-copy-field-basic')).toHaveText('Copied')
    await expect(frame.getByTestId('docs-copy-field-basic-status')).toContainText('Copied')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(raw)
  })

  test('expanding source and copying preserve input state, and Reset rebuilds only its own example', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await prepare(page)
    await page.goto('/en/components/field/')

    const validation = example(page, 'field', 'validation')
    const basic = example(page, 'field', 'basic')
    const validationInput = validation.getByRole('textbox', { name: 'Email' })
    const basicInput = basic.getByRole('textbox', { name: 'Email' })

    await validationInput.fill('desk@example.com')
    await basicInput.fill('other@example.com')

    await openExampleSource(validation)
    await expect(validationInput).toHaveValue('desk@example.com')
    await expect(validation.locator('pre')).toBeVisible()

    await validation.getByTestId('docs-copy-field-validation').click()
    await expect(validation.getByTestId('docs-copy-field-validation')).toHaveText('Copied')
    await expect(validationInput).toHaveValue('desk@example.com')
    await expect(validation.locator('pre')).toBeVisible()

    const reset = validation.getByTestId('docs-reset-field-validation')
    await expect(reset).toBeVisible()
    await reset.click()
    await expect(validationInput).toHaveValue('not-an-email')
    await expect(basicInput).toHaveValue('other@example.com')
    await expect(validation.locator('details')).toHaveAttribute('open', '')
  })

  test('example copy denial opens the source, selects the code, and never reports success', async ({
    page,
  }) => {
    await denyClipboard(page)
    await page.goto('/en/components/field/')

    const frame = example(page, 'field', 'basic')
    const copy = frame.getByTestId('docs-copy-field-basic')
    await copy.click()

    await expect(copy).toHaveText('Copy code')
    const alert = frame.getByRole('alert')
    await expect(alert).toBeVisible()
    await expect(alert).toContainText(/select|manual/i)
    await expect(frame.locator('details')).toHaveAttribute('open', '')
    await expect(frame.locator('a[href$="/docs/examples/field/basic.tsx"]')).toBeVisible()
    const pre = frame.locator('pre')
    await expect(pre).toBeFocused()
    const selection = await page.evaluate(() => window.getSelection()?.toString() ?? '')
    expect(selection).toContain('export default function FieldBasic')
    expect(
      await pre.locator('code').evaluate((element) => getComputedStyle(element).userSelect),
    ).not.toBe('none')
  })

  test('examples isolate focus, ids, and Toast providers', async ({ page }) => {
    await prepare(page)
    await page.goto('/en/components/field/')
    const ids = await page.evaluate(() => {
      const all = [...document.querySelectorAll('[id]')].map((element) => element.id)
      const duplicates = all.filter((id, index) => all.indexOf(id) !== index)
      const frames = [...document.querySelectorAll('article.docs-example')].map((frame) => {
        const label = frame.querySelector('label[for]')
        const forId = label?.getAttribute('for') ?? null
        const target = forId === null ? null : document.getElementById(forId)
        return {
          frame: frame.getAttribute('data-testid'),
          forId,
          ownsTarget: target !== null && frame.contains(target),
        }
      })
      return { duplicates, frames }
    })
    expect(ids.duplicates).toEqual([])
    const labeled = ids.frames.filter((frame) => frame.forId !== null)
    expect(labeled.length).toBeGreaterThanOrEqual(2)
    expect(new Set(labeled.map((frame) => frame.forId)).size).toBe(labeled.length)
    for (const entry of labeled) {
      expect(entry.ownsTarget, `${entry.frame} label target`).toBe(true)
    }

    await page.goto('/en/components/tooltip/')
    const basicTrigger = example(page, 'tooltip', 'basic').getByRole('button', {
      name: 'Hover for help',
    })
    await basicTrigger.evaluate((element) => element.scrollIntoView({ block: 'center' }))
    await page.waitForTimeout(200)
    await basicTrigger.focus()
    const basicTooltip = page.getByRole('tooltip').filter({ hasText: 'Shortcuts are listed' })
    await expect(basicTooltip).toBeVisible()
    const basicId = await basicTrigger.getAttribute('aria-describedby')
    expect(basicId).toBeTruthy()
    expect(await basicTooltip.getAttribute('id')).toBe(basicId)

    const topTrigger = example(page, 'tooltip', 'sides').getByRole('button', { name: 'Top' })
    await topTrigger.evaluate((element) => element.scrollIntoView({ block: 'center' }))
    await page.waitForTimeout(200)
    await topTrigger.focus()
    const topTooltip = page.getByRole('tooltip').filter({ hasText: 'Tooltip on the top' })
    await expect(topTooltip).toBeVisible()
    await expect(basicTooltip).toBeHidden()
    const topId = await topTrigger.getAttribute('aria-describedby')
    expect(topId).toBeTruthy()
    expect(topId).not.toBe(basicId)
    expect(await topTooltip.getAttribute('id')).toBe(topId)
    await page.keyboard.press('Escape')
    await expect(topTooltip).toBeHidden()
    await expect(topTrigger).toBeFocused()

    await page.goto('/en/components/dialog/')
    const editTrigger = example(page, 'dialog', 'basic').getByRole('button', { name: 'Edit trade' })
    await editTrigger.focus()
    await page.keyboard.press('Enter')
    const basicDialog = page.getByRole('dialog', { name: 'Edit trade' })
    await expect(basicDialog).toBeVisible()
    await expect(page.getByRole('dialog')).toHaveCount(1)
    await page.keyboard.press('Escape')
    await expect(basicDialog).toBeHidden()
    await expect(editTrigger).toBeFocused()

    const historyTrigger = example(page, 'dialog', 'scroll').getByRole('button', {
      name: 'View order history',
    })
    await historyTrigger.focus()
    await page.keyboard.press('Enter')
    const historyDialog = page.getByRole('dialog', { name: 'Order history' })
    await expect(historyDialog).toBeVisible()
    await expect(page.getByRole('dialog')).toHaveCount(1)
    await page.keyboard.press('Escape')
    await expect(historyDialog).toBeHidden()
    await expect(historyTrigger).toBeFocused()

    await page.goto('/en/components/toast/')
    await example(page, 'toast', 'basic').getByRole('button', { name: 'Show toast' }).click()
    await expect(page.locator('.x-toast').filter({ hasText: 'Saved' })).toBeVisible()
    await example(page, 'toast', 'tones').getByRole('button', { name: 'Danger' }).click()
    await expect(page.locator('.x-toast').filter({ hasText: 'Danger notification' })).toBeVisible()
    await expect(page.locator('.x-toast')).toHaveCount(2)
    await example(page, 'toast', 'basic').getByTestId('docs-reset-toast-basic').click()
    await expect(page.locator('.x-toast').filter({ hasText: 'Saved' })).toHaveCount(0)
    await expect(page.locator('.x-toast').filter({ hasText: 'Danger notification' })).toBeVisible()
  })

  test('overlays inside example previews are not clipped, stay positioned, close on Escape, and restore focus', async ({
    page,
  }) => {
    await prepare(page)
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/en/components/tooltip/')

    const edge = example(page, 'tooltip', 'edge')
    await edge.scrollIntoViewIfNeeded()
    const clipping = await edge.evaluate((element) => {
      const preview = element.querySelector('.docs-example-render')
      const read = (node: Element | null) => {
        if (node === null) return null
        const style = getComputedStyle(node)
        return {
          overflowX: style.overflowX,
          overflowY: style.overflowY,
          transform: style.transform,
        }
      }
      return { frame: read(element), preview: read(preview) }
    })
    expect(['hidden', 'clip']).not.toContain(clipping.frame?.overflowX)
    expect(['hidden', 'clip']).not.toContain(clipping.frame?.overflowY)
    expect(clipping.frame?.transform).toBe('none')
    expect(['hidden', 'clip']).not.toContain(clipping.preview?.overflowX)
    expect(['hidden', 'clip']).not.toContain(clipping.preview?.overflowY)
    expect(clipping.preview?.transform).toBe('none')

    for (const label of ['Leading edge', 'Trailing edge']) {
      const trigger = edge.getByRole('button', { name: label })
      await trigger.focus()
      const tooltip = page.getByRole('tooltip')
      await expect(tooltip).toBeVisible()
      const box = await tooltip.boundingBox()
      const viewport = page.viewportSize()
      expect(box, label).not.toBeNull()
      expect(viewport).not.toBeNull()
      expect(box!.x).toBeGreaterThanOrEqual(0)
      expect(box!.y).toBeGreaterThanOrEqual(0)
      expect(box!.x + box!.width).toBeLessThanOrEqual(viewport!.width + 0.5)
      expect(box!.y + box!.height).toBeLessThanOrEqual(viewport!.height + 0.5)
      const onTop = await page.evaluate(
        ({ x, y }) => {
          const target = document.elementFromPoint(x, y)
          return target?.closest('.x-tooltip-content') !== null
        },
        { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 },
      )
      expect(onTop, `${label} tooltip is not clipped`).toBe(true)
      await page.keyboard.press('Escape')
      await expect(tooltip).toBeHidden()
      await expect(trigger).toBeFocused()
    }

    await page.goto('/en/components/popover/')
    const popoverTrigger = example(page, 'popover', 'basic').getByRole('button', {
      name: 'Account details',
    })
    await popoverTrigger.focus()
    await page.keyboard.press('Enter')
    const popover = page.locator('.x-popover-content')
    await expect(popover).toBeVisible()
    const popoverBox = await popover.boundingBox()
    expect(popoverBox).not.toBeNull()
    expect(popoverBox!.x).toBeGreaterThanOrEqual(0)
    expect(popoverBox!.y).toBeGreaterThanOrEqual(0)
    expect(await popover.evaluate((element) => {
      const style = getComputedStyle(element)
      return style.visibility !== 'hidden' && style.display !== 'none'
    })).toBe(true)
    await page.locator('h1').click()
    await expect(popover).toBeHidden()
    await popoverTrigger.focus()
    await page.keyboard.press('Enter')
    await expect(popover).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(popover).toBeHidden()
    await expect(popoverTrigger).toBeFocused()

    await page.goto('/en/components/dropdown-menu/')
    const menuTrigger = example(page, 'dropdown-menu', 'placement').getByRole('button', {
      name: 'Row actions',
    })
    await menuTrigger.focus()
    await page.keyboard.press('Enter')
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    const menuBox = await menu.boundingBox()
    const viewport = page.viewportSize()
    expect(menuBox).not.toBeNull()
    expect(viewport).not.toBeNull()
    expect(menuBox!.x).toBeGreaterThanOrEqual(0)
    expect(menuBox!.y).toBeGreaterThanOrEqual(0)
    expect(menuBox!.x + menuBox!.width).toBeLessThanOrEqual(viewport!.width + 0.5)
    expect(menuBox!.y + menuBox!.height).toBeLessThanOrEqual(viewport!.height + 0.5)
    expect(await page.evaluate(
      ({ x, y }) => document.elementFromPoint(x, y)?.closest('[role="menu"]') !== null,
      { x: menuBox!.x + menuBox!.width / 2, y: menuBox!.y + menuBox!.height / 2 },
    )).toBe(true)
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(menuTrigger).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(menu).toBeVisible()
    await page.mouse.click(640, 420)
    await expect(menu).toBeHidden()
  })

  test('wide examples use available space while narrow layouts only scroll inside the preview', async ({
    page,
  }) => {
    await prepare(page)
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/en/components/table/')
    const wide = example(page, 'table', 'wide')
    const preview = wide.locator('.docs-example-render')
    const desktopPadding = await preview.evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).paddingLeft),
    )
    expect(desktopPadding).toBeGreaterThanOrEqual(20)
    expect(desktopPadding).toBeLessThanOrEqual(32)
    const tableScroll = wide.locator('[data-testid="example-table-wide"]')
    expect(
      await tableScroll.evaluate((element) =>
        Math.abs(element.scrollWidth - element.clientWidth) <= 1,
      ),
    ).toBe(true)

    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/en/components/table/')
    const narrow = example(page, 'table', 'wide')
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= 390),
    ).toBe(true)
    const narrowPadding = await narrow
      .locator('.docs-example-render')
      .evaluate((element) => Number.parseFloat(getComputedStyle(element).paddingLeft))
    expect(narrowPadding).toBeGreaterThanOrEqual(12)
    expect(narrowPadding).toBeLessThanOrEqual(16)
    expect(
      await narrow
        .locator('[data-testid="example-table-wide"]')
        .evaluate((element) => element.scrollWidth > element.clientWidth),
    ).toBe(true)

    await page.goto('/en/components/data-grid/')
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= 390),
    ).toBe(true)
    await expect(example(page, 'data-grid', 'basic')).toBeVisible()
  })

  test('without JavaScript the example keeps guidance, source, and a reachable raw link', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/en/components/field/')

    const frame = example(page, 'field', 'basic')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Field')
    await expect(frame.getByRole('heading', { level: 3 })).toHaveText('Basic usage')
    await expect(frame.locator('p', { hasText: 'Compose a label' })).toBeVisible()
    await expect(frame.getByRole('textbox', { name: 'Email' })).toBeVisible()
    const hint = frame.locator('.x-example-noscript')
    await expect(hint).toBeVisible()
    expect(await hint.evaluate((element) => element.textContent ?? '')).toContain(
      'Interactive previews require JavaScript',
    )

    const code = frame.locator('pre code')
    expect(await code.textContent()).toContain('export default function FieldBasic')
    const link = frame.locator('a[href$="/docs/examples/field/basic.tsx"]')
    expect(await link.getAttribute('href')).toBe('/docs/examples/field/basic.tsx')

    await frame.locator('summary').click()
    await expect(frame.locator('pre')).toBeVisible()
    await expect(link).toBeVisible()
    const response = await page.request.get(new URL('/docs/examples/field/basic.tsx', page.url()).toString())
    expect(response.status()).toBe(200)
    expect(await response.text()).toContain('export default function FieldBasic')
    await context.close()
  })
})

test.describe('R01 Markdown reading typography', () => {
  test('Markdown uses technical typography and shares the code reading surface', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await prepare(page)
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/en/guides/ai/')
    await page.getByTestId('ai-generated-details').locator('summary').click()

    const markdown = page.locator('.x-markdown')
    await expect(markdown).toBeVisible()
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(markdown.locator('h1')).toHaveCount(0)
    expect(await markdown.locator('h2').count()).toBeGreaterThan(0)
    await expect(markdown.locator('blockquote')).toBeVisible()
    await expect(markdown.locator('table')).toBeVisible()
    await expect(markdown.locator('ul li').first()).toBeVisible()
    await expect(markdown.locator('code').first()).toBeVisible()

    const headingSizes = await markdown.locator('h2, h3').evaluateAll((elements) =>
      elements.map((element) => Number.parseFloat(getComputedStyle(element).fontSize)),
    )
    expect(Math.max(...headingSizes)).toBeLessThanOrEqual(28)
    expect(Math.min(...headingSizes)).toBeGreaterThanOrEqual(15)

    const paragraph = markdown.locator('p').first()
    const paragraphSize = await paragraph.evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).fontSize),
    )
    expect(paragraphSize).toBeGreaterThanOrEqual(14)
    expect(paragraphSize).toBeLessThanOrEqual(16)

    const link = markdown.locator('a[href^="/docs/"]').first()
    await expect(link).toBeVisible()
    const linkStyles = await link.evaluate((element) => {
      const style = getComputedStyle(element)
      const parent = element.closest('p, li, td, th') ?? element.parentElement
      return {
        color: style.color,
        decoration: style.textDecorationLine,
        textColor: parent === null ? '' : getComputedStyle(parent).color,
      }
    })
    expect(linkStyles.decoration).toContain('underline')
    expect(linkStyles.color).not.toBe(linkStyles.textColor)
    await link.hover()
    await expect
      .poll(() => link.evaluate((element) => getComputedStyle(element).color))
      .not.toBe(linkStyles.color)
    await link.focus()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Shift+Tab')
    await expect(link).toBeFocused()
    expect(await link.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe('solid')

    const codeBlock = markdown.locator('.docs-code-block').first()
    await expect(codeBlock).toBeVisible()
    await expect(codeBlock.locator('.x-code-language')).toContainText(/bash/i)
    const pre = codeBlock.locator('pre')
    await expect(pre).toHaveAttribute('role', 'region')
    await expect(pre).toHaveAttribute('tabindex', '0')
    const preStyle = await pre.evaluate((element) => {
      const style = getComputedStyle(element)
      const fontSize = Number.parseFloat(style.fontSize)
      const lineHeight = Number.parseFloat(style.lineHeight)
      return { fontSize, ratio: lineHeight / fontSize }
    })
    expect(preStyle.fontSize).toBeGreaterThanOrEqual(12)
    expect(preStyle.fontSize).toBeLessThanOrEqual(13)
    expect(preStyle.ratio).toBeGreaterThanOrEqual(1.5)
    expect(preStyle.ratio).toBeLessThanOrEqual(1.7)
    const code = pre.locator('code')
    expect(await code.textContent()).toBe('pnpm add @xunserver/xui')
    await expect(pre.locator('.x-code-gutter')).toHaveAttribute('aria-hidden', 'true')
    const copy = codeBlock.getByRole('button')
    await copy.click()
    await expect(copy).toHaveText('Copied')
    await expect(codeBlock.getByRole('status')).toContainText('Copied')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      'pnpm add @xunserver/xui',
    )
  })

  test('Markdown fenced blocks keep their language label and exact source in both languages', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await prepare(page)
    await page.goto('/guides/data-grid/')

    const markdown = page.locator('.x-markdown')
    await expect(markdown).toBeVisible()
    const codeBlock = markdown.locator('.docs-code-block').first()
    await expect(codeBlock).toBeVisible()
    await expect(codeBlock).toContainText(/css/i)
    const code = codeBlock.locator('pre code')
    const raw = await code.textContent()
    expect(raw).toContain('@import "@xunserver/xui/theme/trading-dark.css";')
    expect(raw).toContain('@import "@xunserver/xui/styles.css";')
    const copy = codeBlock.getByRole('button')
    await copy.click()
    await expect(copy).toHaveText('已复制')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(raw)
  })
})
