import fs from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.BASE_URL || 'http://127.0.0.1:4177';
const useSystemChrome = !process.env.CI && fs.existsSync('/usr/bin/google-chrome');

export default defineConfig({
  testDir: './tests/e2e',
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 30_000,
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        ...(useSystemChrome ? { channel: 'chrome' } : {}),
      },
    },
  ],
  ...(process.env.BASE_URL
    ? {}
    : {
        webServer: {
          command: 'npx vite preview --host 127.0.0.1 --port 4177 --strictPort',
          url: 'http://127.0.0.1:4177',
          reuseExistingServer: false,
          timeout: 30_000,
        },
      }),
});
