import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { currentStep, jumpTo, narration, next, openTab, startDemo, taskRows } from './support/story'

const closing = '[data-testid="closing-screen"]'

describe('Closing screen', () => {
  it('opens on Next at the last step, not before', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await next(page, 16)
    expect(currentStep(page)).toBe(17)
    expect(page.find(closing).exists()).toBe(false)

    await next(page)

    expect(page.find(closing).exists()).toBe(true)
    expect(page.find('[data-testid="narration-panel"]').exists()).toBe(false)
  })

  it('Back to app returns to step 17 with the project state intact', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 17)
    await openTab(page, 'tasks')
    const tasks = taskRows(page)
    const story = narration(page)
    await next(page)

    await page.get('[data-testid="back-to-app"]').trigger('click')

    expect(page.find(closing).exists()).toBe(false)
    expect(currentStep(page)).toBe(17)
    expect(narration(page)).toBe(story)
    await openTab(page, 'tasks')
    expect(taskRows(page)).toEqual(tasks)
  })

  it('Restart demo works like Reset: step 1, nothing done, and Next moves on normally', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await jumpTo(page, 17)
    await next(page)

    await page.get('[data-testid="restart-demo"]').trigger('click')

    expect(page.find(closing).exists()).toBe(false)
    expect(currentStep(page)).toBe(1)
    await openTab(page, 'tasks')
    expect(taskRows(page)).toHaveLength(1)
    await next(page)
    expect(currentStep(page)).toBe(2)
    expect(page.find(closing).exists()).toBe(false)
  })
})
