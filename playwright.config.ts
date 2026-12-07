import { defineConfig, devices } from '@playwright/test'

const webServer = [
  {
    command: 'pnpm --filter @xui/fixture-vite-react preview',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
  },
  {
    command: 'pnpm --filter @xui/fixture-no-tailwind preview',
    url: 'http://127.0.0.1:4174',
    reuseExistingServer: !process.env.CI,
  },
  {
    command: 'pnpm --filter @xui/fixture-company-theme preview',
    url: 'http://127.0.0.1:4175',
    reuseExistingServer: !process.env.CI,
  },
  {
    command: 'pnpm --filter @xui/fixture-visual-theme preview',
    url: 'http://127.0.0.1:4176',
    reuseExistingServer: !process.env.CI,
  },
  {
    command: 'pnpm --filter @xui/fixture-visual-theme dev',
    url: 'http://127.0.0.1:5176',
    reuseExistingServer: !process.env.CI,
  },
  {
    command: 'pnpm --filter @xui/fixture-next-rsc start',
    url: 'http://127.0.0.1:3000',
    reuseExistingServer: !process.env.CI,
  },
]

export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  snapshotPathTemplate: 'tests/visual/__screenshots__/{projectName}/{arg}{ext}',
  expect: {
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      // Host font rasterization can differ by a few tenths of a percent;
      // committed state changes are far larger than this.
      maxDiffPixelRatio: 0.005,
    },
  },
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    ...devices['Desktop Chrome'],
  },
  webServer,
  projects: [
    { name: 'vite-react', use: { baseURL: 'http://127.0.0.1:4173' } },
    { name: 'no-tailwind', use: { baseURL: 'http://127.0.0.1:4174' } },
    { name: 'company-theme', use: { baseURL: 'http://127.0.0.1:4175' } },
    { name: 'visual-theme', use: { baseURL: 'http://127.0.0.1:4176' }, testMatch: /(visual|phase-5-warnings|phase-6-theme|phase-7-theme|axe)\.spec\.ts/ },
    {
      name: 'visual-theme-dev',
      use: { baseURL: 'http://127.0.0.1:5176' },
      testMatch: /phase-5-warnings\.spec\.ts/,
    },
    { name: 'next-rsc', use: { baseURL: 'http://127.0.0.1:3000' } },
  ],
})
