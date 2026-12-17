import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { settle, startDemo, workflowNodes } from './support/story'

describe('Workflow canvas', () => {
  it('shows a Process Node per Phase, with test planning expanded into its subflow', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()

    expect(workflowNodes(page).map((node) => node.label)).toEqual([
      'Anfrage',
      'Vorgespräch',
      'Auftrag',
      'Prüfplanung',
      'Zeichnung einreichen',
      'Zeichnungsprüfung',
      'Prüfung durch Sachverständigen',
      'Nachforderungen',
      'Zertifizierungsplan und Angebot',
      'Brand- und Löschversuche',
      'Prüfbericht',
      'Bewertung',
      'Zertifikat',
    ])
  })

  it('labels the nodes in English too', async () => {
    const { page } = mountApp({ lang: 'en' })
    await startDemo(page)
    await settle()

    const labels = workflowNodes(page).map((node) => node.label)
    expect(labels).toContain('Enquiry')
    expect(labels).toContain('Drawing Check')
    expect(labels).toContain('Certificate')
  })
})
