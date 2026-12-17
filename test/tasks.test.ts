import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { next, openTab, startDemo, taskRows } from './support/story'

describe('Tasks tab', () => {
  it('lists the Tasks with owner, Phase and status, changing as steps progress', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await openTab(page, 'tasks')

    expect(taskRows(page)).toHaveLength(1)
    const [review] = taskRows(page)
    expect(review).toContain('Anfrage prüfen')
    expect(review).toContain('Zertifizierungsstelle')
    expect(review).toContain('Anfrage')
    expect(review).toContain('offen')

    await next(page)

    const rows = taskRows(page)
    expect(rows).toHaveLength(2)
    expect(rows[0]).toContain('erledigt')
    expect(rows[1]).toContain('Auftrag erteilen')
    expect(rows[1]).toContain('Kunde (Nordhafen Intralogistik GmbH)')
    expect(rows[1]).toContain('offen')
  })

  it('shows the expert reviewing the documentation through test planning', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await openTab(page, 'tasks')

    await next(page, 3)

    const review = taskRows(page).find((row) => row.includes('Technische Unterlagen prüfen'))
    expect(review).toContain('Sachverständiger')
    expect(review).toContain('Prüfplanung')
    expect(review).toContain('offen')
  })

  it('has every Task done once the Certificate is issued', async () => {
    const { page } = mountApp()
    await startDemo(page)

    await next(page, 16)
    await openTab(page, 'tasks')

    expect(taskRows(page).length).toBeGreaterThan(5)
    expect(taskRows(page).filter((row) => row.includes('offen'))).toEqual([])
  })
})
