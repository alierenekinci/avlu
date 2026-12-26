import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests/e2e',
  workers: 2,
  timeout: 60_000,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4319', locale: 'tr-TR', launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined } },
  webServer: { command: 'npx vite build && npx vite preview --port 4319 --strictPort', url: 'http://localhost:4319', reuseExistingServer: !process.env.CI },
})
