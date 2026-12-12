import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'tests/release',
  testMatch: /release\.spec\.ts/,
  workers: 1,
  use: { ...devices['Desktop Chrome'], baseURL: 'http://127.0.0.1:4191' },
  webServer: {
    command: 'pnpm --dir artifacts/release/consumer exec vite preview --host 127.0.0.1 --port 4191 --strictPort',
    url: 'http://127.0.0.1:4191',
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
