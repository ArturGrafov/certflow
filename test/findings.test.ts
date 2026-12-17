import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { back, jumpTo, next, openTab, startDemo } from './support/story'

type Page = ReturnType<typeof mountApp>['page']

const sourceUrl = 'https://vds.de/pruefung-anerkennung/technische-pruefstelle/information-innovation/informationen-news/sprinklerschutzkonzept'

function markers(page: Page) {
  return page.findAll('[data-testid="finding-marker"]').map((marker) => ({
    number: marker.text(),
    x: Number(marker.get('circle').attributes('cx')),
    y: Number(marker.get('circle').attributes('cy')),
    fill: marker.get('circle').attributes('fill'),
  }))
}

const findings = (page: Page) => page.findAll('[data-testid="finding"]')
const findingStatuses = (page: Page) => page.findAll('[data-testid="finding-status"]').map((status) => status.text())
const checkStatus = (page: Page) => page.get('[data-testid="drawing-check-status"]').text()

describe('Findings on Drawing Revision A', () => {
  it('marks exactly three numbered red circles at their places on the drawing', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 6)
    await openTab(page, 'drawing')

    expect(markers(page)).toEqual([
      { number: '1', x: 86, y: 34, fill: '#dc2626' },
      { number: '2', x: 100, y: 64, fill: '#dc2626' },
      { number: '3', x: 230, y: 226, fill: '#dc2626' },
    ])
  })

  it('lists each Finding with its statement, measured against required value and linked source', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 6)
    await openTab(page, 'drawing')

    const list = findings(page)
    expect(list).toHaveLength(3)
    expect(list[0]?.text()).toContain('Abstand der Regalsprinkler zu groß')
    expect(list[0]?.text()).toContain('1,80 m')
    expect(list[0]?.text()).toContain('max. 1,50 m')
    expect(list[1]?.text()).toContain('Keine doppelten Sprinkler an Regalstützen und Quergassen')
    expect(list[2]?.text()).toContain('2 Strangleitungen')
    expect(list[2]?.text()).toContain('3 Strangleitungen')
    for (const finding of list) {
      const source = finding.get('a')
      expect(source.text()).toBe('SSI Flexi Shuttle Sprinklerschutzkonzept (VdS 3115, VdS CEA 4001)')
      expect(source.attributes('href')).toBe(sourceUrl)
    }
  })

  it('reads in English with ?lang=en', async () => {
    const { page } = mountApp({ lang: 'en' })
    await startDemo(page)
    await jumpTo(page, 6)
    await openTab(page, 'drawing')

    expect(findings(page)[0]?.text()).toContain('In-rack sprinkler spacing too large')
    expect(findings(page)[0]?.text()).toContain('1.80 m')
    expect(findings(page)[0]?.get('a').text()).toBe('SSI Flexi Shuttle sprinkler protection concept (VdS 3115, VdS CEA 4001)')
    expect(page.get('[data-testid="drawing-sheet"]').text()).toContain('Wet system')
  })

  it('shows each Finding as proposed before the expert step and confirmed after it', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 6)
    await openTab(page, 'drawing')

    expect(findingStatuses(page)).toEqual(Array(3).fill('vorgeschlagen (KI)'))
    expect(checkStatus(page)).toContain('3 Befunde vorgeschlagen')

    await next(page)

    expect(findingStatuses(page)).toEqual(Array(3).fill('vom Sachverständigen bestätigt'))
    expect(checkStatus(page)).toContain('3 Befunde bestätigt')

    await back(page)

    expect(findingStatuses(page)).toEqual(Array(3).fill('vorgeschlagen (KI)'))
  })
})
