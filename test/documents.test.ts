import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { back, closeDocument, documentPreview, documentRows, jumpTo, next, openDocument, openTab, startDemo } from './support/story'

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

  it('opens the Certificate as a preview naming customer, product, guideline basis and four-year validity', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 17)
    await openTab(page, 'documents')

    await openDocument(page, 'certificate')

    const preview = documentPreview(page)
    expect(preview).toContain('Zertifikat')
    expect(preview).toContain('Z-2026-0412')
    expect(preview).toContain('Nordhafen Intralogistik GmbH')
    expect(preview).toContain('FlexStore Shuttle')
    expect(preview).toContain('VdS 3115, VdS CEA 4001')
    expect(preview).toContain('Gültigkeit')
    expect(preview).toContain('4 Jahre')
    expect(preview).toContain('02.06.2026')
    expect(preview).toContain('Illustratives Dokument')

    await closeDocument(page)
    expect(page.find('[data-testid="document-preview"]').exists()).toBe(false)
    expect(documentRows(page)).toHaveLength(4)
  })

  it('previews every document in English with ?lang=en, each with its own text from the Scenario', async () => {
    const { page } = mountApp({ lang: 'en' })
    await startDemo(page)
    await jumpTo(page, 17)
    await openTab(page, 'documents')

    await openDocument(page, 'orderConfirmation')
    expect(documentPreview(page)).toContain('Order confirmation')
    expect(documentPreview(page)).toContain('Nordhafen Intralogistik GmbH')
    expect(documentPreview(page)).toContain('Illustrative document')
    expect(documentPreview(page)).not.toContain('Validity')
    const orderText = documentPreview(page)

    await openDocument(page, 'planAndOffer')
    expect(documentPreview(page)).toContain('Certification plan and offer')
    expect(documentPreview(page)).not.toEqual(orderText)

    await openDocument(page, 'testReport')
    expect(documentPreview(page)).toContain('Test Report')
    expect(documentPreview(page)).toContain('VdS 3115, VdS CEA 4001')

    await openDocument(page, 'certificate')
    expect(documentPreview(page)).toContain('Validity')
    expect(documentPreview(page)).toContain('4 years')
  })

  it('closes the preview when Back drops the document it shows', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 17)
    await openTab(page, 'documents')
    await openDocument(page, 'certificate')

    await back(page)

    expect(page.find('[data-testid="document-preview"]').exists()).toBe(false)
    expect(documentRows(page)).toHaveLength(3)
  })
})
