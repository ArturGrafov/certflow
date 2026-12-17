import { expect, test } from '@playwright/test'

// Regenerates the README's screenshot from the built page: `pnpm screenshot`.
// Skipped in the normal e2e run, so CI never rewrites a committed file.
test.skip(!process.env.README_SCREENSHOT, 'set README_SCREENSHOT=1 (pnpm screenshot) to regenerate the README screenshot')
test.use({ viewport: { width: 1920, height: 1080 } })

test('README screenshot: the Drawing Check with Revision A\'s Findings', async ({ page }) => {
  await page.goto('./?lang=en')
  await page.getByTestId('start-demo').click()
  await page.locator('[data-testid="step-indicator"] [data-step="7"]').click()
  await page.getByTestId('tab-drawing').click()
  await expect(page.getByTestId('finding-marker')).toHaveCount(3)
  await expect(page.getByTestId('finding-status').first()).toBeVisible()

  await page.screenshot({ path: 'docs/images/certflow-drawing-check.png' })
})
