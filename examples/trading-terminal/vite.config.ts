import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const demoBase = process.env.XUI_DEMO_BASE ?? '/'

export default defineConfig({
  base: demoBase.endsWith('/') ? demoBase : `${demoBase}/`,
  plugins: [react(), tailwindcss()],
})
