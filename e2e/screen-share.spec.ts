import { expect, test, type Locator, type Page } from '@playwright/test'

async function expectNoHorizontalScroll(page: Page): Promise<void> {
  const scrollsHorizontally = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
  expect(scrollsHorizontally).toBe(false)
}

/** The element lies wholly inside the viewport, so nothing of it is cut off on the shared screen. */
async function expectWhollyOnScreen(page: Page, locator: Locator): Promise<void> {
  const box = await locator.boundingBox()
  const viewport = page.viewportSize()!
  expect(box).not.toBeNull()
  expect(box!.x).toBeGreaterThanOrEqual(0)
  expect(box!.y).toBeGreaterThanOrEqual(0)
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width)
  expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height)
}

async function expectThreeAreasOnScreen(page: Page): Promise<void> {
  for (const area of ['canvas-area', 'narration-panel', 'project-panel']) {
    await expect(page.getByTestId(area)).toBeVisible()
    await expectWhollyOnScreen(page, page.getByTestId(area))
  }
}

for (const viewport of [
  { width: 1920, height: 1080 },
  { width: 1366, height: 768 },
]) {
  test.describe(`screen share at ${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport })

    for (const lang of ['de', 'en']) {
      test(`the landing overlay fits with Start demo and the footer on screen (${lang})`, async ({ page }) => {
        await page.goto(`./?lang=${lang}`)

        await expectWhollyOnScreen(page, page.getByTestId('landing').locator('> div'))
        await expectWhollyOnScreen(page, page.getByTestId('start-demo'))
        await expectWhollyOnScreen(page, page.locator('footer'))
        await expectNoHorizontalScroll(page)
      })

      test(`mid-story, canvas, narration panel and project panel are all on screen (${lang})`, async ({ page }) => {
        await page.goto(`./?lang=${lang}`)
        await page.getByTestId('start-demo').click()
        await expectThreeAreasOnScreen(page)

        await page.locator('[data-testid="step-indicator"] [data-step="8"]').click()
        for (const tab of ['tasks', 'drawing', 'timeline', 'documents']) {
          await page.getByTestId(`tab-${tab}`).click()
          await expectThreeAreasOnScreen(page)
          await expectWhollyOnScreen(page, page.getByTestId('next'))
          await expectNoHorizontalScroll(page)
        }
      })

      test(`the closing screen fits with its figures and both buttons on screen (${lang})`, async ({ page }) => {
        await page.goto(`./?lang=${lang}`)
        await page.getByTestId('start-demo').click()
        await page.locator('[data-testid="step-indicator"] [data-step="17"]').click()
        await page.getByTestId('next').click()

        await expectWhollyOnScreen(page, page.getByTestId('closing-screen'))
        await expect(page.getByTestId('figure')).toHaveCount(4)
        for (const figure of await page.getByTestId('figure').all()) await expectWhollyOnScreen(page, figure)
        await expectWhollyOnScreen(page, page.getByTestId('figures-illustrative'))
        await expectWhollyOnScreen(page, page.getByTestId('audit-entry').first())
        await expectWhollyOnScreen(page, page.getByTestId('back-to-app'))
        await expectWhollyOnScreen(page, page.getByTestId('restart-demo'))
        await expectWhollyOnScreen(page, page.locator('footer'))
        await expectNoHorizontalScroll(page)

        await page.getByTestId('back-to-app').click()
        await expectThreeAreasOnScreen(page)
        await expectNoHorizontalScroll(page)
      })
    }
  })
}
