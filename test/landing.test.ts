import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'

describe('landing overlay', () => {
  it('opens on the landing overlay, and Start demo reveals the three-area layout', async () => {
    const { page } = mountApp()

    const landing = page.get('[data-testid="landing"]')
    expect(landing.get('h1').text()).toBe('CertFlow')
    expect(landing.findAll('li')).toHaveLength(3)
    expect(page.find('[data-testid="canvas-area"]').exists()).toBe(false)

    await page.get('[data-testid="start-demo"]').trigger('click')

    expect(page.find('[data-testid="landing"]').exists()).toBe(false)
    expect(page.find('[data-testid="canvas-area"]').exists()).toBe(true)
    expect(page.find('[data-testid="narration-panel"]').exists()).toBe(true)
    expect(page.find('[data-testid="project-panel"]').exists()).toBe(true)
  })
})
