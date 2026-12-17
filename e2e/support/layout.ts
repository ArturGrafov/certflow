import { expect, type Locator, type Page } from '@playwright/test'

export interface Box {
  x: number
  y: number
  width: number
  height: number
}

/** The locator's bounding box once it has stopped moving (fit-view and placement animate). */
export async function settledBox(locator: Locator): Promise<Box> {
  let last: Box | null = null
  let settled: Box | null = null
  await expect
    .poll(
      async () => {
        const box = await locator.boundingBox()
        const same =
          box !== null &&
          last !== null &&
          (['x', 'y', 'width', 'height'] as const).every((side) => Math.abs(box[side] - last![side]) < 0.5)
        last = box
        if (same) settled = box
        return same
      },
      { intervals: [100] },
    )
    .toBe(true)
  return settled!
}

/**
 * A screen point on empty canvas: on the Vue Flow pane, at least `margin` px
 * from any node, connection, control, button or overlay. Scans from the top-left.
 */
export async function emptyCanvasPoint(page: Page, margin = 12): Promise<{ x: number; y: number }> {
  const point = await page.evaluate((margin) => {
    const pane = document.querySelector('.vue-flow__pane')
    if (!pane) return null
    const rect = pane.getBoundingClientRect()
    const blocked = '.vue-flow__node, .vue-flow__edge, .vue-flow__edge-labels *, .vue-flow__controls, button, [data-testid="node-panel"], [data-testid="catalog-drawer"]'
    const empty = (x: number, y: number) => {
      const element = document.elementFromPoint(x, y)
      return element !== null && pane.contains(element) && element.closest(blocked) === null
    }
    for (let y = rect.top + margin; y < rect.bottom - margin; y += 8) {
      for (let x = rect.left + margin; x < rect.right - margin; x += 8) {
        const around = [
          [x, y],
          [x - margin, y],
          [x + margin, y],
          [x, y - margin],
          [x, y + margin],
        ]
        if (around.every(([px, py]) => empty(px!, py!))) return { x, y }
      }
    }
    return null
  }, margin)
  if (!point) throw new Error('No empty canvas found')
  return point
}
