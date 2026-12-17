import { expect, test, type Locator, type Page } from '@playwright/test'
import { settledBox } from './support/layout'

test.use({ viewport: { width: 1920, height: 1080 } })

async function centre(locator: Locator): Promise<{ x: number; y: number }> {
  const box = await locator.boundingBox()
  if (!box) throw new Error('not visible')
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

async function drag(page: Page, locator: Locator, by: { x: number; y: number }): Promise<void> {
  const from = await centre(locator)
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x + by.x / 2, from.y + by.y / 2, { steps: 5 })
  await page.mouse.move(from.x + by.x, from.y + by.y, { steps: 5 })
  await page.mouse.up()
}

test('dragging a Process Node moves it, Back keeps it there and Reset restores the layout', async ({ page }) => {
  await page.goto('./')
  await page.getByTestId('start-demo').click()
  const order = page.locator('[data-testid="workflow-node"][data-node-id="order"]')
  await expect(order).toBeVisible()
  await settledBox(order)
  const start = await centre(order)

  await drag(page, order, { x: 0, y: 120 })

  const moved = await centre(order)
  expect(moved.y - start.y).toBeGreaterThan(60)
  expect(Math.abs(moved.x - start.x)).toBeLessThan(5)

  await page.getByTestId('next').click()
  await page.getByTestId('back').click()
  expect(await centre(order)).toEqual(moved)

  await page.getByTestId('reset').click()
  await expect.poll(() => centre(order)).toEqual(start)
})

test('the presenter can zoom, pan and fit the Workflow back to the screen', async ({ page }) => {
  await page.goto('./?lang=en')
  await page.getByTestId('start-demo').click()
  const order = page.locator('[data-testid="workflow-node"][data-node-id="order"]')
  await expect(order).toBeVisible()
  const fitted = await settledBox(order)

  await page.getByRole('button', { name: 'Zoom in' }).click()
  await expect.poll(async () => (await order.boundingBox())!.width).toBeGreaterThan(fitted.width * 1.1)

  // Pan by dragging empty canvas near the left edge, below the catalog drawer's toggle.
  const zoomed = await settledBox(order)
  const canvas = (await page.getByTestId('canvas-area').boundingBox())!
  await page.mouse.move(canvas.x + 40, canvas.y + 120)
  await page.mouse.down()
  await page.mouse.move(canvas.x + 140, canvas.y + 120, { steps: 5 })
  await page.mouse.up()
  await expect.poll(async () => (await order.boundingBox())!.x).toBeGreaterThan(zoomed.x + 50)

  await page.getByRole('button', { name: 'Fit to screen' }).click()
  await expect.poll(async () => Math.round((await order.boundingBox())!.width)).toBe(Math.round(fitted.width))
})
