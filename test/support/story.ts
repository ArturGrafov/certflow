import type { VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'

type Page = VueWrapper

/** Clicks Start demo on the landing overlay. */
export async function startDemo(page: Page): Promise<void> {
  await page.get('[data-testid="start-demo"]').trigger('click')
}

/** Clicks Next `times` times. */
export async function next(page: Page, times = 1): Promise<void> {
  for (let i = 0; i < times; i++) await page.get('[data-testid="next"]').trigger('click')
}

export async function back(page: Page): Promise<void> {
  await page.get('[data-testid="back"]').trigger('click')
}

export async function reset(page: Page): Promise<void> {
  await page.get('[data-testid="reset"]').trigger('click')
}

/** The narration panel's text for the current step. */
export function narration(page: Page): string {
  return page.get('[data-testid="narration-text"]').text()
}

/** The "step N of 17" counter, as N. */
export function currentStep(page: Page): number {
  return Number(page.get('[data-testid="step-counter"]').attributes('data-step'))
}

export async function settle(): Promise<void> {
  await nextTick()
}
