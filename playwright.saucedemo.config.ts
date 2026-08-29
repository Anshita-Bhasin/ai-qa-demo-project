import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './playwright/saucedemo/tests',
  timeout: 30_000,
  reporter: [['html', { outputFolder: 'playwright-report-saucedemo', open: 'never' }]],
  use: {
    baseURL: 'https://www.saucedemo.com',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'desktop-chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
