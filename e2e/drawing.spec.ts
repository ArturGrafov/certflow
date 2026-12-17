import { expect, test } from '@playwright/test'

for (const viewport of [
  { width: 1920, height: 1080 },
  { width: 1366, height: 768 },
]) {
  test.describe(`Drawing tab at ${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport })

    test('shows the whole drawing page with its Findings inside the project panel, without horizontal scroll', async ({ page }) => {
      await page.goto('./')
      await page.getByTestId('start-demo').click()
      await page.locator('[data-testid="step-indicator"] [data-step="6"]').click()
      await page.getByTestId('tab-drawing').click()

      const panel = await page.getByTestId('project-panel').boundingBox()
      const sheet = await page.getByTestId('drawing-sheet').boundingBox()
      expect(panel).not.toBeNull()
      expect(sheet).not.toBeNull()
      expect(sheet!.x).toBeGreaterThanOrEqual(panel!.x)
      expect(sheet!.y).toBeGreaterThanOrEqual(panel!.y)
      expect(sheet!.x + sheet!.width).toBeLessThanOrEqual(panel!.x + panel!.width)
      expect(sheet!.y + sheet!.height).toBeLessThanOrEqual(panel!.y + panel!.height)
      await expect(page.getByTestId('finding-marker')).toHaveCount(3)
      await expect(page.getByTestId('finding').first()).toBeInViewport()

      const scrollsHorizontally = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
      expect(scrollsHorizontally).toBe(false)
    })
  })
}
