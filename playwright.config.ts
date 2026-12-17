import { defineConfig, devices } from '@playwright/test'

// Runs against the production build as GitHub Pages serves it (base /certflow/).
export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:4183/certflow/' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'pnpm build && pnpm preview --port 4183 --strictPort',
    url: 'http://localhost:4183/certflow/',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
