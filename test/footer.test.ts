import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'

const sourceUrl =
  'https://vds.de/pruefung-anerkennung/technische-pruefstelle/information-innovation/informationen-news/sprinklerschutzkonzept'

describe('footer', () => {
  it('states the disclaimer and links the source on the landing overlay and in the app, in German', async () => {
    const { page } = mountApp()

    for (const moment of ['landing', 'app']) {
      const footer = page.get('footer')
      expect(footer.text(), moment).toContain('Inoffizielle Demo')
      expect(footer.text(), moment).toContain('fiktiv')
      const link = footer.get('a')
      expect(link.attributes('href'), moment).toBe(sourceUrl)
      expect(link.text(), moment).toContain('SSI Flexi Shuttle')
      if (moment === 'landing') await page.get('[data-testid="start-demo"]').trigger('click')
    }
  })

  it('states the disclaimer in English with ?lang=en', () => {
    const { page } = mountApp({ lang: 'en' })

    const footer = page.get('footer')
    expect(footer.text()).toContain('Unofficial demo')
    expect(footer.text()).toContain('fictional')
    expect(footer.get('a').attributes('href')).toBe(sourceUrl)
  })
})
