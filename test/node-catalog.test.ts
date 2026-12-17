import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { addCatalogNode, catalogMenuTypes, settle, startDemo, workflowConnections, workflowNodes } from './support/story'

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
})
