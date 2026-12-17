import { defineConfig, devices } from '@playwright/test'
import { parsePortOffset, portsForOffset } from './playwright.ports.js'

const offset = parsePortOffset(process.env.X_PW_PORT_OFFSET)
const ports = portsForOffset(offset)
const reuseExistingServer = process.env.X_REUSE_SERVERS === '1'

const docsSpecPattern =
  /docs(?:-visual|-a11y|-forms|-p2-overlays|-p3-[a-z-]+|-p4-[a-z-]+|-p5-[a-z0-9-]+|-overlays|-showcase)?\.spec\.ts/

const docsOnly =
  process.argv.includes('--project=docs') ||
  process.argv.some((argument) => docsSpecPattern.test(argument))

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

const fixtureServers = [
  server(
    'vite-react',
    `pnpm --filter @xunserver/xui-fixture-vite-react exec vite preview --host 127.0.0.1 --port ${ports.vite} --strictPort`,
    `http://127.0.0.1:${ports.vite}`,
  ),
  server(
    'no-tailwind',
    `pnpm --filter @xunserver/xui-fixture-no-tailwind exec vite preview --host 127.0.0.1 --port ${ports.noTailwind} --strictPort`,
    `http://127.0.0.1:${ports.noTailwind}`,
  ),
  server(
    'company-theme',
    `pnpm --filter @xunserver/xui-fixture-company-theme exec vite preview --host 127.0.0.1 --port ${ports.company} --strictPort`,
    `http://127.0.0.1:${ports.company}`,
  ),
  server(
    'visual-theme',
    `pnpm --filter @xunserver/xui-fixture-visual-theme exec vite preview --host 127.0.0.1 --port ${ports.visual} --strictPort`,
    `http://127.0.0.1:${ports.visual}`,
  ),
  server(
    'visual-theme-dev',
    `pnpm --filter @xunserver/xui-fixture-visual-theme exec vite --host 127.0.0.1 --port ${ports.visualDev} --strictPort`,
    `http://127.0.0.1:${ports.visualDev}`,
  ),
  server(
    'trading-terminal',
    `pnpm --filter @xunserver/xui-example-trading-terminal exec vite preview --host 127.0.0.1 --port ${ports.terminal} --strictPort`,
    `http://127.0.0.1:${ports.terminal}`,
  ),
  server(
    'next-rsc',
    `pnpm --filter @xunserver/xui-fixture-next-rsc exec next start --hostname 127.0.0.1 --port ${ports.next}`,
    `http://127.0.0.1:${ports.next}`,
  ),
]

const docsServer = server(
  'docs',
  `pnpm --filter @xunserver/xui-docs exec vite preview --host 127.0.0.1 --port ${ports.docs} --strictPort`,
  `http://127.0.0.1:${ports.docs}`,
)

const webServer = docsOnly ? [docsServer] : [...fixtureServers, docsServer]
const docsTestIgnore = docsSpecPattern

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
    {
      name: 'vite-react',
      use: { baseURL: `http://127.0.0.1:${ports.vite}` },
      testIgnore: docsTestIgnore,
    },
    {
      name: 'no-tailwind',
      use: { baseURL: `http://127.0.0.1:${ports.noTailwind}` },
      testIgnore: docsTestIgnore,
    },
    {
      name: 'company-theme',
      use: { baseURL: `http://127.0.0.1:${ports.company}` },
      testIgnore: docsTestIgnore,
    },
    {
      name: 'visual-theme',
      use: { baseURL: `http://127.0.0.1:${ports.visual}` },
      testMatch:
        /(visual|overlay-theme|phase-5-warnings|phase-6-theme|phase-7-theme|axe|phase-8-contrast)\.spec\.ts/,
      testIgnore: docsTestIgnore,
    },
    {
      name: 'visual-theme-dev',
      use: { baseURL: `http://127.0.0.1:${ports.visualDev}` },
      testMatch: /phase-5-warnings\.spec\.ts/,
    },
    {
      name: 'next-rsc',
      use: { baseURL: `http://127.0.0.1:${ports.next}` },
      testIgnore: docsTestIgnore,
    },
    {
      name: 'trading-terminal',
      use: { baseURL: `http://127.0.0.1:${ports.terminal}` },
      testMatch: /trading-terminal(-visual|-axe|-p4)?\.spec\.ts/,
      testIgnore: docsTestIgnore,
    },
    {
      name: 'docs',
      use: { baseURL: `http://127.0.0.1:${ports.docs}` },
      testMatch: docsTestIgnore,
      timeout: 90_000,
    },
  ],
})
