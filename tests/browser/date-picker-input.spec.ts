import { expect, test, type Page } from '@playwright/test'

// Real-keyboard matrix for the native segmented DatePicker. Typing never
// commits: Enter, blur, segment-step keys, paste, and calendar selection do.

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'vite-react fixture only')
})

type Locale = 'en-US' | 'ja-JP' | 'de-DE'
type SegmentType = 'month' | 'day' | 'year'

function picker(page: Page, locale: Locale) {
  const root = page.getByTestId(`dp-${locale}`)
  return {
    root,
    value: page.getByTestId(`dp-${locale}-value`),
    emitted: page.getByTestId(`dp-${locale}-emitted`),
    segments: root.locator('[role="spinbutton"]'),
  }
}

async function typeFrom(
  page: Page,
  locale: Locale,
  start: SegmentType,
  text: string,
  delay: number,
): Promise<void> {
  const { root } = picker(page, locale)
  await root.locator(`[data-segment-type="${start}"]`).click()
  await page.keyboard.type(text, { delay })
}

for (const delay of [0, 40, 250, 500]) {
  const speed = delay === 0 ? 'continuous' : `${delay}ms per key`

  test(`${speed}: en-US month-order 03212026 commits 2026-03-21 only on Enter`, async ({ page }) => {
    await page.goto('/')
    const { value, emitted, segments } = picker(page, 'en-US')
    await typeFrom(page, 'en-US', 'month', '03212026', delay)
    await expect(segments).toHaveText(['3', '21', '2026'])
    await expect(value).toHaveText('')
    await expect(emitted).toHaveText('')
    await page.keyboard.press('Enter')
    await expect(value).toHaveText('2026-03-21')
    await expect(emitted).toHaveText('2026-03-21')
  })

  test(`${speed}: ja-JP year-order 20260321 commits 2026-03-21 only on Enter`, async ({ page }) => {
    await page.goto('/')
    const { value, emitted } = picker(page, 'ja-JP')
    await typeFrom(page, 'ja-JP', 'year', '20260321', delay)
    await expect(value).toHaveText('')
    await page.keyboard.press('Enter')
    await expect(value).toHaveText('2026-03-21')
    await expect(emitted).toHaveText('2026-03-21')
  })

  test(`${speed}: de-DE day-order 21032026 commits 2026-03-21 only on Enter`, async ({ page }) => {
    await page.goto('/')
    const { value, emitted } = picker(page, 'de-DE')
    await typeFrom(page, 'de-DE', 'day', '21032026', delay)
    await expect(value).toHaveText('')
    await page.keyboard.press('Enter')
    await expect(value).toHaveText('2026-03-21')
    await expect(emitted).toHaveText('2026-03-21')
  })

  test(`${speed}: en-US month-order 20260321 never commits 6032-02-02`, async ({ page }) => {
    await page.goto('/')
    const { value, emitted } = picker(page, 'en-US')
    await typeFrom(page, 'en-US', 'month', '20260321', delay)
    await page.waitForTimeout(600)
    await expect(value).toHaveText('')
    await expect(emitted).toHaveText('')
    await page.keyboard.press('Enter')
    await page.waitForTimeout(200)
    await expect(value).toHaveText('')
    await expect(emitted).toHaveText('')
  })

  test(`${speed}: en-US day-order 21032026 does not commit a wrong date`, async ({ page }) => {
    await page.goto('/')
    const { value, emitted } = picker(page, 'en-US')
    await typeFrom(page, 'en-US', 'day', '21032026', delay)
    await page.waitForTimeout(600)
    await expect(value).toHaveText('')
    await expect(emitted).toHaveText('')
  })

  test(`${speed}: en-US year-order 20260321 is unsupported and does not commit`, async ({
    page,
  }) => {
    await page.goto('/')
    const { value, emitted } = picker(page, 'en-US')
    await typeFrom(page, 'en-US', 'year', '20260321', delay)
    await page.waitForTimeout(600)
    await expect(value).toHaveText('')
    await expect(emitted).toHaveText('')
  })
}

test('Enter commits a complete valid display', async ({ page }) => {
  await page.goto('/')
  const { value, emitted } = picker(page, 'en-US')
  await typeFrom(page, 'en-US', 'month', '03212026', 0)
  await page.keyboard.press('Enter')
  await expect(value).toHaveText('2026-03-21')
  await expect(emitted).toHaveText('2026-03-21')
})

test('blur commits a complete valid display', async ({ page }) => {
  await page.goto('/')
  const { value, emitted } = picker(page, 'en-US')
  await typeFrom(page, 'en-US', 'month', '03212026', 0)
  await page.getByRole('heading', { name: 'XUI vite-react fixture' }).click()
  await expect(value).toHaveText('2026-03-21')
  await expect(emitted).toHaveText('2026-03-21')
})

test('ArrowUp changes the display without committing it', async ({ page }) => {
  await page.goto('/')
  const { root, value, emitted } = picker(page, 'en-US')
  await typeFrom(page, 'en-US', 'month', '03212026', 0)
  await page.keyboard.press('Enter')
  await root.locator('[data-segment-type="day"]').click()
  await page.keyboard.press('ArrowUp')
  await page.waitForTimeout(300)
  await expect(root.locator('[data-segment-type="day"]')).toHaveText('22')
  await expect(value).toHaveText('2026-03-21')
  await expect(emitted).toHaveText('2026-03-21')
  await expect(root.locator('input[type="hidden"]')).toHaveValue('2026-03-21')
  await expect(root.locator('.xui-date-picker')).toHaveAttribute('data-invalid', '')

  await page.keyboard.press('Enter')
  await expect(value).toHaveText('2026-03-22')
  await expect(emitted).toHaveText('2026-03-21,2026-03-22')
})

test('Backspace after a commit keeps the value and marks the field invalid', async ({ page }) => {
  await page.goto('/')
  const { root, value, emitted } = picker(page, 'en-US')
  await typeFrom(page, 'en-US', 'month', '03212026', 0)
  await page.keyboard.press('Enter')
  await root.locator('[data-segment-type="day"]').click()
  await page.keyboard.press('Backspace')
  await page.waitForTimeout(400)

  await expect(root.locator('[data-segment-type="day"]')).toHaveText('2')
  await expect(value).toHaveText('2026-03-21')
  await expect(emitted).toHaveText('2026-03-21')
  await expect(root.locator('input[type="hidden"]')).toHaveValue('2026-03-21')
  await expect(root.locator('.xui-date-picker')).toHaveAttribute('data-invalid', '')

  await page.keyboard.press('Enter')
  await expect(value).toHaveText('2026-03-02')
  await expect(emitted).toHaveText('2026-03-21,2026-03-02')
})

test('paste of a complete ISO date commits and invalid paste does not', async ({ page }) => {
  await page.goto('/')
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  const { root, value, emitted } = picker(page, 'en-US')

  await root.locator('[data-segment-type="month"]').click()
  await page.evaluate(() => navigator.clipboard.writeText('2026-02-30'))
  await page.keyboard.press('Control+V')
  await page.waitForTimeout(300)
  await expect(value).toHaveText('')
  await expect(emitted).toHaveText('')

  await page.evaluate(() => navigator.clipboard.writeText('2026-04-02'))
  await page.keyboard.press('Control+V')
  await expect(value).toHaveText('2026-04-02')
  await expect(emitted).toHaveText('2026-04-02')
})
