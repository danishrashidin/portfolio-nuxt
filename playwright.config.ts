import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  use: {
    baseURL: process.env.PORTFOLIO_TEST_ORIGIN || 'http://127.0.0.1:8787',
    browserName: 'chromium',
    trace: 'retain-on-failure',
  },
})
