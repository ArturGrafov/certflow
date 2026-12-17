import { expect, test } from '@playwright/test'

test.use({ viewport: { width: 1920, height: 1080 } })

test('the "+" on a connection can be clicked in the real page and inserts a Catalog Node next to it', async ({ page }) => {
  await page.goto('./')
  await page.getByTestId('start-demo').click()

  // A real click: fails if anything on the canvas covers the "+".
  await page.locator('[data-testid="connection-add"][data-connection-id="order->submitDrawing"]').click({ timeout: 2000 })
  const menu = page.getByTestId('catalog-menu')
  await expect(menu).toBeInViewport()
  await menu.locator('[data-testid="catalog-type"][data-type="sendMail"]').click()

  const added = page.locator('[data-testid="workflow-node"][data-kind="catalog"]')
  await expect(added).toBeVisible()
  await expect(menu).toHaveCount(0)
  // Its own "+" segments are clickable too.
  await page.locator('[data-testid="connection-add"][data-connection-id="order->submitDrawing#1"]').click({ timeout: 2000 })
  await expect(menu).toBeVisible()
})
