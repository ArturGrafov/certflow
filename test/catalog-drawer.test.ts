import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { catalogMenuTypes, openCatalog, settle, startDemo } from './support/story'

describe('Catalog drawer', () => {
  it('lists the same Catalog Node types as the "+" menu, and closes again', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    expect(page.find('[data-testid="catalog-drawer"]').exists()).toBe(false)

    await page.get('[data-testid="catalog-drawer-toggle"]').trigger('click')
    const drawer = page.get('[data-testid="catalog-drawer"]')
    const drawerTypes = drawer.findAll('[data-testid="drawer-type"]').map((entry) => ({
      type: entry.attributes('data-type'),
      name: entry.get('[data-testid="catalog-type-name"]').text(),
    }))
    await openCatalog(page, 'order->submitDrawing')
    expect(drawerTypes).toEqual(catalogMenuTypes(page).map(({ type, name }) => ({ type, name })))
    expect(drawerTypes).toHaveLength(11)

    await page.get('[data-testid="catalog-drawer-toggle"]').trigger('click')
    expect(page.find('[data-testid="catalog-drawer"]').exists()).toBe(false)
  })
})
