import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { addCatalogNode, auditTrail, closingFigures, currentStep, jumpTo, narration, next, openTab, settle, startDemo, taskRows } from './support/story'

const closing = '[data-testid="closing-screen"]'

describe('Closing screen', () => {
  it('opens on Next at the last step, not before', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await next(page, 16)
    expect(currentStep(page)).toBe(17)
    expect(page.find(closing).exists()).toBe(false)

    await next(page)

    expect(page.find(closing).exists()).toBe(true)
    expect(page.find('[data-testid="narration-panel"]').exists()).toBe(false)
  })

  it('Back to app returns to step 17 with the project state intact', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 17)
    await openTab(page, 'tasks')
    const tasks = taskRows(page)
    const story = narration(page)
    await next(page)

    await page.get('[data-testid="back-to-app"]').trigger('click')

    expect(page.find(closing).exists()).toBe(false)
    expect(currentStep(page)).toBe(17)
    expect(narration(page)).toBe(story)
    await openTab(page, 'tasks')
    expect(taskRows(page)).toEqual(tasks)
  })

  it('Next after Back to app on the last step opens the closing screen again', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 17)
    await next(page)
    await page.get('[data-testid="back-to-app"]').trigger('click')
    expect(page.find(closing).exists()).toBe(false)

    await next(page)

    expect(page.find(closing).exists()).toBe(true)
    await page.get('[data-testid="back-to-app"]').trigger('click')
    expect(currentStep(page)).toBe(17)
  })

  it('Restart demo works like Reset: step 1, nothing done, and Next moves on normally', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 17)
    await next(page)

    await page.get('[data-testid="restart-demo"]').trigger('click')

    expect(page.find(closing).exists()).toBe(false)
    expect(currentStep(page)).toBe(1)
    await openTab(page, 'tasks')
    expect(taskRows(page)).toHaveLength(1)
    await next(page)
    expect(currentStep(page)).toBe(2)
    expect(page.find(closing).exists()).toBe(false)
  })

  it('shows figures derived from the played-back project, labelled as illustrative', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 17)
    await next(page)

    expect(closingFigures(page)).toEqual({
      days: '120',
      reviewLoops: '1',
      findingsCaught: '3',
      messagesSent: '0',
    })
    expect(page.get('[data-testid="figures-illustrative"]').text()).toContain('Illustrativ')
  })

  it('counts the messages sent by send-mail Catalog Nodes the project ran', async () => {
    const { page } = mountApp({ lang: 'en' })
    await startDemo(page)
    await settle()
    await addCatalogNode(page, 'order->submitDrawing', 'sendMail')
    await addCatalogNode(page, 'loop', 'sendMail')
    await addCatalogNode(page, 'enquiry->preliminaryMeeting', 'notifyPortal')

    await next(page, 17 + 3)

    expect(closingFigures(page).messagesSent).toBe('2')
    expect(page.get('[data-testid="figures-illustrative"]').text()).toContain('Illustrative')
  })

  it('does not count a send-mail Catalog Node the presenter jumped over as a message sent', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    await addCatalogNode(page, 'order->submitDrawing', 'sendMail')
    await addCatalogNode(page, 'loop', 'sendMail')
    await next(page, 3)
    expect(narration(page)).toContain('Mail an Nordhafen')

    await jumpTo(page, 17)
    await next(page)

    expect(closingFigures(page).messagesSent).toBe('1')
  })

  it('lists the audit trail: every step and Catalog Node run in order, with skipped steps marked', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    await addCatalogNode(page, 'loop', 'sendMail')
    await next(page, 3)
    await jumpTo(page, 17)

    await next(page)

    const trail = auditTrail(page)
    expect(trail).toHaveLength(18)
    expect(trail[0]?.text).toContain('Anfrage eingegangen')
    expect(trail[0]?.text).toContain('02.02.2026')
    expect(trail[0]?.text).toContain('Kunde (Nordhafen Intralogistik GmbH)')
    expect(trail[8]?.text).toContain('✉ Mail senden')
    expect(trail[8]?.text).toContain('CertFlow')
    expect(trail[8]?.text).toContain('simuliert')
    expect(trail[9]?.text).toContain('Revision B eingereicht')
    expect(trail[17]?.text).toContain('Zertifikat erteilt')
    expect(trail.map((entry) => entry.skipped)).toEqual([
      ...Array<boolean>(4).fill(false),
      ...Array<boolean>(13).fill(true),
      false,
    ])
    expect(page.get('[data-testid="audit-skipped"]').text()).toBe('übersprungen')
  })
})
