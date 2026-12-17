import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { jumpTo, next, openTab, startDemo } from './support/story'

type Page = ReturnType<typeof mountApp>['page']

const compliantValues = ['150 mm', '100 mm', '2,0 m', 'K80', 'RTI < 50', '68 °C', 'Nassanlage', '60 min']

/** Every fill and stroke used on the drawing sheet outside its Finding markers. */
function sheetColours(page: Page): string[] {
  const sheet = page.get('[data-testid="drawing-sheet"]').element
  return [...sheet.querySelectorAll('*')]
    .filter((element) => !element.closest('[data-testid="finding-marker"]'))
    .flatMap((element) => [element.getAttribute('fill'), element.getAttribute('stroke')])
    .filter((colour): colour is string => colour !== null)
}

function isGrayscale(colour: string): boolean {
  if (colour === 'none') return true
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(colour)
  return match !== null && match[1] === match[2] && match[2] === match[3]
}

describe('Drawing tab', () => {
  it('shows no drawing before the customer submits one', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await openTab(page, 'drawing')

    expect(page.find('[data-testid="drawing-sheet"]').exists()).toBe(false)
    expect(page.get('[data-testid="drawing-empty"]').text()).toContain('Noch keine Zeichnung eingereicht')
  })

  it('shows Drawing Revision A as a technical drawing with its title block once submitted', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await next(page, 3)
    await openTab(page, 'drawing')

    const titleBlock = page.get('[data-testid="drawing-title-block"]').text()
    expect(titleBlock).toContain('Nordhafen Intralogistik GmbH')
    expect(titleBlock).toContain('FlexStore Shuttle')
    expect(titleBlock).toContain('BPI-FS-2026-014')
    expect(titleBlock).toContain('Brandt & Partner Ingenieure')
    expect(titleBlock).toContain('26.02.2026')
    expect(titleBlock).toContain('1:50')
    expect(titleBlock).toContain('A3')
    expect(page.get('[data-testid="drawing-sheet"]').text()).toContain('Ansicht Längsseite, M 1:50')
    expect(page.get('[data-testid="drawing-revision"]').text()).toBe('A')
  })

  it.each([
    ['A', 4],
    ['B', 9],
  ])('draws Revision %s in grayscale only, with the compliant design values visible', async (_revision, step) => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, step)
    await openTab(page, 'drawing')

    const sheet = page.get('[data-testid="drawing-sheet"]').text()
    for (const value of compliantValues) expect(sheet).toContain(value)
    expect(sheetColours(page).length).toBeGreaterThan(0)
    expect(sheetColours(page).filter((colour) => !isGrayscale(colour))).toEqual([])
  })

  it('enlarges the drawing page over the whole screen and closes it again', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 6)
    await openTab(page, 'drawing')

    await page.get('[data-testid="drawing-enlarge"]').trigger('click')

    const dialog = page.get('[data-testid="drawing-enlarged"]')
    expect(dialog.findAll('[data-testid="finding-marker"]')).toHaveLength(3)

    await dialog.get('[data-testid="drawing-close"]').trigger('click')

    expect(page.find('[data-testid="drawing-enlarged"]').exists()).toBe(false)
  })
})
