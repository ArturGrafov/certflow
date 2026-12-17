import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { back, documentRows, jumpTo, next, openTab, startDemo } from './support/story'

describe('Documents tab', () => {
  it('lists each document from the step that produces it, and drops it again on Back past that step', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await openTab(page, 'documents')

    expect(documentRows(page)).toEqual([])
    expect(page.get('[data-testid="documents-empty"]').text()).toBe('Noch keine Dokumente.')

    await next(page, 2)
    expect(documentRows(page)).toHaveLength(1)
    expect(documentRows(page)[0]).toContain('Auftragsbestätigung')
    expect(documentRows(page)[0]).toContain('17.02.2026')

    await back(page)
    expect(documentRows(page)).toEqual([])

    await jumpTo(page, 17)
    await openTab(page, 'documents')
    expect(documentRows(page).map((row) => row.split('·')[0]?.trim())).toEqual([
      'Auftragsbestätigung',
      'Zertifizierungsplan und Angebot',
      'Prüfbericht',
      'Zertifikat',
    ])

    await back(page)
    expect(documentRows(page)).toHaveLength(3)
  })
})
