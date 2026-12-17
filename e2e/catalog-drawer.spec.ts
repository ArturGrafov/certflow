import { expect, test, type Locator, type Page } from '@playwright/test'

test.use({ viewport: { width: 1920, height: 1080 } })

type Point = { x: number; y: number }

async function centre(locator: Locator): Promise<Point> {
  const box = await locator.boundingBox()
  if (!box) throw new Error('not visible')
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

/** A point on the drawn line of a connection, a quarter of the way along, away from its "+". */
async function pointOnConnection(page: Page, connectionId: string): Promise<Point> {
  return page
    .locator(`[data-testid="workflow-connection"][data-connection-id="${connectionId}"] path.vue-flow__edge-path`)
    .evaluate((path: SVGPathElement) => {
      const local = path.getPointAtLength(path.getTotalLength() / 4)
      const screen = new DOMPoint(local.x, local.y).matrixTransform(path.getScreenCTM()!)
      return { x: screen.x, y: screen.y }
    })
}

/** Drags a type out of the catalog drawer with the real mouse and lets go at `to`. */
async function dragFromDrawer(page: Page, type: string, to: Point): Promise<void> {
  const from = await centre(page.locator(`[data-testid="drawer-type"][data-type="${type}"]`))
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x + 20, from.y, { steps: 3 })
  await page.mouse.move(to.x, to.y, { steps: 10 })
  await page.mouse.up()
}

async function startWithDrawer(page: Page): Promise<void> {
  await page.goto('./')
  await page.getByTestId('start-demo').click()
  await page.getByTestId('catalog-drawer-toggle').click()
  await expect(page.getByTestId('catalog-drawer')).toBeVisible()
}

const catalogNodes = (page: Page) => page.locator('[data-testid="workflow-node"][data-kind="catalog"]')

test('dragging a type from the drawer onto a connection wires it in between its two nodes', async ({ page }) => {
  await startWithDrawer(page)

  await dragFromDrawer(page, 'sendMail', await pointOnConnection(page, 'order->submitDrawing'))

  await expect(catalogNodes(page)).toHaveCount(1)
  await expect(catalogNodes(page)).toHaveAttribute('data-type', 'sendMail')
  const id = await catalogNodes(page).getAttribute('data-node-id')
  const connection = (between: string) => page.locator(`[data-testid="workflow-connection"][data-source="${between.split('>')[0]}"][data-target="${between.split('>')[1]}"]`)
  await expect(connection(`order>${id}`)).toHaveCount(1)
  await expect(connection(`${id}>submitDrawing`)).toHaveCount(1)
  await expect(connection('order>submitDrawing')).toHaveCount(0)
  await expect(page.locator('[data-drop-target="true"]')).toHaveCount(0)
})

test('dropping on empty canvas or on a node inserts nothing', async ({ page }) => {
  await startWithDrawer(page)
  const canvas = (await page.getByTestId('canvas-area').boundingBox())!

  await dragFromDrawer(page, 'sendMail', { x: canvas.x + canvas.width - 40, y: canvas.y + 50 })
  await dragFromDrawer(page, 'sendMail', await centre(page.locator('[data-testid="workflow-node"][data-node-id="order"]')))

  await expect(catalogNodes(page)).toHaveCount(0)
  await expect(page.locator('[data-drop-target="true"]')).toHaveCount(0)
})

test('the open drawer stays inside the canvas, clear of the narration and project panels', async ({ page }) => {
  await startWithDrawer(page)
  const box = async (testId: string) => (await page.getByTestId(testId).boundingBox())!
  const [drawer, canvas, narration, project] = [await box('catalog-drawer'), await box('canvas-area'), await box('narration-panel'), await box('project-panel')]

  expect(drawer.y + drawer.height).toBeLessThanOrEqual(canvas.y + canvas.height)
  expect(drawer.y + drawer.height).toBeLessThan(Math.min(narration.y, project.y))
  await expect(page.getByTestId('narration-panel')).toBeInViewport({ ratio: 1 })
  await expect(page.getByTestId('project-panel')).toBeInViewport({ ratio: 1 })
  // Clear of the zoom controls in the canvas's bottom-left corner.
  const zoomOut = (await page.getByRole('button', { name: 'Verkleinern' }).boundingBox())!
  expect(drawer.y + drawer.height).toBeLessThan(zoomOut.y)
  // All types fit without scrolling the drawer.
  const last = (await page.locator('[data-testid="drawer-type"]').last().boundingBox())!
  expect(last.y + last.height).toBeLessThanOrEqual(drawer.y + drawer.height)

  await page.getByTestId('catalog-drawer-toggle').click()
  await expect(page.getByTestId('catalog-drawer')).toHaveCount(0)
})
