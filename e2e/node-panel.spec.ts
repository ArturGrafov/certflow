import { expect, test } from '@playwright/test'
import { emptyCanvasPoint, settledBox } from './support/layout'

test.use({ viewport: { width: 1366, height: 768 } })

test('a real click on a Catalog Node opens its side panel inside the canvas, and typing there edits the node, not the canvas', async ({ page }) => {
  await page.goto('./')
  await page.getByTestId('start-demo').click()
  await page.locator('[data-testid="connection-add"][data-connection-id="order->submitDrawing"]').click()
  await page.locator('[data-testid="catalog-menu"] [data-type="sendMail"]').click()
  const node = page.locator('[data-testid="workflow-node"][data-kind="catalog"]')
  await settledBox(node)

  await node.click()
  const panel = page.getByTestId('node-panel')
  await expect(panel).toBeInViewport({ ratio: 1 })
  const canvas = await settledBox(page.getByTestId('canvas-area'))
  const box = await settledBox(panel)
  expect(box.y + box.height).toBeLessThanOrEqual(canvas.y + canvas.height)

  const label = panel.getByRole('textbox').first()
  await label.fill('Erinnerung')
  // Backspace in the panel deletes a character, not the selected node.
  await label.press('Backspace')
  await expect(node.getByTestId('workflow-node-label')).toHaveText('Erinnerun')
  await expect(node).toHaveCount(1)
  // The zoom controls stay reachable beside the panel.
  await page.getByRole('button', { name: 'Vergrößern' }).click()

  // A click on empty canvas (found from the layout, not a fixed spot) deselects the node.
  await settledBox(node)
  const empty = await emptyCanvasPoint(page)
  await page.mouse.click(empty.x, empty.y)
  await expect(panel).toHaveCount(0)
})
