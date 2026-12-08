import { defineConfig, devices } from '@playwright/test'

const sitePort = process.env.XUI_SITE_PORT ?? '4192'
const siteUrl = `http://127.0.0.1:${sitePort}/xui/`

export default defineConfig({
  testDir: 'tests/site',
  workers: 2,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: siteUrl,
  },
  webServer: {
    command: 'node scripts/site/preview.mjs',
    url: siteUrl,
    reuseExistingServer: false,
    timeout: 30_000,
  },
})
