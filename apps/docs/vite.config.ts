import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const repoRoot = fileURLToPath(new URL('../..', import.meta.url))
const examplesRoot = fileURLToPath(new URL('../../docs/components/examples', import.meta.url))

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      '@xui/docs-examples': examplesRoot,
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
    noExternal: ['@xui/react', '@xui/data-grid', '@xui/theme', '@xui/tailwind'],
  },
})
