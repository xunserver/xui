import { defineConfig, devices } from '@playwright/test'
import { parsePortOffset, portsForOffset } from './playwright.ports.js'

const offset = parsePortOffset(process.env.XUI_PW_PORT_OFFSET)
const ports = portsForOffset(offset)
const reuseExistingServer = process.env.XUI_REUSE_SERVERS === '1'

function server(name: string, command: string, url: string) {
  return {
    command: `sh -c 'echo "[playwright] ${name} pid=$$ ${url}" >&2; exec ${command}'`,
    url,
    reuseExistingServer,
    timeout: 120_000,
    stdout: 'pipe' as const,
    stderr: 'pipe' as const,
  }
}

const webServer = [
  server(
    'vite-react',
    `pnpm --filter @xui/fixture-vite-react exec vite preview --host 127.0.0.1 --port ${ports.vite} --strictPort`,
    `http://127.0.0.1:${ports.vite}`,
  ),
  server(
    'no-tailwind',
    `pnpm --filter @xui/fixture-no-tailwind exec vite preview --host 127.0.0.1 --port ${ports.noTailwind} --strictPort`,
    `http://127.0.0.1:${ports.noTailwind}`,
  ),
  server(
    'company-theme',
    `pnpm --filter @xui/fixture-company-theme exec vite preview --host 127.0.0.1 --port ${ports.company} --strictPort`,
    `http://127.0.0.1:${ports.company}`,
  ),
  server(
    'visual-theme',
    `pnpm --filter @xui/fixture-visual-theme exec vite preview --host 127.0.0.1 --port ${ports.visual} --strictPort`,
    `http://127.0.0.1:${ports.visual}`,
  ),
  server(
    'visual-theme-dev',
    `pnpm --filter @xui/fixture-visual-theme exec vite --host 127.0.0.1 --port ${ports.visualDev} --strictPort`,
    `http://127.0.0.1:${ports.visualDev}`,
  ),
  server(
    'next-rsc',
    `pnpm --filter @xui/fixture-next-rsc exec next start --hostname 127.0.0.1 --port ${ports.next}`,
    `http://127.0.0.1:${ports.next}`,
  ),
]

export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  workers: 4,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  snapshotPathTemplate: 'tests/visual/__screenshots__/{projectName}/{arg}{ext}',
  expect: {
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      maxDiffPixelRatio: 0.001,
      threshold: 0.05,
    },
  },
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    ...devices['Desktop Chrome'],
  },
  webServer,
  projects: [
    { name: 'vite-react', use: { baseURL: `http://127.0.0.1:${ports.vite}` } },
    { name: 'no-tailwind', use: { baseURL: `http://127.0.0.1:${ports.noTailwind}` } },
    { name: 'company-theme', use: { baseURL: `http://127.0.0.1:${ports.company}` } },
    {
      name: 'visual-theme',
      use: { baseURL: `http://127.0.0.1:${ports.visual}` },
      testMatch: /(visual|overlay-theme|phase-5-warnings|phase-6-theme|phase-7-theme|axe|phase-8-contrast)\.spec\.ts/,
    },
    {
      name: 'visual-theme-dev',
      use: { baseURL: `http://127.0.0.1:${ports.visualDev}` },
      testMatch: /phase-5-warnings\.spec\.ts/,
    },
    { name: 'next-rsc', use: { baseURL: `http://127.0.0.1:${ports.next}` } },
  ],
})
