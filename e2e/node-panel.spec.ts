import { expect, test } from '@playwright/test'

test.use({ viewport: { width: 1366, height: 768 } })

test('a real click on a Catalog Node opens its side panel inside the canvas, and typing there edits the node, not the canvas', async ({ page }) => {
  await page.goto('./')
  await page.getByTestId('start-demo').click()
  await page.locator('[data-testid="connection-add"][data-connection-id="order->submitDrawing"]').click()
  await page.locator('[data-testid="catalog-menu"] [data-type="sendMail"]').click()
  const node = page.locator('[data-testid="workflow-node"][data-kind="catalog"]')

  await node.click()
  const panel = page.getByTestId('node-panel')
  await expect(panel).toBeInViewport({ ratio: 1 })
  const canvas = await page.getByTestId('canvas-area').boundingBox()
  const box = await panel.boundingBox()
  expect(box!.y + box!.height).toBeLessThanOrEqual(canvas!.y + canvas!.height)

  const label = panel.getByRole('textbox').first()
  await label.fill('Erinnerung')
  // Backspace in the panel deletes a character, not the selected node.
  await label.press('Backspace')
  await expect(node.getByTestId('workflow-node-label')).toHaveText('Erinnerun')
  await expect(node).toHaveCount(1)
  // The zoom controls stay reachable beside the panel.
  await page.getByRole('button', { name: 'Vergrößern' }).click({ timeout: 2000 })

  // Empty canvas below the catalog drawer's toggle in the top-left corner.
  await page.locator('.vue-flow__pane').click({ position: { x: 20, y: 60 } })
  await expect(panel).toHaveCount(0)
})
