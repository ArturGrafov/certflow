import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { back, jumpTo, next, openTab, startDemo, taskRows } from './support/story'

type Page = Parameters<typeof taskRows>[0]

const highlightedMarkers = (page: Page) =>
  page
    .findAll('[data-testid="finding-marker"]')
    .filter((marker) => marker.attributes('data-highlighted') === 'true')
    .map((marker) => marker.text())

const followUps = (page: Parameters<typeof taskRows>[0]) => taskRows(page).filter((row) => row.includes('Befund'))

describe('Follow-up Tasks', () => {
  it('opens one Follow-up Task per confirmed Finding at step 8, owned by the customer and linked to its Finding', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await next(page, 6)
    await openTab(page, 'tasks')
    expect(followUps(page)).toEqual([])

    await next(page)

    const rows = followUps(page)
    expect(rows).toHaveLength(3)
    expect(rows[0]).toContain('Befund 1: Abstand der Regalsprinkler zu groß')
    expect(rows[1]).toContain('Befund 2')
    expect(rows[2]).toContain('Befund 3')
    for (const row of rows) {
      expect(row).toContain('Kunde (Nordhafen Intralogistik GmbH)')
      expect(row).toContain('Prüfplanung')
      expect(row).toContain('offen')
    }
  })

  it('closes all three when the customer submits Drawing Revision B at step 9, and Back reopens them', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await next(page, 8)
    await openTab(page, 'tasks')

    expect(followUps(page).map((row) => row.includes('erledigt'))).toEqual([true, true, true])

    await back(page)

    expect(followUps(page).map((row) => row.includes('offen'))).toEqual([true, true, true])
  })

  it.each([8, 11])('at step %i, selecting a Follow-up Task\'s Finding opens Revision A with its marker highlighted', async (step) => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, step)
    await openTab(page, 'tasks')

    await page.findAll('[data-testid="task-finding"]')[1]?.trigger('click')

    expect(page.get('[data-testid="tab-drawing"]').attributes('aria-selected')).toBe('true')
    expect(page.get('[data-testid="drawing-revision"]').text()).toBe('A')
    expect(highlightedMarkers(page)).toEqual(['2'])
  })
})
