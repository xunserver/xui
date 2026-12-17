import { expect, test, type Locator } from '@playwright/test'
import { parsePortOffset, portsForOffset } from '../../playwright.ports.js'

interface BoxStyle {
  rectW: number
  rectH: number
  color: string
  backgroundColor: string
  borderTopWidth: string
  borderTopColor: string
  borderRadius: string
  fontSize: string
  fontWeight: string
  lineHeight: string
  paddingTop: string
  paddingBottom: string
  paddingLeft: string
  height: string
  boxSizing: string
}

async function readBoxStyle(locator: Locator): Promise<BoxStyle> {
  return locator.evaluate((element) => {
    const style = getComputedStyle(element)
    const rect = element.getBoundingClientRect()
    return {
      rectW: Math.round(rect.width * 10) / 10,
      rectH: Math.round(rect.height * 10) / 10,
      color: style.color,
      backgroundColor: style.backgroundColor,
      borderTopWidth: style.borderTopWidth,
      borderTopColor: style.borderTopColor,
      borderRadius: style.borderRadius,
      fontSize: style.fontSize,
      fontWeight: style.fontWeight,
      lineHeight: style.lineHeight,
      paddingTop: style.paddingTop,
      paddingBottom: style.paddingBottom,
      paddingLeft: style.paddingLeft,
      height: style.height,
      boxSizing: style.boxSizing,
    }
  })
}

function appearance(style: BoxStyle) {
  return {
    color: style.color,
    backgroundColor: style.backgroundColor,
    borderTopWidth: style.borderTopWidth,
    borderTopColor: style.borderTopColor,
    borderRadius: style.borderRadius,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    paddingLeft: style.paddingLeft,
  }
}

test.describe('P5 consumer parity', () => {
  test('docs previews and the no-reset consumer differ only through reset-derived box sizing', async ({
    page,
    browser,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'no-tailwind', 'no-tailwind consumer comparison')
    test.setTimeout(120_000)
    const ports = portsForOffset(parsePortOffset(process.env.X_PW_PORT_OFFSET))
    const docsContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      locale: 'zh-CN',
    })
    await docsContext.addInitScript(() => {
      window.localStorage.setItem('x-docs-theme', 'trading-dark')
      window.localStorage.setItem('x-docs-density', 'compact')
      window.localStorage.setItem('x-docs-lang', 'zh')
    })
    const docs = await docsContext.newPage()
    try {
      await docs.goto(`http://127.0.0.1:${ports.docs}/components/field/`, {
        waitUntil: 'load',
      })
      const field = docs.getByTestId('example-field-validation')
      await field.locator('button[type="submit"]').click()
      await docs.waitForTimeout(150)
      const docsInput = await readBoxStyle(field.locator('input'))
      await page.goto('/')
      const consumerInput = await readBoxStyle(page.getByTestId('field-input'))
      expect(appearance(docsInput)).toEqual(appearance(consumerInput))
      expect(docsInput.height).toBe(consumerInput.height)
      expect(docsInput.boxSizing).toBe('border-box')
      if (consumerInput.boxSizing === 'content-box') {
        const chrome =
          Number.parseFloat(consumerInput.paddingTop) +
          Number.parseFloat(consumerInput.paddingBottom) +
          2 * Number.parseFloat(consumerInput.borderTopWidth)
        expect(consumerInput.rectH).toBeCloseTo(docsInput.rectH + chrome, 1)
      } else {
        expect(consumerInput.rectH).toBeCloseTo(docsInput.rectH, 1)
      }

      await docs.goto(`http://127.0.0.1:${ports.docs}/components/dialog/`, {
        waitUntil: 'load',
      })
      await docs.locator('[data-testid="example-dialog-basic"] button').first().click()
      const docsDialogLocator = docs.getByRole('dialog').first()
      await expect(docsDialogLocator).toBeVisible()
      await docs.waitForTimeout(200)
      const docsDialog = await readBoxStyle(docsDialogLocator)
      await page.goto('/')
      await page.getByTestId('dialog-trigger').click()
      const consumerDialogLocator = page.getByTestId('dialog-content')
      await expect(consumerDialogLocator).toBeVisible()
      await page.waitForTimeout(200)
      const consumerDialog = await readBoxStyle(consumerDialogLocator)
      expect(appearance(docsDialog)).toEqual(appearance(consumerDialog))
      expect(docsDialog.boxSizing).toBe('border-box')
      if (consumerDialog.lineHeight === docsDialog.lineHeight) {
        expect(consumerDialog.rectH).toBeCloseTo(docsDialog.rectH, 1)
      } else {
        expect(consumerDialog.lineHeight).toBe('normal')
        expect(docsDialog.lineHeight).not.toBe('normal')
        expect(docsDialog.height).not.toBe(consumerDialog.height)
      }
    } finally {
      await docsContext.close()
    }
  })
})
