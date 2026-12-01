import { defineConfig } from '@playwright/test'

const fromDisk = process.env.ESCAPE_TEST_STATIC === '1'
const baseURL = fromDisk ? 'https://escape.test' : (process.env.ESCAPE_TEST_URL ?? 'http://127.0.0.1:4178')
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 2,
  retries: 0,
  timeout: 90000,
  reporter: 'list',
  use: {
    baseURL,
    browserName: 'chromium',
    viewport: { width: 1440, height: 940 },
    reducedMotion: 'reduce',
    actionTimeout: 6500,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    serviceWorkers: fromDisk ? 'block' : 'allow',
    launchOptions: {
      ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
        ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
        : {}),
    },
  },
  webServer: fromDisk
    ? undefined
    : { command: 'node scripts/serve.mjs 4178', url: baseURL, reuseExistingServer: true, timeout: 30000 },
})
