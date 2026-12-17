import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import {
  addCatalogNode,
  clickCanvas,
  editNodeField,
  narration,
  next,
  nodePanel,
  openTab,
  selectNode,
  settle,
  startDemo,
  timelineRows,
  workflowNodes,
} from './support/story'

describe('Configuring Catalog Nodes', () => {
  it('opens a side panel with the label and the type’s fields, prefilled with defaults, on selecting a Catalog Node', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    const mail = await addCatalogNode(page, 'order->submitDrawing', 'sendMail')

    expect(nodePanel(page)).toBeNull()
    await selectNode(page, mail)

    expect(nodePanel(page)).toEqual([
      { label: 'Bezeichnung', value: 'Mail senden' },
      { label: 'Empfänger', value: 'Nordhafen Intralogistik GmbH' },
      { label: 'Betreff', value: 'Statusmeldung zu Ihrem Verfahren' },
    ])
  })

  it('closes the side panel on deselect, and opens none for a Process Node', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    const wait = await addCatalogNode(page, 'order->submitDrawing', 'waitDeadline')

    await selectNode(page, wait)
    expect(nodePanel(page)).not.toBeNull()
    await clickCanvas(page)
    expect(nodePanel(page)).toBeNull()

    await selectNode(page, wait)
    await selectNode(page, 'order')
    expect(nodePanel(page)).toBeNull()
  })

  it('shows the edited label on the canvas node', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    const mail = await addCatalogNode(page, 'order->submitDrawing', 'sendMail')

    await selectNode(page, mail)
    await editNodeField(page, 'Bezeichnung', 'Erinnerung Prüfplanung')

    expect(workflowNodes(page).find((node) => node.id === mail)?.label).toBe('Erinnerung Prüfplanung')
  })

  it('narrates and logs the edited values when playback reaches the node', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    const mail = await addCatalogNode(page, 'order->submitDrawing', 'sendMail')
    await selectNode(page, mail)
    await editNodeField(page, 'Bezeichnung', 'Erinnerung')
    await editNodeField(page, 'Betreff', 'Reminder test planning')

    await next(page, 3)

    expect(narration(page)).toBe('✉ Mail an Nordhafen Intralogistik GmbH gesendet: Reminder test planning')
    await openTab(page, 'timeline')
    expect(timelineRows(page)[3]?.text).toContain('✉ Erinnerung')
  })
})
