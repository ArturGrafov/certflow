import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import {
  addCatalogNode,
  catalogMenuTypes,
  narration,
  next,
  openTab,
  settle,
  startDemo,
  timelineRows,
  workflowConnections,
  workflowNodes,
} from './support/story'

describe('Node Catalog', () => {
  it('offers every Catalog Node type with an icon and a one-line description from the "+" on a connection', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()

    await page.get('[data-testid="connection-add"][data-connection-id="order->submitDrawing"]').trigger('click')

    const types = catalogMenuTypes(page)
    expect(types.map((type) => type.name)).toEqual([
      'Mail senden',
      'Kundenportal benachrichtigen',
      'Frist abwarten',
      'Freigabe durch Person',
      'Bedingung',
      'Aufgabe anlegen',
      'Dokument erzeugen',
      'Webhook aufrufen',
      'Dokument signieren',
      'Im DMS archivieren',
      'Skript',
    ])
    expect(types.every((type) => type.icon !== '' && type.description !== '')).toBe(true)
  })

  it('inserts the chosen Catalog Node on that connection, wired between its two nodes', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()

    await addCatalogNode(page, 'order->submitDrawing', 'sendMail')

    const added = workflowNodes(page).find((node) => node.label === 'Mail senden')
    expect(added).toBeDefined()
    const between = workflowConnections(page).map((connection) => connection.between)
    expect(between).not.toContain('order→submitDrawing')
    expect(between).toContain(`order→${added!.id}`)
    expect(between).toContain(`${added!.id}→submitDrawing`)
    expect(page.find('[data-testid="catalog-menu"]').exists()).toBe(false)
  })

  it('stops at the Catalog Node when the project crosses its connection, narrating its defaults and logging it in the Timeline', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    const mail = await addCatalogNode(page, 'order->submitDrawing', 'sendMail')

    await next(page, 3)

    expect(narration(page)).toBe('✉ Mail an Nordhafen Intralogistik GmbH gesendet: Statusmeldung zu Ihrem Verfahren')
    expect(page.get('[data-testid="step-meta"]').text()).toContain('simuliert')
    await settle()
    expect(workflowNodes(page).find((node) => node.id === mail)?.status).toBe('active')
    await openTab(page, 'timeline')
    const rows = timelineRows(page)
    expect(rows).toHaveLength(4)
    expect(rows[3]?.text).toContain('Mail senden')
    expect(rows[3]?.text).toContain('02.03.2026')

    await next(page)

    expect(narration(page)).toContain('Revision A')
    await settle()
    expect(workflowNodes(page).find((node) => node.id === mail)?.status).toBe('done')
  })

  it('narrates a Catalog Node in English with ?lang=en', async () => {
    const { page } = mountApp({ lang: 'en' })
    await startDemo(page)
    await settle()
    await addCatalogNode(page, 'enquiry->preliminaryMeeting', 'waitDeadline')

    await next(page)

    expect(narration(page)).toBe('⏳ Waited for a deadline of 14 days')
  })
})
