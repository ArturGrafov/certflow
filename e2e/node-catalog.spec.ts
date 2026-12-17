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

test('a Catalog Node inserted on a connection covers neither the nodes it sits between nor a node nearby', async ({ page }) => {
  await page.goto('./')
  await page.getByTestId('start-demo').click()
  const node = (id: string) => page.locator(`[data-testid="workflow-node"][data-node-id="${id}"]`)
  const overlaps = async (a: string, b: string) => {
    const [boxA, boxB] = [await node(a).boundingBox(), await node(b).boundingBox()]
    if (!boxA || !boxB) throw new Error('not visible')
    return boxA.x < boxB.x + boxB.width && boxB.x < boxA.x + boxA.width && boxA.y < boxB.y + boxB.height && boxB.y < boxA.y + boxA.height
  }

  for (const [connection, between] of [
    ['loop', ['followUp', 'submitDrawing']],
    ['enquiry->preliminaryMeeting', ['enquiry', 'preliminaryMeeting']],
    ['drawingCheck->expertReview', ['drawingCheck', 'expertReview']],
    // Below the middle of this connection lies Nachforderungen, inside the Prüfplanung frame.
    ['order->submitDrawing', ['order', 'submitDrawing', 'followUp']],
  ] as const) {
    const ids = () => page.locator('[data-kind="catalog"]').evaluateAll((nodes) => nodes.map((n) => n.getAttribute('data-node-id')!))
    const before = await ids()
    await page.locator(`[data-testid="connection-add"][data-connection-id="${connection}"]`).click()
    await page.locator('[data-testid="catalog-menu"] [data-type="sendMail"]').click()
    await expect(page.locator('[data-kind="catalog"]')).toHaveCount(before.length + 1)
    const added = (await ids()).find((id) => !before.includes(id))!
    for (const neighbour of between) expect(await overlaps(added, neighbour), `${added} covers ${neighbour}`).toBe(false)
  }
})
