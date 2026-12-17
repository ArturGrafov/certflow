import { expect, test } from '@playwright/test'

// Designed for a 1920×1080 screen share first.
test.describe('screen share at 1920×1080', () => {
  test.use({ viewport: { width: 1920, height: 1080 } })

  test('the landing overlay renders with Start demo', async ({ page }) => {
    await page.goto('./')

    const landing = page.getByTestId('landing')
    await expect(landing).toBeVisible()
    await expect(landing.getByRole('heading', { level: 1, name: 'CertFlow' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Demo starten' })).toBeInViewport()
    await expect(page.locator('footer')).toBeInViewport()
  })
})
