import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { currentStep, narration, next, startDemo } from './support/story'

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
})
