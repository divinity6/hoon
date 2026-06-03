import { defineConfig, devices } from '@playwright/test'
import { createBasePlaywrightConfig } from '@hoon/config/playwright'

export default defineConfig({
  ...createBasePlaywrightConfig(),
  testDir: './e2e',
  use: {
    ...createBasePlaywrightConfig().use,
    baseURL: 'http://localhost:3000',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: 'pnpm build && pnpm start',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
