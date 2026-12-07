import { expect, test } from '@playwright/test'

async function readBackground(locator: import('@playwright/test').Locator, token: string) {
  return locator.evaluate((element, variable) => {
    const probe = document.createElement('div')
    probe.style.position = 'absolute'
    probe.style.visibility = 'hidden'
    ;(element.parentElement ?? element).appendChild(probe)
    probe.style.backgroundColor = `var(${variable})`
    const expected = getComputedStyle(probe).backgroundColor
    const actual = getComputedStyle(element).backgroundColor
    probe.remove()
    return { actual, expected }
  }, token)
}

test('Tailwind utilities override XUI defaults', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'Tailwind fixture')
  await page.goto('/')
  const override = await readBackground(page.getByTestId('button-tailwind'), '--xui-surface')
  expect(override.actual).toBe(override.expected)
  const fallback = await readBackground(page.getByTestId('button-default'), '--xui-surface-raised')
  expect(fallback.actual).toBe(fallback.expected)
  expect(override.actual).not.toBe(fallback.actual)
})

test('no-tailwind computes XUI defaults from tokens', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'no-tailwind', 'no-tailwind fixture')
  await page.goto('/')
  const button = await readBackground(page.getByTestId('button-default'), '--xui-surface-raised')
  expect(button.actual).toBe(button.expected)
  const scope = await readBackground(page.getByTestId('theme-scope'), '--xui-background')
  expect(scope.actual).toBe(scope.expected)
})
