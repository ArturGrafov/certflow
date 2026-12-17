import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import {
  addCatalogNode,
  back,
  currentStep,
  deleteCatalogNode,
  jumpTo,
  catalogEntries,
  catalogMenuTypes,
  narration,
  next,
  openTab,
  reset,
  settle,
  startDemo,
  stepStatuses,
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

    expect(narration(page)).toBe('⏳ Waited for deadline: 14 days')
  })

  it('runs a Catalog Node on the loop edge each time the loop is taken, and one inside the loop in both rounds', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    await addCatalogNode(page, 'loop', 'notifyPortal')
    await addCatalogNode(page, 'submitDrawing->drawingCheck', 'createTask')

    await next(page, 17 + 3 - 1)

    expect(currentStep(page)).toBe(17)
    expect(page.get('[data-testid="step-counter"]').text()).toContain('17 / 17')
    await openTab(page, 'timeline')
    const titles = timelineRows(page).map((row) => row.text)
    expect(titles.filter((text) => text.includes('Kundenportal benachrichtigen'))).toHaveLength(1)
    expect(titles.filter((text) => text.includes('Aufgabe anlegen'))).toHaveLength(2)
    const portal = titles.findIndex((text) => text.includes('Kundenportal benachrichtigen'))
    expect(titles[portal - 1]).toContain('Nachforderungen')
    expect(titles[portal + 1]).toContain('Revision B')
    await settle()
    expect(workflowConnections(page).filter((connection) => connection.id.startsWith('loop')).map((connection) => connection.taken)).toEqual([true, true])
  })

  it('crossing the loop edge again after Back stops at its Catalog Node again, with one Timeline entry', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    await addCatalogNode(page, 'loop', 'notifyPortal')
    await next(page, 8)
    expect(narration(page)).toBe('⚑ Kundenportal benachrichtigt: Neuer Stand in Ihrem Verfahren')

    await next(page)
    await back(page)
    await back(page)
    await next(page)

    expect(narration(page)).toBe('⚑ Kundenportal benachrichtigt: Neuer Stand in Ihrem Verfahren')
    await next(page)
    await openTab(page, 'timeline')
    expect(timelineRows(page).filter((row) => row.text.includes('Kundenportal benachrichtigen'))).toHaveLength(1)
    expect(timelineRows(page).some((row) => row.skipped)).toBe(false)
  })

  it('lights up the script node when the project passes it, with no stop and no narration of its own', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    const script = await addCatalogNode(page, 'order->submitDrawing', 'script')
    expect(workflowNodes(page).find((node) => node.id === script)?.status).toBe('upcoming')

    await next(page, 3)

    expect(currentStep(page)).toBe(4)
    expect(page.get('[data-testid="step-counter"]').text()).toContain('/ 17')
    expect(narration(page)).toContain('Revision A')
    await settle()
    expect(workflowNodes(page).find((node) => node.id === script)?.status).toBe('done')
    await openTab(page, 'timeline')
    expect(timelineRows(page).some((row) => row.text.includes('Skript'))).toBe(false)
  })

  it('never runs a Catalog Node added behind the current step, until the presenter goes back past it', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await next(page, 5)
    const stepSix = narration(page)

    const mail = await addCatalogNode(page, 'order->submitDrawing', 'sendMail')

    expect(narration(page)).toBe(stepSix)
    expect(currentStep(page)).toBe(6)
    expect(page.get('[data-testid="step-counter"]').text()).toContain('6 / 17')
    expect(stepStatuses(page)).toEqual([...Array(5).fill('done'), 'current', ...Array(11).fill('upcoming')])
    expect(catalogEntries(page)).toEqual([])
    await openTab(page, 'timeline')
    expect(timelineRows(page)).toHaveLength(6)
    expect(timelineRows(page).some((row) => row.text.includes('Mail senden'))).toBe(false)
    expect(workflowNodes(page).find((node) => node.id === mail)?.status).toBe('upcoming')

    await next(page)
    expect(currentStep(page)).toBe(7)
    expect(catalogEntries(page)).toEqual([])
    await openTab(page, 'timeline')
    expect(timelineRows(page).some((row) => row.text.includes('Mail senden'))).toBe(false)

    await jumpTo(page, 3)
    expect(catalogEntries(page)).toEqual([{ title: '✉ Mail senden', status: 'upcoming' }])
    await next(page)
    expect(narration(page)).toContain('Mail an Nordhafen')
    expect(catalogEntries(page)).toEqual([{ title: '✉ Mail senden', status: 'current' }])
    await next(page)
    await openTab(page, 'timeline')
    expect(timelineRows(page).map((row) => row.text.includes('Mail senden'))).toEqual([false, false, false, true, false])
    expect(timelineRows(page).some((row) => row.skipped)).toBe(false)
  })

  it('Back onto a Catalog Node added behind goes past it, so it runs on the next Next, not retroactively', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await next(page, 3)
    await addCatalogNode(page, 'order->submitDrawing', 'sendMail')
    expect(currentStep(page)).toBe(4)

    await back(page)

    expect(currentStep(page)).toBe(3)
    expect(narration(page)).not.toContain('Mail an Nordhafen')
    await openTab(page, 'timeline')
    expect(timelineRows(page)).toHaveLength(3)
    expect(catalogEntries(page)).toEqual([{ title: '✉ Mail senden', status: 'upcoming' }])
    await next(page)
    expect(narration(page)).toContain('Mail an Nordhafen')
    await next(page)
    await openTab(page, 'timeline')
    expect(timelineRows(page).map((row) => row.text.includes('Mail senden'))).toEqual([false, false, false, true, false])
  })

  it('marks a Catalog Node the presenter jumped over as skipped, like a script step', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    await addCatalogNode(page, 'enquiry->preliminaryMeeting', 'sendMail')

    await jumpTo(page, 3)

    await openTab(page, 'timeline')
    expect(timelineRows(page).map((row) => ({ mail: row.text.includes('Mail senden'), skipped: row.skipped }))).toEqual([
      { mail: false, skipped: false },
      { mail: true, skipped: true },
      { mail: false, skipped: true },
      { mail: false, skipped: false },
    ])
  })

  it('deletes a Catalog Node and wires its neighbours to each other again', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    const mail = await addCatalogNode(page, 'order->submitDrawing', 'sendMail')
    const wait = await addCatalogNode(page, `order->submitDrawing#1`, 'waitDeadline')
    expect(workflowConnections(page).map((connection) => connection.between)).toEqual(
      expect.arrayContaining([`order→${mail}`, `${mail}→${wait}`, `${wait}→submitDrawing`]),
    )

    await deleteCatalogNode(page, mail)

    expect(workflowNodes(page).map((node) => node.id)).not.toContain(mail)
    expect(workflowConnections(page).map((connection) => connection.between)).toEqual(
      expect.arrayContaining([`order→${wait}`, `${wait}→submitDrawing`]),
    )

    await deleteCatalogNode(page, wait)

    expect(workflowNodes(page)).toHaveLength(13)
    expect(workflowConnections(page).map((connection) => connection.id)).toContain('order->submitDrawing')
    expect(page.findAll('[data-testid="catalog-node-delete"]')).toHaveLength(0)
  })

  it('deleting the Catalog Node the presenter stands on leaves them on the step before it', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    const mail = await addCatalogNode(page, 'order->submitDrawing', 'sendMail')
    await next(page, 3)

    await deleteCatalogNode(page, mail)

    expect(currentStep(page)).toBe(3)
    await next(page)
    expect(narration(page)).toContain('Revision A')
  })

  it('deletes a selected Catalog Node with the keyboard, but never a Process Node', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    const mail = await addCatalogNode(page, 'order->submitDrawing', 'sendMail')
    const node = page.get(`[data-testid="workflow-node"][data-node-id="${mail}"]`)

    await node.trigger('click')
    // As a real keyboard sends it: Vue Flow matches on `code`.
    await node.trigger('keydown', { key: 'Backspace', code: 'Backspace' })
    await node.trigger('keyup', { key: 'Backspace', code: 'Backspace' })
    await settle()

    expect(workflowNodes(page).map((n) => n.id)).not.toContain(mail)
    expect(workflowNodes(page)).toHaveLength(13)
    expect(workflowConnections(page).map((connection) => connection.id)).toContain('order->submitDrawing')
  })

  it('keeps Catalog Nodes through Back and jumps, and Reset removes them', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    const mail = await addCatalogNode(page, 'enquiry->preliminaryMeeting', 'sendMail')
    await next(page, 4)

    await back(page)
    await jumpTo(page, 12)
    await jumpTo(page, 1)
    await settle()

    expect(workflowNodes(page).map((node) => node.id)).toContain(mail)
    await next(page)
    expect(narration(page)).toContain('Mail an Nordhafen')

    await reset(page)
    await settle()

    expect(workflowNodes(page)).toHaveLength(13)
    expect(workflowConnections(page).map((connection) => connection.id)).toContain('enquiry->preliminaryMeeting')
    expect(page.get('[data-testid="step-counter"]').text()).toContain('1 / 17')
    await next(page)
    expect(narration(page)).toContain('Vorgespräch')
    await openTab(page, 'timeline')
    expect(timelineRows(page)).toHaveLength(2)
  })

  it('after Reset, a Catalog Node added again runs as usual', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    await addCatalogNode(page, 'enquiry->preliminaryMeeting', 'sendMail')
    await next(page, 6)
    await reset(page)
    await settle()

    await addCatalogNode(page, 'enquiry->preliminaryMeeting', 'waitDeadline')
    await next(page)

    expect(narration(page)).toBe('⏳ Frist abgewartet: 14 Tage')
    await openTab(page, 'timeline')
    expect(timelineRows(page).map((row) => row.skipped)).toEqual([false, false])
  })

  it('adding a Catalog Node during a Drawing Check leaves the project panel on the tab the presenter chose', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await next(page, 4)
    await openTab(page, 'timeline')

    await addCatalogNode(page, 'enquiry->preliminaryMeeting', 'sendMail')

    expect(page.get('[data-testid="tab-timeline"]').attributes('aria-selected')).toBe('true')
  })

  it('offers the Node Catalog in English with ?lang=en', async () => {
    const { page } = mountApp({ lang: 'en' })
    await startDemo(page)
    await settle()

    await page.get('[data-testid="connection-add"][data-connection-id="loop"]').trigger('click')

    expect(catalogMenuTypes(page).map((type) => type.name)).toContain('Archive to DMS')
    expect(catalogMenuTypes(page).find((type) => type.type === 'script')?.description).toBe('Placeholder for custom logic; not run here.')
  })
})
