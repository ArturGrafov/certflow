import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import {
  addCatalogNode,
  back,
  currentStep,
  jumpTo,
  jumpToCatalogStop,
  clickCanvas,
  deleteCatalogNode,
  editNodeField,
  narration,
  next,
  nodePanel,
  openTab,
  reset,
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

  it('re-narrates the stop the presenter stands on as they type, keeping them on that step', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    const wait = await addCatalogNode(page, 'order->submitDrawing', 'waitDeadline')
    await next(page, 3)
    const step = currentStep(page)

    await selectNode(page, wait)
    await editNodeField(page, 'Dauer', '3 Wochen')

    expect(currentStep(page)).toBe(step)
    expect(narration(page)).toBe('⏳ Frist abgewartet: 3 Wochen')
  })

  it('keeps the edits through Back and jumps', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    const approval = await addCatalogNode(page, 'order->submitDrawing', 'humanApproval')
    await selectNode(page, approval)
    await editNodeField(page, 'Freigabe durch', 'Dr. Weber')

    await next(page, 4)
    await back(page)
    expect(narration(page)).toBe('✔ Freigabe erteilt durch Dr. Weber')

    await jumpTo(page, 1)
    await jumpToCatalogStop(page, 0)
    expect(narration(page)).toBe('✔ Freigabe erteilt durch Dr. Weber')
    await selectNode(page, approval)
    expect(nodePanel(page)).toContainEqual({ label: 'Freigabe durch', value: 'Dr. Weber' })
  })

  it('discards the edits with the node on Reset: the panel closes and a new node starts from its defaults', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    const mail = await addCatalogNode(page, 'order->submitDrawing', 'sendMail')
    await selectNode(page, mail)
    await editNodeField(page, 'Betreff', 'Reminder test planning')

    await reset(page)
    await settle()
    expect(nodePanel(page)).toBeNull()
    expect(workflowNodes(page).some((node) => node.id === mail)).toBe(false)

    const again = await addCatalogNode(page, 'order->submitDrawing', 'sendMail')
    await selectNode(page, again)
    expect(nodePanel(page)).toContainEqual({ label: 'Betreff', value: 'Statusmeldung zu Ihrem Verfahren' })
    await next(page, 3)
    expect(narration(page)).toBe('✉ Mail an Nordhafen Intralogistik GmbH gesendet: Statusmeldung zu Ihrem Verfahren')
  })

  it('labels the panel in English and German, prefilling defaults in the current language and keeping entered values as typed', async () => {
    const { page } = mountApp({ lang: 'en' })
    await startDemo(page)
    await settle()
    const mail = await addCatalogNode(page, 'order->submitDrawing', 'sendMail')
    await selectNode(page, mail)
    expect(page.get('[data-testid="node-panel"]').attributes('aria-label')).toBe('Edit node')
    expect(nodePanel(page)).toEqual([
      { label: 'Label', value: 'Send mail' },
      { label: 'Recipient', value: 'Nordhafen Intralogistik GmbH' },
      { label: 'Subject', value: 'Status update on your project' },
    ])
    await editNodeField(page, 'Subject', 'Reminder test planning')

    await page.get('[data-testid="lang-de"]').trigger('click')
    await settle()

    expect(page.get('[data-testid="node-panel"]').attributes('aria-label')).toBe('Knoten bearbeiten')
    expect(nodePanel(page)).toEqual([
      { label: 'Bezeichnung', value: 'Mail senden' },
      { label: 'Empfänger', value: 'Nordhafen Intralogistik GmbH' },
      { label: 'Betreff', value: 'Reminder test planning' },
    ])
  })

  it('closes the panel with its close button or when the selected node is deleted, and offers a script node only its label', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    const script = await addCatalogNode(page, 'order->submitDrawing', 'script')

    await selectNode(page, script)
    expect(nodePanel(page)).toEqual([{ label: 'Bezeichnung', value: 'Skript' }])
    await page.get('[data-testid="node-panel-close"]').trigger('click')
    await settle()
    expect(nodePanel(page)).toBeNull()

    await selectNode(page, script)
    await deleteCatalogNode(page, script)
    expect(nodePanel(page)).toBeNull()
  })
})
