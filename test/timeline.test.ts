import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { back, jumpTo, next, openTab, reset, startDemo, taskRows, timelineRows } from './support/story'

describe('Timeline tab', () => {
  it('lists every step that happened with its actor and illustrative date', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await openTab(page, 'timeline')
    await next(page, 2)

    const rows = timelineRows(page)
    expect(rows).toHaveLength(3)
    expect(rows[0]?.text).toContain('Anfrage eingegangen')
    expect(rows[0]?.text).toContain('Kunde (Nordhafen Intralogistik GmbH)')
    expect(rows[0]?.text).toContain('02.02.2026')
    expect(rows[1]?.text).toContain('Zertifizierungsstelle')
    expect(rows[1]?.text).toContain('10.02.2026')
    expect(rows.some((row) => row.skipped)).toBe(false)
  })

  it('shows dates in English with ?lang=en', async () => {
    const { page } = mountApp({ lang: 'en' })
    await startDemo(page)
    await openTab(page, 'timeline')

    expect(timelineRows(page)[0]?.text).toContain('2 Feb 2026')
    expect(timelineRows(page)[0]?.text).toContain('Enquiry received')
  })

  it('after a jump, has the same Tasks and Timeline as clicking Next, with jumped-over steps marked skipped', async () => {
    const byNext = mountApp().page
    await startDemo(byNext)
    await next(byNext, 9)
    const { page } = mountApp()
    await startDemo(page)

    await jumpTo(page, 10)

    await openTab(byNext, 'tasks')
    await openTab(page, 'tasks')
    expect(taskRows(page)).toEqual(taskRows(byNext))
    await openTab(byNext, 'timeline')
    await openTab(page, 'timeline')
    expect(timelineRows(page).map((row) => row.text)).toEqual(timelineRows(byNext).map((row) => row.text))
    expect(timelineRows(page).map((row) => row.skipped)).toEqual([false, ...Array<boolean>(8).fill(true), false])
    expect(page.get('[data-testid="timeline-skipped"]').text()).toBe('übersprungen')
  })

  it('stops marking a skipped step once the presenter lands on it, and Reset forgets the skips', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 5)
    await openTab(page, 'timeline')

    await back(page)

    expect(timelineRows(page).map((row) => row.skipped)).toEqual([false, true, true, false])

    await reset(page)
    await next(page, 4)
    await openTab(page, 'timeline')

    expect(timelineRows(page).some((row) => row.skipped)).toBe(false)
  })
})
