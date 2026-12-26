import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const local = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  root: 'playground',
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: { alias: [{ find: /^avlu-kit$/, replacement: local('./src/index.ts') }] },
  build: { outDir: local('./dist-site'), emptyOutDir: true },
})
