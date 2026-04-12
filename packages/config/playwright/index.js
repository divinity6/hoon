// @ts-check

/**
 * @returns {import('@playwright/test').PlaywrightTestConfig}
 */
function createBasePlaywrightConfig() {
  return {
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 1 : undefined,
    reporter: 'html',
    use: {
      trace: 'on-first-retry',
    },
  }
}

module.exports = { createBasePlaywrightConfig }
