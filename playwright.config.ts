import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4180';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: url, trace: 'on-first-retry' },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // CI has no graphics card: draw WebGL in software.
        launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
      },
    },
  ],
  // The tests build with a tutor address of their own, which they answer themselves.
  webServer: { command: 'npm run build:e2e && npm run preview', url, reuseExistingServer: !process.env.CI },
});
