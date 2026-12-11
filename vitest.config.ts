import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  esbuild: {
    jsx: 'automatic',
  },
  resolve: {
    alias: {
      '@xunserver/xui-docs-examples': fileURLToPath(new URL('./docs/components/examples', import.meta.url)),
    },
  },
  test: {
    include: [
      'packages/*/src/**/*.test.ts',
      'packages/*/src/**/*.test.tsx',
      'tests/**/*.test.ts',
      'tests/**/*.test.tsx',
    ],
    exclude: ['node_modules', 'dist', 'packages/*/dist', 'fixtures/**'],
    environment: 'node',
    testTimeout: 120_000,
  },
})
