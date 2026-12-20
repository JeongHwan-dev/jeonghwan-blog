import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  forbidOnly: isCI,
  fullyParallel: true,
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
    {
      name: 'mobile',
      use: {
        ...devices['Pixel 7'],
      },
    },
  ],
  reporter: isCI
    ? [
        ['github'],
        [
          'html',
          {
            open: 'never',
          },
        ],
      ]
    : 'list',
  retries: isCI ? 2 : 0,
  testDir: 'e2e',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
  },
  webServer: {
    command: isCI
      ? `pnpm exec next start -p ${PORT}`
      : `pnpm build && pnpm exec next start -p ${PORT}`,
    reuseExistingServer: !isCI,
    timeout: 180_000,
    url: BASE_URL,
  },
});
