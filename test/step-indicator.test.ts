import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { currentStep, jumpTo, narration, next, startDemo, stepStatuses } from './support/story'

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
})
