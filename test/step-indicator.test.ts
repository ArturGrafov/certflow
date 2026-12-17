import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { addCatalogNode, catalogEntries, currentStep, jumpTo, narration, next, settle, startDemo, stepStatuses } from './support/story'

const statuses = (done: number, total = 17) => [
  ...Array<string>(done).fill('done'),
  'current',
  ...Array<string>(total - done - 1).fill('upcoming'),
]

describe('step indicator', () => {
  it('has one entry per step and shows done, current and upcoming steps', async () => {
    const { page } = mountApp()
    await startDemo(page)
    expect(stepStatuses(page)).toEqual(statuses(0))

    await next(page, 4)

    expect(stepStatuses(page)).toEqual(statuses(4))
    expect(page.get('[data-testid="step-indicator"] [data-step="5"]').attributes('aria-current')).toBe('step')
  })

  it('jumps to a clicked step, landing where Next would have', async () => {
    const byNext = mountApp().page
    await startDemo(byNext)
    await next(byNext, 5)
    const { page } = mountApp()
    await startDemo(page)

    await jumpTo(page, 6)

    expect(currentStep(page)).toBe(6)
    expect(narration(page)).toBe(narration(byNext))
    expect(narration(page)).toContain('drei Befunde')
    expect(stepStatuses(page)).toEqual(statuses(5))
  })

  it('jumps backwards too, and Next carries on from there', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 15)

    await jumpTo(page, 2)
    await next(page)

    expect(currentStep(page)).toBe(3)
    expect(stepStatuses(page)).toEqual(statuses(2))
  })

  it('keeps the script steps numbered 1 to 17 with Catalog Node stops as unnumbered entries between them', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    await addCatalogNode(page, 'enquiry->preliminaryMeeting', 'sendMail')
    await addCatalogNode(page, 'order->submitDrawing', 'waitDeadline')

    const entries = page.get('[data-testid="step-indicator"]').findAll('button')
    expect(entries.map((entry) => entry.text())).toEqual(['1', '✉', '2', '3', '⏳', ...Array.from({ length: 14 }, (_, i) => String(i + 4))])
    expect(stepStatuses(page)).toEqual(statuses(0))
    expect(page.get('[data-testid="step-counter"]').text()).toContain('1 / 17')

    await next(page)
    expect(narration(page)).toContain('Mail an Nordhafen')
    expect(catalogEntries(page).map((entry) => entry.status)).toEqual(['current', 'upcoming'])
    expect(page.get('[data-testid="step-counter"]').text()).toContain('/ 17')

    await jumpTo(page, 5)

    expect(currentStep(page)).toBe(5)
    expect(page.get('[data-testid="step-counter"]').text()).toContain('5 / 17')
    expect(narration(page)).toContain('Zeichnungsprüfung')
    expect(stepStatuses(page)).toEqual(statuses(4))
    expect(catalogEntries(page).map((entry) => entry.status)).toEqual(['done', 'done'])
  })
})
