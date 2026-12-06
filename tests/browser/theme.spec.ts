import { expect, test } from '@playwright/test'

const expected = {
  'vite-react': {
    background: '#0b0f14',
    foreground: '#eef2f6',
    controlHeightMd: '1.75rem',
    colorScheme: 'dark',
  },
  'no-tailwind': {
    background: '#0b0f14',
    foreground: '#eef2f6',
    controlHeightMd: '1.75rem',
    colorScheme: 'dark',
  },
  'company-theme': {
    background: '#f0fdfa',
    foreground: '#042f2e',
    controlHeightMd: '1.75rem',
    colorScheme: 'light',
  },
  'next-rsc': {
    background: '#0b0f14',
    foreground: '#eef2f6',
    controlHeightMd: '1.75rem',
    colorScheme: 'dark',
  },
} as const

test('theme scope exposes the semantic token contract', async ({ page }, testInfo) => {
  await page.goto('/')
  const values = await page.getByTestId('theme-scope').evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      background: style.getPropertyValue('--xui-background').trim(),
      foreground: style.getPropertyValue('--xui-foreground').trim(),
      controlHeightMd: style.getPropertyValue('--xui-control-height-md').trim(),
      colorScheme: style.colorScheme,
    }
  })
  expect(values).toEqual(expected[testInfo.project.name as keyof typeof expected])
})

test('nested theme and density scopes change computed variables', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'nested scopes are exercised by vite-react')
  await page.goto('/')

  const outer = await page.getByTestId('theme-scope').evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      background: style.getPropertyValue('--xui-background').trim(),
      controlHeightMd: style.getPropertyValue('--xui-control-height-md').trim(),
    }
  })
  const inner = await page.getByTestId('nested-scope').evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      background: style.getPropertyValue('--xui-background').trim(),
      controlHeightMd: style.getPropertyValue('--xui-control-height-md').trim(),
    }
  })

  expect(outer).toEqual({ background: '#0b0f14', controlHeightMd: '1.75rem' })
  expect(inner).toEqual({ background: '#f7f9fb', controlHeightMd: '2.25rem' })
})

test('no-attribute pages fall back to trading-dark and compact', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'default fallback is exercised by vite-react')
  await page.goto('/')
  await page.evaluate(() => {
    const scope = document.querySelector('[data-testid="theme-scope"]')
    if (!scope) throw new Error('theme scope missing')
    scope.removeAttribute('data-xui-theme')
    scope.removeAttribute('data-xui-density')
    document.documentElement.removeAttribute('data-xui-theme')
    document.documentElement.removeAttribute('data-xui-density')
  })
  const values = await page.getByTestId('theme-scope').evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      background: style.getPropertyValue('--xui-background').trim(),
      controlHeightMd: style.getPropertyValue('--xui-control-height-md').trim(),
    }
  })
  expect(values).toEqual({ background: '#0b0f14', controlHeightMd: '1.75rem' })
})

test('Tailwind bridge utilities override the XUI component layer', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'vite-react', 'the Tailwind bridge is exercised by vite-react')
  await page.goto('/')

  const probe = await page.getByTestId('tailwind-probe').evaluate((element) => {
    const style = getComputedStyle(element)
    return { color: style.color, backgroundColor: style.backgroundColor, padding: style.padding }
  })

  // `.xui-layer-probe` sets red and 13px padding in @layer xui.components.
  // Tailwind preflight lives in `base`, which now sorts before the XUI
  // layers, so its `padding: 0` reset must lose. The utilities layer must
  // still win with the semantic color and surface.
  expect(probe.color).toBe('rgb(238, 242, 246)')
  expect(probe.backgroundColor).toBe('rgb(17, 24, 32)')
  expect(probe.padding).toBe('13px')
})

test('company theme replaces official trading values', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'company-theme', 'company theme is exercised by company-theme')
  await page.goto('/')

  const background = await page
    .getByTestId('theme-scope')
    .evaluate((element) => getComputedStyle(element).getPropertyValue('--xui-background').trim())

  expect(background).toBe('#f0fdfa')
  expect(background).not.toBe('#0b0f14')
  expect(background).not.toBe('#f7f9fb')
})

test('no-tailwind fixture has no Tailwind utility CSS', async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== 'no-tailwind',
    'the absent Tailwind utilities are exercised by no-tailwind',
  )
  await page.goto('/')

  const background = await page
    .getByTestId('no-tailwind-probe')
    .evaluate((element) => getComputedStyle(element).backgroundColor)

  expect(background).toBe('rgba(0, 0, 0, 0)')
})
