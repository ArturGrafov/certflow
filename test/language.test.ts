import { describe, expect, it } from 'vitest'
import { mountApp, urlLang } from './support/mountApp'

async function startDemo(page: ReturnType<typeof mountApp>['page']) {
  await page.get('[data-testid="start-demo"]').trigger('click')
}

describe('language', () => {
  it('opens in German when the URL names no language', () => {
    const { page } = mountApp()

    expect(page.get('[data-testid="start-demo"]').text()).toBe('Demo starten')
    expect(page.get('[data-testid="lang-de"]').attributes('aria-pressed')).toBe('true')
    expect(urlLang()).toBeNull()
  })

  it('opens in English with ?lang=en', () => {
    const { page } = mountApp({ lang: 'en' })

    expect(page.get('[data-testid="start-demo"]').text()).toBe('Start demo')
    expect(page.get('[data-testid="lang-en"]').attributes('aria-pressed')).toBe('true')
  })

  it('switches the landing overlay to English and writes lang=en to the URL', async () => {
    const english = mountApp({ lang: 'en' }).page.text()
    const { page } = mountApp()

    await page.get('[data-testid="lang-en"]').trigger('click')

    expect(page.text()).toBe(english)
    expect(page.text()).toContain('What CertFlow changes')
    expect(urlLang()).toBe('en')
  })

  it('switches the app layout back to German and writes lang=de to the URL', async () => {
    const german = mountApp({ lang: 'de' }).page
    await startDemo(german)
    const germanText = german.text()
    const { page } = mountApp({ lang: 'en' })
    await startDemo(page)
    expect(page.text()).not.toBe(germanText)

    await page.get('[data-testid="lang-de"]').trigger('click')

    expect(page.text()).toBe(germanText)
    expect(page.text()).toContain('Was gerade passiert ist')
    expect(urlLang()).toBe('de')
  })
})
