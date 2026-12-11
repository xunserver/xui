import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const repoRoot = fileURLToPath(new URL('../..', import.meta.url))
const examplesRoot = fileURLToPath(new URL('../../docs/components/examples', import.meta.url))

const version = JSON.parse(readFileSync(new URL('../../packages/xui/package.json', import.meta.url), 'utf8')).version
const siteBase = process.env.XUI_SITE_BASE ?? '/'

export default defineConfig({
  base: siteBase.endsWith('/') ? siteBase : `${siteBase}/`,
  plugins: [react()],
  define: {
    __SITE_VERSION__: JSON.stringify(version),
    __SITE_BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  resolve: {
    alias: {
      '@xunserver/xui-docs-examples': examplesRoot,
    },
  },
  server: {
    fs: {
      allow: [repoRoot],
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  ssr: {
    noExternal: ['@xunserver/xui', '@xunserver/xui/data-grid', '@xunserver/xui/theme.css', '@xunserver/xui/tailwind'],
  },
})
