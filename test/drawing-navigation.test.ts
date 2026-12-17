import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { back, jumpTo, next, openTab, startDemo } from './support/story'

type Page = ReturnType<typeof mountApp>['page']

const loading = (page: Page) => page.find('[data-testid="drawing-check-loading"]').exists()
const checkStatus = (page: Page) => page.get('[data-testid="drawing-check-status"]').text()
const shownRevision = (page: Page) => page.get('[data-testid="drawing-revision"]').text()
const markerCount = (page: Page) => page.findAll('[data-testid="finding-marker"]').length
const findingStatuses = (page: Page) => page.findAll('[data-testid="finding-status"]').map((status) => status.text())

describe('Drawing tab under Back and jumps', () => {
  it('jumping out of a running check stops the animation and ignores its late result', async () => {
    const { page, clock } = mountApp()
    await startDemo(page)
    await jumpTo(page, 5)
    expect(loading(page)).toBe(true)

    await jumpTo(page, 7)
    clock.advance(10_000)
    await flushPromises()

    expect(loading(page)).toBe(false)
    expect(findingStatuses(page)).toEqual(Array(3).fill('vom Sachverständigen bestätigt'))
  })

  it('Back from the proposed Findings into the check step runs the check again', async () => {
    const { page, clock } = mountApp()
    await startDemo(page)
    await jumpTo(page, 6)
    await openTab(page, 'drawing')
    expect(markerCount(page)).toBe(3)

    await back(page)

    expect(loading(page)).toBe(true)
    expect(markerCount(page)).toBe(0)

    clock.advance(10_000)
    await flushPromises()

    expect(checkStatus(page)).toBe('Prüfung abgeschlossen')
    expect(markerCount(page)).toBe(0)
    await next(page)
    expect(markerCount(page)).toBe(3)
    expect(findingStatuses(page)).toEqual(Array(3).fill('vorgeschlagen (KI)'))
  })

  it('Back from the check step to the submission shows Revision A unchecked, without markers', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 5)

    await back(page)

    expect(loading(page)).toBe(false)
    expect(shownRevision(page)).toBe('A')
    expect(markerCount(page)).toBe(0)
    expect(checkStatus(page)).toBe('Noch nicht geprüft')
  })

  it('Back from Revision B\'s check shows B submitted but unchecked, with A still a click away', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 10)

    await back(page)

    expect(loading(page)).toBe(false)
    expect(shownRevision(page)).toBe('B')
    expect(checkStatus(page)).toBe('Noch nicht geprüft')
    expect(page.find('[data-testid="revision-switch"]').exists()).toBe(true)
  })

  it('jumping back before any submission empties the Drawing tab, and Next runs the story into it again', async () => {
    const { page, clock } = mountApp()
    await startDemo(page)
    await jumpTo(page, 11)
    await openTab(page, 'drawing')

    await jumpTo(page, 2)

    expect(page.find('[data-testid="drawing-sheet"]').exists()).toBe(false)

    await next(page, 3)
    clock.advance(10_000)
    await flushPromises()

    expect(shownRevision(page)).toBe('A')
    expect(checkStatus(page)).toBe('Prüfung abgeschlossen')
    await next(page)
    expect(checkStatus(page)).toContain('3 Befunde vorgeschlagen')
  })
})
