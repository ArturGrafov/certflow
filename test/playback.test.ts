import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { back, currentStep, narration, next, reset, startDemo } from './support/story'

describe('playback', () => {
  it('opens on step 1 after Start demo, and each Next advances exactly one step', async () => {
    const { page } = mountApp()
    await startDemo(page)

    expect(currentStep(page)).toBe(1)
    expect(narration(page)).toContain('Nordhafen Intralogistik GmbH')
    expect(narration(page)).toContain('FlexStore Shuttle')

    await next(page)

    expect(currentStep(page)).toBe(2)
    expect(narration(page)).toContain('Vorgespräch')
    expect(narration(page)).toContain('Brandt & Partner Ingenieure')
    expect(page.get('[data-testid="narration-panel"]').text()).toContain('Zertifizierungsstelle')
  })

  it('Back undoes exactly one step', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await next(page, 3)
    expect(currentStep(page)).toBe(4)

    await back(page)

    expect(currentStep(page)).toBe(3)
    expect(narration(page)).toContain('Auftrag')
  })

  it('Back on step 1 stays on step 1, and Next still works after it', async () => {
    const { page } = mountApp()
    await startDemo(page)

    await back(page)

    expect(currentStep(page)).toBe(1)
    expect(narration(page)).toContain('Nordhafen Intralogistik GmbH')
    await next(page)
    expect(currentStep(page)).toBe(2)
  })

  it('Reset returns to step 1 from deep in the story', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await next(page, 9)

    await reset(page)

    expect(currentStep(page)).toBe(1)
    expect(narration(page)).toContain('fragt die Zertifizierung')
  })
})
