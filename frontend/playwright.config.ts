import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: process.env['PLAYWRIGHT_BASE_URL'] ?? 'http://127.0.0.1:4200',
    ...devices['Desktop Chrome'],
  },
  webServer:
    process.platform === 'win32'
      ? undefined
      : {
          command: 'node node_modules/@angular/cli/bin/ng.js serve --host 127.0.0.1',
          url: 'http://127.0.0.1:4200',
          reuseExistingServer: !process.env['CI'],
          timeout: 120_000,
        },
});
