import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'tests/site',
  workers: 2,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://127.0.0.1:4192/xui/',
  },
  webServer: {
    command: 'node scripts/site/preview.mjs',
    url: 'http://127.0.0.1:4192/xui/',
    reuseExistingServer: false,
    timeout: 30_000,
  },
})
