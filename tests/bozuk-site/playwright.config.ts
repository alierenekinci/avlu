import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: '.',
  outputDir: '../../test-results/bozuk-site',
  fullyParallel: true,
  workers: 2,
  use: { baseURL: 'http://127.0.0.1:4331', launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined } },
  webServer: { command: 'node sunucu.mjs', url: 'http://127.0.0.1:4331', reuseExistingServer: false },
})
