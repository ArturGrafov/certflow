import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { next, openTab, startDemo } from './support/story'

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
    expect(page.get('[data-testid="drawing-revision"]').text()).toBe('A')
  })
})
