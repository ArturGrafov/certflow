import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import {
  addCatalogNode,
  catalogMenuTypes,
  connectionSelector,
  dropFromDrawer,
  openCatalog,
  settle,
  startDemo,
  workflowConnections,
  workflowNodes,
} from './support/story'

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

  it('dropping a type on a connection wires it in exactly as "+" does', async () => {
    const viaPlus = mountApp()
    await startDemo(viaPlus.page)
    await settle()
    await addCatalogNode(viaPlus.page, 'order->submitDrawing', 'sendMail')
    await addCatalogNode(viaPlus.page, 'order->submitDrawing#1', 'waitDeadline')
    const expected = { nodes: workflowNodes(viaPlus.page), connections: workflowConnections(viaPlus.page) }
    viaPlus.page.unmount()

    const { page } = mountApp()
    await startDemo(page)
    await dropFromDrawer(page, 'sendMail', connectionSelector('order->submitDrawing'))
    await dropFromDrawer(page, 'waitDeadline', connectionSelector('order->submitDrawing#1'))

    expect(workflowNodes(page)).toEqual(expected.nodes)
    expect(workflowConnections(page)).toEqual(expected.connections)
    expect(workflowConnections(page).map((connection) => connection.between)).toContain('catalog-1→catalog-2')
  })
})
