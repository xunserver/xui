import { expect, test } from '@playwright/test'

const xLayers = '@layer theme, base, x.tokens, x.base, x.docs, x.components;'
const tailwindLayers = '@layer theme, base, components, utilities;'

test.describe('CSS layer import order', () => {
  test('XUI imported first keeps Tailwind utilities above XUI components', async ({ page }) => {
    await page.setContent(`
      <style>${xLayers}</style>
      <style>${tailwindLayers}</style>
      <style>@layer x.components { .layer-probe { color: rgb(255, 0, 0); } }</style>
      <style>@layer utilities { .layer-probe { color: rgb(0, 128, 0); } }</style>
      <div class="layer-probe" data-testid="layer-probe">probe</div>
    `)
    await expect(page.getByTestId('layer-probe')).toHaveCSS('color', 'rgb(0, 128, 0)')
  })

  test('Tailwind imported first makes XUI components win over utilities', async ({ page }) => {
    await page.setContent(`
      <style>${tailwindLayers}</style>
      <style>${xLayers}</style>
      <style>@layer x.components { .layer-probe { color: rgb(255, 0, 0); } }</style>
      <style>@layer utilities { .layer-probe { color: rgb(0, 128, 0); } }</style>
      <div class="layer-probe" data-testid="layer-probe">probe</div>
    `)
    await expect(page.getByTestId('layer-probe')).toHaveCSS('color', 'rgb(255, 0, 0)')
  })
})
