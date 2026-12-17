import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { back, currentStep, jumpTo, narration, next, openTab, reset, startDemo, timelineRows } from './support/story'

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

  it('Next on step 17 stays on step 17 until the closing screen exists, and Back still works', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await next(page, 16)
    expect(currentStep(page)).toBe(17)
    await openTab(page, 'timeline')
    const certificate = narration(page)

    await next(page)

    expect(currentStep(page)).toBe(17)
    expect(narration(page)).toBe(certificate)
    expect(narration(page)).toContain('vier Jahre')
    expect(timelineRows(page)).toHaveLength(17)
    await back(page)
    expect(currentStep(page)).toBe(16)
  })

  it('tells every step in German and in English', async () => {
    const german = mountApp().page
    const english = mountApp({ lang: 'en' }).page
    await startDemo(german)
    await startDemo(english)

    for (let step = 1; step <= 17; step++) {
      expect(narration(german), `step ${step}`).not.toBe('')
      expect(narration(english), `step ${step}`).not.toBe('')
      expect(narration(english), `step ${step}`).not.toBe(narration(german))
      await next(german)
      await next(english)
    }
  })

  it('keeps the position when the language is switched mid-story', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 7)

    await page.get('[data-testid="lang-en"]').trigger('click')

    expect(currentStep(page)).toBe(7)
    expect(narration(page)).toContain('The expert reviews the three proposed Findings')
  })
})
