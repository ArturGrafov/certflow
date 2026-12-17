import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { jumpTo, next, startDemo } from './support/story'

type Page = ReturnType<typeof mountApp>['page']

const loading = (page: Page) => page.find('[data-testid="drawing-check-loading"]').exists()
const checkStatus = (page: Page) => page.get('[data-testid="drawing-check-status"]').text()
const selectedTab = (page: Page) => page.get('[role="tab"][aria-selected="true"]').attributes('data-testid')

describe('Drawing Check', () => {
  it('opens the Drawing tab and runs a loading animation over Revision A until the scripted check returns', async () => {
    const { page, clock } = mountApp()
    await startDemo(page)
    await jumpTo(page, 4)
    expect(selectedTab(page)).toBe('tab-tasks')

    await next(page)

    expect(selectedTab(page)).toBe('tab-drawing')
    expect(loading(page)).toBe(true)
    expect(page.get('[data-testid="drawing-check-loading"]').text()).toContain('simuliert')

    clock.advance(10_000)
    await flushPromises()

    expect(loading(page)).toBe(false)
    expect(checkStatus(page)).toBe('Prüfung abgeschlossen')
    expect(page.findAll('[data-testid="finding-marker"]')).toHaveLength(0)
    expect(page.findAll('[data-testid="finding"]')).toHaveLength(0)
  })

  it('shows the 3 proposed Findings from playback only at step 6', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 5)

    await next(page)

    expect(loading(page)).toBe(false)
    expect(checkStatus(page)).toContain('3 Befunde vorgeschlagen')
    expect(page.findAll('[data-testid="finding-marker"]')).toHaveLength(3)
    expect(page.findAll('[data-testid="finding"]')).toHaveLength(3)
  })

  it('says the check has returned in English at step 5', async () => {
    const { page, clock } = mountApp({ lang: 'en' })
    await startDemo(page)
    await jumpTo(page, 5)

    clock.advance(10_000)
    await flushPromises()

    expect(checkStatus(page)).toBe('Check completed')
  })

  it('runs the animation again over Revision B at step 10, then shows the check passed', async () => {
    const { page, clock } = mountApp()
    await startDemo(page)
    await jumpTo(page, 9)

    await next(page)

    expect(selectedTab(page)).toBe('tab-drawing')
    expect(loading(page)).toBe(true)
    expect(page.find('[data-testid="drawing-check-status"]').exists()).toBe(false)

    clock.advance(10_000)
    await flushPromises()

    expect(loading(page)).toBe(false)
    expect(checkStatus(page)).toContain('Prüfung bestanden')
  })

  it('speaks English with ?lang=en', async () => {
    const { page, clock } = mountApp({ lang: 'en' })
    await startDemo(page)
    await jumpTo(page, 10)

    expect(page.get('[data-testid="drawing-check-loading"]').text()).toContain('AI Drawing Check running (simulated)')

    clock.advance(10_000)
    await flushPromises()

    expect(checkStatus(page)).toContain('Check passed')
    expect(page.get('[data-testid="drawing-title-block"]').text()).toContain('Drawing no.')
  })
})
