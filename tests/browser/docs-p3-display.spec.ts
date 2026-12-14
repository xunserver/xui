import { expect, test, type Locator, type Page } from '@playwright/test'

type Rgb = [number, number, number]

async function setPreferences(page: Page, theme: string, density: string) {
  await page.addInitScript(
    ({ theme, density }) => {
      window.localStorage.setItem('x-docs-theme', theme)
      window.localStorage.setItem('x-docs-density', density)
      window.localStorage.setItem('x-docs-lang', 'zh')
    },
    { theme, density },
  )
}

async function openDisplay(page: Page, theme = 'trading-dark', density = 'default') {
  await setPreferences(page, theme, density)
  await page.goto('/design-system/')
  await expect(page.getByTestId('p3-display-showcase')).toBeVisible()
}

async function styleOf(
  locator: Locator,
  keys: string[],
): Promise<Record<string, string>> {
  return locator.evaluate((element, names) => {
    const computed = getComputedStyle(element)
    return Object.fromEntries(
      names.map((name) => [name, computed.getPropertyValue(name)]),
    )
  }, keys)
}

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox()
  if (box === null) throw new Error('missing bounding box')
  return box
}

function parseColor(value: string): Rgb {
  const rgb = value.match(/rgba?\(([^)]+)\)/)
  if (rgb) {
    const [r, g, b] = rgb[1]!.split(',').map(Number)
    return [r!, g!, b!]
  }
  const srgb = value.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/)
  if (srgb) {
    return [Number(srgb[1]) * 255, Number(srgb[2]) * 255, Number(srgb[3]) * 255]
  }
  throw new Error(`unsupported color: ${value}`)
}

function relativeLuminance([r, g, b]: Rgb): number {
  const linear = (channel: number) => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

function contrastRatio(a: Rgb, b: Rgb): number {
  const first = relativeLuminance(a)
  const second = relativeLuminance(b)
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

async function backgroundPixel(page: Page, locator: Locator): Promise<Rgb> {
  const image = (await locator.screenshot({ animations: 'disabled' })).toString('base64')
  return page.evaluate(async ({ source }) => {
    const element = new Image()
    element.src = `data:image/png;base64,${source}`
    await element.decode()
    const canvas = document.createElement('canvas')
    canvas.width = element.naturalWidth
    canvas.height = element.naturalHeight
    const context = canvas.getContext('2d')
    if (context === null) throw new Error('2d context unavailable')
    context.drawImage(element, 0, 0)
    const pixel = context.getImageData(4, 10, 1, 1).data
    return [pixel[0] ?? 0, pixel[1] ?? 0, pixel[2] ?? 0]
  }, { source: image })
}

async function foregroundColor(page: Page, locator: Locator): Promise<Rgb> {
  const color = await locator.evaluate((element) => getComputedStyle(element).color)
  return parseColor(color)
}

test.describe('P3 display: Avatar', () => {
  test('AV-01 3 sizes × 2 shapes render images, fallbacks, and errors', async ({ page }) => {
    await openDisplay(page)
    const matrix = page.getByTestId('p3-avatar-matrix')
    for (const size of ['sm', 'md', 'lg']) {
      for (const shape of ['circle', 'square']) {
        const cell = page.getByTestId(`p3-avatar-${size}-${shape}`)
        await expect(cell).toBeVisible()
        const avatars = cell.locator('.x-avatar')
        await expect(avatars).toHaveCount(3)
        const expected = size === 'sm' ? 20 : size === 'md' ? 28 : 36
        for (let index = 0; index < 3; index += 1) {
          const box = await boxOf(avatars.nth(index))
          expect(box.width).toBe(expected)
          expect(box.height).toBe(expected)
        }
        await expect(cell.locator('.x-avatar-sample').nth(2).locator('img')).toHaveCount(0)
        await expect(cell.locator('.x-avatar-fallback')).toHaveCount(2)
        const radius = await styleOf(avatars.first(), ['border-radius'])
        expect(radius['border-radius']).toBe(shape === 'circle' ? '999px' : '6px')
      }
    }
    await expect(matrix.locator('img')).toHaveCount(6)
    const firstCell = page.getByTestId('p3-avatar-sm-circle')
    const imageStyle = await styleOf(firstCell.locator('img').first(), ['object-fit'])
    expect(imageStyle['object-fit']).toBe('cover')
    const imageBox = await boxOf(firstCell.locator('img').first())
    const avatarBox = await boxOf(firstCell.locator('.x-avatar').first())
    expect(imageBox.width).toBe(avatarBox.width)
    expect(imageBox.height).toBe(avatarBox.height)
  })

  test('AV-02 fallback initials and neutral contrast are stable', async ({ page }) => {
    await openDisplay(page)
    const fallbacks = page.getByTestId('p3-avatar-fallbacks')
    const initials = fallbacks.locator('.x-avatar-fallback')
    await expect(initials.nth(0)).toHaveText('AC')
    await expect(initials.nth(1)).toHaveText('杨')
    await expect(initials.nth(2)).toHaveText('A')
    await expect(initials.nth(3)).toHaveText('')

    const avatar = fallbacks.locator('.x-avatar').first()
    const fg = await foregroundColor(page, avatar)
    const bg = await backgroundPixel(page, avatar)
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5)
    await expect(avatar).not.toHaveAttribute('tabindex')
  })

  test('AV-03 a failed source falls back once and keeps the box stable', async ({ page }) => {
    await openDisplay(page)
    const sample = page.getByTestId('p3-avatar-sm-circle').locator('.p3-avatar-sample').nth(2)
    await expect(sample.locator('img')).toHaveCount(0)
    const fallback = sample.locator('.x-avatar-fallback')
    await expect(fallback).toHaveText('AC')
    const firstBox = await boxOf(sample.locator('.x-avatar'))
    await page.waitForTimeout(150)
    await expect(sample.locator('img')).toHaveCount(0)
    const secondBox = await boxOf(sample.locator('.x-avatar'))
    expect(firstBox.width).toBe(secondBox.width)
    expect(firstBox.height).toBe(secondBox.height)

    const recovery = page.getByTestId('p3-avatar-recovery')
    const recoveryAvatar = recovery.locator('.x-avatar')
    await expect(recovery.getByTestId('p3-avatar-recovery-errors')).toHaveText(/onError.*1/)
    const recoveryBox = await boxOf(recoveryAvatar)
    await recovery.getByRole('button', { name: '更换图片源' }).click()
    await page.waitForTimeout(150)
    await expect(recoveryAvatar.locator('img')).toHaveCount(0)
    await expect(recoveryAvatar.locator('.x-avatar-fallback')).toHaveCount(1)
    await expect(recovery.getByTestId('p3-avatar-recovery-errors')).toHaveText(/onError.*1/)
    const recoveredBox = await boxOf(recoveryAvatar)
    expect(recoveredBox.width).toBe(recoveryBox.width)
    expect(recoveredBox.height).toBe(recoveryBox.height)
  })

  test('AV-04 avatars compose with table rows, detail lists, and static text', async ({ page }) => {
    await openDisplay(page)
    const tableAvatars = page.getByTestId('p3-data-showcase').locator('.x-table-body .x-avatar')
    await expect(tableAvatars).toHaveCount(10)
    for (let index = 0; index < (await tableAvatars.count()); index += 1) {
      const avatar = tableAvatars.nth(index)
      expect((await boxOf(avatar)).width).toBe(20)
      await expect(avatar).not.toHaveAttribute('tabindex')
      const style = await styleOf(avatar, ['cursor'])
      expect(style.cursor).toBe('auto')
    }
    await expect(page.getByTestId('p3-description-list').locator('.x-avatar')).toHaveCount(1)
  })

  test('AV-05 avatar size stays fixed across densities without jitter', async ({ page }) => {
    await openDisplay(page, 'trading-dark', 'compact')
    const tableAvatars = page.getByTestId('p3-data-showcase').locator('.x-table-body .x-avatar')
    await expect(tableAvatars.first()).toBeVisible()
    expect((await boxOf(tableAvatars.first())).width).toBe(20)

    await page.evaluate(() => {
      document.documentElement.dataset.xDensity = 'comfortable'
    })
    await expect
      .poll(async () => (await styleOf(tableAvatars.first(), ['width'])).width)
      .toBe('20px')
    expect((await boxOf(tableAvatars.first())).width).toBe(20)
    expect((await boxOf(tableAvatars.first())).height).toBe(20)
  })
})

test.describe('P3 display: Badge', () => {
  test('BD-01 five tones share one small, low-saturation size', async ({ page }) => {
    await openDisplay(page)
    const badges = page.getByTestId('p3-badges').locator('.x-badge')
    await expect(badges).toHaveCount(5)
    const tones = ['neutral', 'primary', 'success', 'warning', 'danger']
    for (let index = 0; index < (await badges.count()); index += 1) {
      const badge = badges.nth(index)
      expect(await badge.getAttribute('data-tone')).toBe(tones[index])
      const style = await styleOf(badge, [
        'height',
        'font-size',
        'border-radius',
        'padding-left',
        'padding-right',
        'line-height',
      ])
      expect(style.height).toBe('20px')
      expect(style['font-size']).toBe('11px')
      expect(style['border-radius']).toBe('4px')
      expect(style['padding-left']).toBe('6px')
      expect(style['padding-right']).toBe('6px')
      expect(style['line-height']).toBe('11px')
    }
    const primaryBackground = await styleOf(badges.nth(1), ['background-color'])
    expect(primaryBackground['background-color']).not.toBe('rgb(94, 106, 210)')
  })

  test('BD-02 counts and long copy keep the same height', async ({ page }) => {
    await openDisplay(page)
    const counts = page.getByTestId('p3-badge-counts').locator('.x-badge')
    await expect(counts).toHaveCount(4)
    for (let index = 0; index < (await counts.count()); index += 1) {
      expect((await boxOf(counts.nth(index))).height).toBe(20)
      await expect(counts.nth(index)).not.toHaveAttribute('aria-label')
    }
    const long = page.getByTestId('p3-badge-long').locator('.x-badge')
    await expect(long).toHaveCount(2)
    expect((await boxOf(long.first())).height).toBe(20)
    expect((await boxOf(long.nth(1))).height).toBe(20)
    await expect(long.first()).toContainText('等待交易所确认')
    await expect(long.nth(1)).toContainText('Awaiting exchange confirmation')
  })

  test('BD-03 badges compose across table, panel, list, and card without interaction', async ({
    page,
  }) => {
    await openDisplay(page)
    expect(
      await page.getByTestId('p3-data-showcase').locator('.x-table-body .x-badge').count(),
    ).toBe(10)
    expect(
      await page.getByTestId('p3-data-panel').locator('.x-panel-header .x-badge').count(),
    ).toBe(1)
    expect(
      await page.getByTestId('p3-description-list').locator('.x-badge').count(),
    ).toBe(1)
    expect(await page.getByTestId('p3-card-block').locator('.x-badge').count()).toBe(1)

    const badge = page.getByTestId('p3-badges').locator('.x-badge').first()
    await expect(badge).not.toHaveAttribute('tabindex')
    const style = await styleOf(badge, ['cursor'])
    expect(style.cursor).toBe('auto')
  })

  test('BD-04 every tone keeps text contrast in both themes', async ({ page }) => {
    await openDisplay(page)
    const badges = page.getByTestId('p3-badges').locator('.x-badge')
    const verify = async (theme: string) => {
      await page.evaluate((nextTheme) => {
        document.documentElement.dataset.xTheme = nextTheme
      }, theme)
      await page.waitForTimeout(50)
      for (let index = 0; index < (await badges.count()); index += 1) {
        const badge = badges.nth(index)
        const tone = await badge.getAttribute('data-tone')
        const fg = await foregroundColor(page, badge)
        const bg = await backgroundPixel(page, badge)
        expect(contrastRatio(fg, bg), `${theme} ${tone}`).toBeGreaterThanOrEqual(4.5)
      }
    }
    await verify('trading-dark')
    await verify('trading-light')
  })
})

test.describe('P3 display: Kbd', () => {
  test('KB-01 keys are static mono labels at a 20px height', async ({ page }) => {
    await openDisplay(page)
    const keys = page.getByTestId('p3-kbd').locator('.x-kbd')
    await expect(keys.first()).toBeVisible()
    const style = await styleOf(keys.first(), [
      'height',
      'font-size',
      'font-family',
      'border-top-width',
      'justify-content',
      'line-height',
    ])
    expect(style.height).toBe('20px')
    expect(style['font-size']).toBe('11px')
    expect(style['font-family']).toContain('monospace')
    expect(style['border-top-width']).toBe('1px')
    expect(style['justify-content']).toBe('center')
    expect(style['line-height']).toBe('11px')
    await expect(keys.first()).toHaveJSProperty('tagName', 'KBD')
    await expect(keys.first()).not.toHaveAttribute('role')
    await expect(keys.first()).not.toHaveAttribute('tabindex')
  })

  test('KB-02 platform labels and long key names keep one baseline', async ({ page }) => {
    await openDisplay(page)
    const block = page.getByTestId('p3-kbd')
    await expect(block).toContainText('macOS')
    await expect(block).toContainText('Windows / Linux')
    const keys = block.locator('.x-kbd')
    const single = keys.filter({ hasText: /^K$/ }).first()
    const long = keys.filter({ hasText: /^PageDown$/ }).first()
    const singleBox = await boxOf(single)
    const longBox = await boxOf(long)
    expect(singleBox.height).toBe(20)
    expect(longBox.height).toBe(20)
    expect(longBox.width).toBeGreaterThan(singleBox.width)
  })

  test('KB-03 Kbd stays consistent in details and display contexts', async ({ page }) => {
    await openDisplay(page)
    const displayKey = page.getByTestId('p3-kbd').locator('.x-kbd').first()
    const detailKeys = page.getByTestId('p3-description-list').locator('.x-kbd')
    await expect(detailKeys).toHaveCount(2)
    const firstStyle = await styleOf(displayKey, ['height', 'font-size'])
    const detailStyle = await styleOf(detailKeys.first(), ['height', 'font-size'])
    expect(detailStyle).toEqual(firstStyle)
  })

  test('KB-04 Kbd registers no focus or key behavior and survives dark/light and narrow', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 844 })
    await openDisplay(page, 'trading-light', 'default')
    const keys = page.getByTestId('p3-kbd').locator('.x-kbd')
    for (let index = 0; index < (await keys.count()); index += 1) {
      await expect(keys.nth(index)).not.toHaveAttribute('tabindex')
      const keydown = await keys
        .nth(index)
        .evaluate((element) => (element as HTMLElement).onkeydown)
      expect(keydown).toBeNull()
    }
    const fg = await foregroundColor(page, keys.first())
    const bg = await backgroundPixel(page, keys.first())
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true)
  })
})

test.describe('P3 display: Separator', () => {
  test('SE-01 horizontal and vertical rules are low-noise 1px lines', async ({ page }) => {
    await openDisplay(page)
    const horizontal = page.getByTestId('p3-separator-horizontal')
    const vertical = page.getByTestId('p3-separator-vertical')
    const horizontalStyle = await styleOf(horizontal, [
      'height',
      'border-top-width',
      'margin-top',
      'margin-bottom',
      'background-color',
    ])
    expect(horizontalStyle.height).toBe('1px')
    expect(horizontalStyle['border-top-width']).toBe('0px')
    expect(horizontalStyle['margin-top']).toBe('0px')
    expect(horizontalStyle['margin-bottom']).toBe('0px')
    expect(horizontalStyle['background-color']).toBe('rgb(41, 42, 46)')

    const verticalBox = await boxOf(vertical)
    expect(verticalBox.width).toBe(1)
    expect(verticalBox.height).toBe(18)
  })

  test('SE-02 a vertical rule centers inside the toolbar at every density', async ({ page }) => {
    for (const [density, height] of [
      ['compact', 36],
      ['default', 40],
      ['comfortable', 44],
    ] as const) {
      await openDisplay(page, 'trading-dark', density)
      const toolbar = page.getByTestId('p3-separator-toolbar')
      const vertical = page.getByTestId('p3-separator-vertical')
      const toolbarBox = await boxOf(toolbar)
      const verticalBox = await boxOf(vertical)
      expect(toolbarBox.height).toBe(height)
      expect(verticalBox.height).toBe(18)
      const topGap = verticalBox.y - toolbarBox.y
      const bottomGap = toolbarBox.y + toolbarBox.height - (verticalBox.y + verticalBox.height)
      expect(Math.abs(topGap - bottomGap)).toBeLessThanOrEqual(1)
      const items = toolbar.locator('.x-toolbar-item')
      for (let index = 0; index < (await items.count()); index += 1) {
        expect(await items.nth(index).getAttribute('data-size')).toBe('md')
      }
    }
  })

  test('SE-03 decorative and semantic rules share pixels but not semantics', async ({ page }) => {
    await openDisplay(page)
    const semantic = page.getByTestId('p3-separator-vertical')
    const decorative = page.getByTestId('p3-separator-vertical-decorative')
    await expect(semantic).toHaveAttribute('role', 'separator')
    await expect(semantic).toHaveAttribute('aria-orientation', 'vertical')
    await expect(decorative).toHaveAttribute('role', 'presentation')
    await expect(decorative).not.toHaveAttribute('aria-orientation')

    const semanticStyle = await styleOf(semantic, ['background-color', 'width', 'height'])
    const decorativeStyle = await styleOf(decorative, ['background-color', 'width', 'height'])
    expect(decorativeStyle).toEqual(semanticStyle)
    for (const separator of [semantic, decorative]) {
      await expect(separator).not.toHaveAttribute('tabindex')
    }
  })

  test('SE-04 rules follow the divider token across themes and densities', async ({ page }) => {
    await openDisplay(page)
    const horizontal = page.getByTestId('p3-separator-horizontal')
    const vertical = page.getByTestId('p3-separator-vertical')
    await page.evaluate(() => {
      document.documentElement.dataset.xTheme = 'trading-light'
      document.documentElement.dataset.xDensity = 'comfortable'
    })
    await expect
      .poll(async () => (await styleOf(horizontal, ['background-color']))['background-color'])
      .toBe('rgb(223, 225, 229)')
    expect((await styleOf(horizontal, ['height'])).height).toBe('1px')
    expect((await boxOf(vertical)).width).toBe(1)
    expect((await boxOf(vertical)).height).toBe(18)
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth + 1,
      ),
    ).toBe(true)
  })
})
