import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { de } from '../src/i18n/dictionary'
import type { FakeClock } from './support/fakeClock'
import { mountApp } from './support/mountApp'
import { addCatalogNode, next, openDocument, openTab, settle, startDemo } from './support/story'

const textAttributes = ['title', 'aria-label', 'placeholder'] as const
const dictionaryKeys = Object.keys(de)

/** Every visible text of the page: each leaf element's text and its text attributes, in document order. */
function visibleTexts(page: VueWrapper): string[] {
  const texts: string[] = []
  for (const element of page.element.parentElement!.querySelectorAll('*')) {
    if (element.children.length === 0) texts.push(element.textContent?.trim() ?? '')
    for (const attribute of textAttributes) {
      if (element.hasAttribute(attribute)) texts.push(element.getAttribute(attribute)!.trim())
    }
  }
  return texts
}

/** A text that is not really there: missing, an unfilled placeholder or a raw dictionary key. */
function looksMissing(text: string): boolean {
  return /\bundefined\b|\bnull\b|\{\w+\}/.test(text) || dictionaryKeys.includes(text)
}

/**
 * Reads the page in German and in English and checks that every text shown in one
 * language is shown in the other, and that neither shows a missing text. Leaves the page in German.
 */
async function expectBothLanguagesComplete(page: VueWrapper, where: string): Promise<void> {
  const german = visibleTexts(page)
  await page.get('[data-testid="lang-en"]').trigger('click')
  await settle()
  const english = visibleTexts(page)
  await page.get('[data-testid="lang-de"]').trigger('click')
  await settle()

  expect(english.length, `${where}: same elements in both languages`).toBe(german.length)
  german.forEach((text, i) => {
    const pair = `${where}: "${text}" / "${english[i]}"`
    expect(text === '', `${pair}: shown in only one language`).toBe(english[i] === '')
    expect(looksMissing(text) || looksMissing(english[i]!), `${pair}: missing text`).toBe(false)
  })
}

async function revealDrawingCheck(clock: FakeClock): Promise<void> {
  clock.advance(10_000)
  await flushPromises()
}

describe('No missing texts', () => {
  it('a full click-through from Start to the closing screen shows every text in German and in English', async () => {
    const { page, clock } = mountApp()
    await expectBothLanguagesComplete(page, 'landing overlay')

    await startDemo(page)
    await addCatalogNode(page, 'order->submitDrawing', 'sendMail')
    await addCatalogNode(page, 'submitDrawing->drawingCheck', 'waitDeadline')
    for (let stop = 1; ; stop++) {
      for (const tab of ['tasks', 'drawing', 'timeline', 'documents'] as const) {
        await openTab(page, tab)
        await revealDrawingCheck(clock)
        await expectBothLanguagesComplete(page, `stop ${stop}, ${tab} tab`)
      }
      if (isLastStop(page)) break
      if (stop > 40) throw new Error('the click-through never reached the last stop')
      await next(page)
    }

    await openTab(page, 'documents')
    for (const document of ['orderConfirmation', 'planAndOffer', 'testReport', 'certificate']) {
      await openDocument(page, document)
      await expectBothLanguagesComplete(page, `${document} preview`)
    }

    await next(page)
    expect(page.find('[data-testid="closing-screen"]').exists()).toBe(true)
    await expectBothLanguagesComplete(page, 'closing screen')
  }, 30_000)
})

function isLastStop(page: VueWrapper): boolean {
  const entries = page.get('[data-testid="step-indicator"]').findAll('[data-step]')
  return entries.at(-1)?.attributes('data-status') === 'current'
}
