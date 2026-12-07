import { expect, test } from '@playwright/test'

test.describe('Phase 7 supporting components', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'vite-react', 'Phase 7 behavior runs on vite-react')
    await page.goto('/')
  })

  test('renders the gallery with every component', async ({ page }) => {
    await page.goto('/?probe=1')
    for (const id of [
      'p7-alert',
      'p7-progress',
      'p7-spinner',
      'p7-skeleton',
      'p7-empty-state',
      'p7-badge',
      'p7-avatar',
      'p7-card',
      'p7-kbd',
      'p7-separator',
      'p7-description-list',
      'p7-breadcrumb',
      'p7-pagination',
    ]) {
      await expect(page.getByTestId(id)).toBeVisible()
    }
  })

  test('Toast uses a live region, keeps focus, and dismisses', async ({ page }) => {
    await page.goto('/?component=toast&state=open')
    const viewport = page.getByTestId('toast-viewport')
    await expect(viewport).toBeVisible()
    await expect(viewport).toHaveAttribute('role', 'region')
    await expect(viewport).not.toHaveAttribute('aria-live', /.*/)
    const toast = page.locator('.xui-toast')
    await expect(toast).toBeVisible()
    await expect(toast).toHaveAttribute('role', 'status')
    await expect(toast).toHaveAttribute('data-state', 'open')
    await expect(toast.locator('.xui-toast-title')).toHaveText('Order filled')

    const focusInside = await page.evaluate(() => {
      const viewportElement = document.querySelector('[data-testid="toast-viewport"]')
      return viewportElement?.contains(document.activeElement) ?? false
    })
    expect(focusInside).toBe(false)

    await page.getByRole('button', { name: 'Dismiss notification' }).click()
    await expect(page.locator('.xui-toast')).toHaveCount(0)
  })

  test('Toast keeps focus on its trigger and uses alert for danger', async ({ page }) => {
    await page.goto('/?component=toast')
    const trigger = page.getByTestId('toast-trigger')
    await trigger.focus()
    await trigger.click()
    await expect(page.locator('.xui-toast')).toBeVisible()
    await expect(trigger).toBeFocused()

    await page.goto('/?component=toast&state=danger')
    await expect(page.locator('.xui-toast')).toHaveAttribute('role', 'alert')
  })

  test('Pagination shows ellipses and disables next at the last page', async ({ page }) => {
    await page.goto('/?component=pagination')
    const nav = page.locator('.xui-pagination')
    await expect(nav.locator('.xui-pagination-ellipsis')).toHaveCount(2)
    await page.goto('/?component=pagination&state=last')
    await expect(nav.locator('[aria-current="page"]')).toHaveText('10')
    await expect(nav.locator('.xui-pagination-ellipsis')).toHaveCount(1)
    await expect(nav.getByRole('button', { name: 'Next page' })).toBeDisabled()
  })

  test('Pagination changes pages by pointer and keyboard with ARIA', async ({ page }) => {
    await page.goto('/?component=pagination')
    const nav = page.locator('.xui-pagination')
    await expect(nav).toHaveAttribute('aria-label', 'Pagination')
    await expect(nav.locator('[aria-current="page"]')).toHaveText('5')

    await nav.getByRole('button', { name: '6', exact: true }).click()
    await expect(nav.locator('[aria-current="page"]')).toHaveText('6')
    await nav.getByRole('button', { name: 'Next page' }).click()
    await expect(nav.locator('[aria-current="page"]')).toHaveText('7')

    const pageEight = nav.getByRole('button', { name: '8', exact: true })
    await pageEight.focus()
    await page.keyboard.press('Enter')
    await expect(nav.locator('[aria-current="page"]')).toHaveText('8')
  })

  test('Pagination disables previous at the first page', async ({ page }) => {
    await page.goto('/?component=pagination&state=first')
    const nav = page.locator('.xui-pagination')
    await expect(nav.getByRole('button', { name: 'Previous page' })).toBeDisabled()
    await expect(nav.locator('[aria-current="page"]')).toHaveText('1')
  })

  test('Breadcrumb exposes the current page and links', async ({ page }) => {
    await page.goto('/?component=breadcrumb')
    const nav = page.getByRole('navigation', { name: 'Breadcrumb' })
    await expect(nav.locator('[aria-current="page"]')).toHaveText('Details')
    await expect(nav.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '#home')
    await expect(nav.locator('.xui-breadcrumb-separator')).toHaveCount(2)
  })

  test('Separator renders native horizontal and ARIA vertical orientations', async ({ page }) => {
    await page.goto('/?component=separator')
    const section = page.getByTestId('p7-separator')
    const horizontal = section.locator('hr.xui-separator')
    await expect(horizontal).toHaveAttribute('data-orientation', 'horizontal')
    const vertical = section.locator('[role="separator"]')
    await expect(vertical).toHaveAttribute('aria-orientation', 'vertical')
    await expect(vertical).toHaveAttribute('data-orientation', 'vertical')
  })

  test('Progress reflects determinate and indeterminate states', async ({ page }) => {
    await page.goto('/?component=progress')
    await expect(page.locator('progress.xui-progress')).toHaveAttribute('data-state', 'determinate')
    await page.goto('/?component=progress&state=indeterminate')
    await expect(page.locator('progress.xui-progress')).toHaveAttribute(
      'data-state',
      'indeterminate',
    )
  })

  test('Alert, Badge, Avatar, Spinner, Skeleton, EmptyState, Card, Kbd, and DescriptionList render', async ({
    page,
  }) => {
    await page.goto('/?component=alert')
    await expect(page.getByRole('alert')).toHaveAttribute('data-tone', 'danger')
    await page.goto('/?component=alert&state=info')
    await expect(page.getByTestId('p7-alert').getByRole('status')).toHaveAttribute(
      'data-tone',
      'info',
    )

    await page.goto('/?component=badge')
    await expect(page.getByTestId('p7-badge').locator('.xui-badge')).toHaveCount(5)

    await page.goto('/?component=avatar')
    await expect(page.getByTestId('p7-avatar').locator('.xui-avatar-fallback').first()).toHaveText(
      'AL',
    )

    await page.goto('/?component=spinner')
    await expect(page.locator('.xui-spinner')).toHaveAttribute('role', 'status')

    await page.goto('/?component=skeleton')
    await expect(page.getByTestId('p7-skeleton').locator('.xui-skeleton')).toHaveCount(3)

    await page.goto('/?component=empty-state')
    await expect(page.locator('.xui-empty-state-title')).toHaveText('No positions')

    await page.goto('/?component=card')
    await expect(page.locator('.xui-card-title')).toHaveText('Account summary')

    await page.goto('/?component=kbd')
    await expect(page.getByTestId('p7-kbd').locator('kbd.xui-kbd')).toHaveCount(2)

    await page.goto('/?component=description-list')
    await expect(page.getByTestId('p7-description-list').locator('dl.xui-description-list')).toBeVisible()
  })
})
