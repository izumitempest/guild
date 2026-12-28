import { defineConfig, devices } from '@playwright/test';

/* Browser tests for the restarted Phase 0 site. Run with:
     npm run build:p0 && npx playwright test --config phase0/playwright.config.mjs
   The web servers run from this config file's directory, serve dist/ and the
   real subscription endpoint, and stand in for Buttondown's API. */
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4174',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // One server runs the subscription endpoint with a Buttondown stand-in
  // configured; the other runs it with no API key, to test the "not connected"
  // state. No real email can be sent from the tests.
  webServer: [
    {
      command: 'node tests/support/server.mjs',
      url: 'http://127.0.0.1:4174',
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
    {
      command: 'node tests/support/server.mjs --no-key',
      url: 'http://127.0.0.1:4175',
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
  ],
});
