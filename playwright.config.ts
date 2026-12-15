import { defineConfig, devices } from '@playwright/test';

/** Dedicated, so a dev server of another project on this machine is never the one under test. */
const E2E_PORT = 4399;
const E2E_ORIGIN = `http://localhost:${E2E_PORT}`;
/** Apart from `dist/`, which the gate builds with the local `.env` and so may point at the real API. */
const E2E_BUILD_DIR = 'node_modules/.tmp/e2e-dist';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['html', { open: 'never' }]],
  use: {
    baseURL: E2E_ORIGIN,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    // A Chromium device: CI installs Chromium only, so an iPhone (WebKit) would not run there.
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `yarn vite build --outDir ${E2E_BUILD_DIR} --emptyOutDir && yarn vite preview --outDir ${E2E_BUILD_DIR} --port ${E2E_PORT} --strictPort`,
    url: E2E_ORIGIN,
    // An empty value wins over `.env`, so the build is demo mode whatever the local `.env` holds.
    env: { VITE_API_BASE_URL: '' },
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
