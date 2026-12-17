import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { jumpTo, openTab, startDemo } from './support/story'

type Page = ReturnType<typeof mountApp>['page']

const revisionSwitch = (page: Page) => page.find('[data-testid="revision-switch"]')
const shownRevision = (page: Page) => page.get('[data-testid="drawing-revision"]').text()
const markerCount = (page: Page) => page.findAll('[data-testid="finding-marker"]').length

describe('Drawing Revision B', () => {
  it('shows no markers and "check passed" once its check has run', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 11)
    await openTab(page, 'drawing')

    expect(shownRevision(page)).toBe('B')
    expect(markerCount(page)).toBe(0)
    expect(page.findAll('[data-testid="finding"]')).toHaveLength(0)
    expect(page.get('[data-testid="drawing-check-status"]').text()).toContain('Prüfung bestanden')
  })

  it('offers no A/B switch while only Revision A exists', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 8)
    await openTab(page, 'drawing')

    expect(revisionSwitch(page).exists()).toBe(false)
  })

  it('lets the presenter switch between A and B once B exists', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 11)
    await openTab(page, 'drawing')

    await revisionSwitch(page).get('[data-revision="A"]').trigger('click')

    expect(shownRevision(page)).toBe('A')
    expect(markerCount(page)).toBe(3)
    expect(revisionSwitch(page).get('[data-revision="A"]').attributes('aria-pressed')).toBe('true')

    await revisionSwitch(page).get('[data-revision="B"]').trigger('click')

    expect(shownRevision(page)).toBe('B')
    expect(markerCount(page)).toBe(0)
  })
})
