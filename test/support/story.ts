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

/** The "step N of 17" counter, as N (on a Catalog Node stop, the script step before it). */
export function currentStep(page: Page): number {
  return Number(page.get('[data-testid="step-counter"]').attributes('data-step'))
}

export async function settle(): Promise<void> {
  await nextTick()
}

/** Clicks the step indicator's entry for script step `n` (1-based; Catalog Node stops are not numbered). */
export async function jumpTo(page: Page, n: number): Promise<void> {
  await page.get(`[data-testid="step-indicator"] [data-step="${n}"]`).trigger('click')
}

/** Each step indicator entry's status, in order: done, current or upcoming. */
export function stepStatuses(page: Page): string[] {
  return page
    .get('[data-testid="step-indicator"]')
    .findAll('[data-step]')
    .map((entry) => entry.attributes('data-status') ?? '')
}

/** The step indicator's unnumbered Catalog Node entries, in order, with their title and status. */
export function catalogEntries(page: Page): { title: string; status: string }[] {
  return page
    .get('[data-testid="step-indicator"]')
    .findAll('[data-catalog-stop]')
    .map((entry) => ({ title: entry.attributes('title') ?? '', status: entry.attributes('data-status') ?? '' }))
}

/** Clicks the step indicator's `index`th (0-based) unnumbered Catalog Node entry. */
export async function jumpToCatalogStop(page: Page, index: number): Promise<void> {
  const entry = page.get('[data-testid="step-indicator"]').findAll('[data-catalog-stop]')[index]
  if (!entry) throw new Error(`No Catalog Node entry ${index} in the step indicator`)
  await entry.trigger('click')
}

/** Opens a project panel tab. */
export async function openTab(page: Page, tab: 'tasks' | 'timeline' | 'drawing' | 'documents'): Promise<void> {
  await page.get(`[data-testid="tab-${tab}"]`).trigger('click')
}

/** The Tasks tab's rows, as their visible text. */
export function taskRows(page: Page): string[] {
  return page.findAll('[data-testid="task"]').map((row) => row.text())
}

export interface TimelineRow {
  text: string
  skipped: boolean
}

/** The Timeline tab's entries in order, with whether each is marked skipped. */
export function timelineRows(page: Page): TimelineRow[] {
  return page.findAll('[data-testid="timeline-entry"]').map((row) => ({
    text: row.get('[data-testid="timeline-step"]').text(),
    skipped: row.find('[data-testid="timeline-skipped"]').exists(),
  }))
}

/** The Workflow canvas's nodes in Scenario order, with their visible label and status. */
export function workflowNodes(page: Page): { id: string; label: string; status: string }[] {
  return page.findAll('[data-testid="workflow-node"]').map((node) => ({
    id: node.attributes('data-node-id') ?? '',
    label: node.get('[data-testid="workflow-node-label"]').text(),
    status: node.attributes('data-status') ?? '',
  }))
}

/** The Workflow canvas's connections, as `source→target`, with whether the project has taken each. */
export function workflowConnections(page: Page): { id: string; between: string; taken: boolean }[] {
  return page.findAll('[data-testid="workflow-connection"]').map((connection) => ({
    id: connection.attributes('data-connection-id') ?? '',
    between: `${connection.attributes('data-source')}→${connection.attributes('data-target')}`,
    taken: connection.attributes('data-taken') === 'true',
  }))
}

/** Clicks the "+" on a connection, opening the Node Catalog for it. */
export async function openCatalog(page: Page, connectionId: string): Promise<void> {
  await settle()
  await page.get(`[data-testid="connection-add"][data-connection-id="${connectionId}"]`).trigger('click')
}

/** The open Node Catalog's entries, as shown: icon, name and description. */
export function catalogMenuTypes(page: Page): { type: string; icon: string; name: string; description: string }[] {
  return page.get('[data-testid="catalog-menu"]').findAll('[data-testid="catalog-type"]').map((entry) => ({
    type: entry.attributes('data-type') ?? '',
    icon: entry.get('[data-testid="catalog-type-icon"]').text(),
    name: entry.get('[data-testid="catalog-type-name"]').text(),
    description: entry.get('[data-testid="catalog-type-description"]').text(),
  }))
}

/** Adds a Catalog Node of `type` with the "+" on a connection; returns the new node's id. */
export async function addCatalogNode(page: Page, connectionId: string, type: string): Promise<string> {
  const before = new Set(workflowNodes(page).map((node) => node.id))
  await openCatalog(page, connectionId)
  await page.get(`[data-testid="catalog-menu"] [data-testid="catalog-type"][data-type="${type}"]`).trigger('click')
  await settle()
  const added = workflowNodes(page).find((node) => !before.has(node.id))
  if (!added) throw new Error(`No Catalog Node appeared on '${connectionId}'`)
  return added.id
}

/** Clicks a Catalog Node's delete button. */
export async function deleteCatalogNode(page: Page, id: string): Promise<void> {
  await page.get(`[data-testid="workflow-node"][data-node-id="${id}"] [data-testid="catalog-node-delete"]`).trigger('click')
  await settle()
}

/** The Documents tab's entries in order, as their visible text. */
export function documentRows(page: Page): string[] {
  return page.findAll('[data-testid="document"]').map((row) => row.text())
}

/** Opens a document's preview from the Documents tab. */
export async function openDocument(page: Page, documentId: string): Promise<void> {
  await page.get(`[data-testid="document-open"][data-document="${documentId}"]`).trigger('click')
}

/** The open document preview's visible text. */
export function documentPreview(page: Page): string {
  return page.get('[data-testid="document-preview"]').text()
}

export async function closeDocument(page: Page): Promise<void> {
  await page.get('[data-testid="document-close"]').trigger('click')
}

/** The closing screen's figures by name, as their shown value. */
export function closingFigures(page: Page): Record<string, string> {
  return Object.fromEntries(
    page.findAll('[data-testid="figure"]').map((figure) => [
      figure.attributes('data-figure') ?? '',
      figure.get('[data-testid="figure-value"]').text(),
    ]),
  )
}

/** The closing screen's audit trail in order, with whether each entry is marked skipped. */
export function auditTrail(page: Page): TimelineRow[] {
  return page.findAll('[data-testid="audit-entry"]').map((row) => ({
    text: row.text(),
    skipped: row.find('[data-testid="audit-skipped"]').exists(),
  }))
}

/** Opens the catalog drawer beside the canvas. */
export async function openDrawer(page: Page): Promise<void> {
  await settle()
  if (!page.find('[data-testid="catalog-drawer"]').exists()) await page.get('[data-testid="catalog-drawer-toggle"]').trigger('click')
}

/** Starts dragging a Catalog Node type out of the open catalog drawer. */
export async function startDrawerDrag(page: Page, type: string): Promise<void> {
  await page.get(`[data-testid="catalog-drawer"] [data-testid="drawer-type"][data-type="${type}"]`).trigger('dragstart')
}

/** Drags a Catalog Node type from the catalog drawer and drops it on `target` (a selector). */
export async function dropFromDrawer(page: Page, type: string, target: string): Promise<void> {
  await openDrawer(page)
  await startDrawerDrag(page, type)
  await page.get(target).trigger('dragover')
  await page.get(target).trigger('drop')
  await page.get(`[data-testid="catalog-drawer"] [data-testid="drawer-type"][data-type="${type}"]`).trigger('dragend')
  await settle()
}

/** Selector of a connection on the canvas. */
export function connectionSelector(connectionId: string): string {
  return `[data-testid="workflow-connection"][data-connection-id="${connectionId}"]`
}

/** Clicks a Workflow node, selecting it. */
export async function selectNode(page: Page, id: string): Promise<void> {
  await page.get(`[data-testid="workflow-node"][data-node-id="${id}"]`).trigger('click')
  await settle()
}

/** Clicks the empty canvas, deselecting every node. */
export async function clickCanvas(page: Page): Promise<void> {
  await page.get('.vue-flow__pane').trigger('click')
  await settle()
}

/** The open Catalog Node side panel's inputs, by their visible label, with their values; null if it is closed. */
export function nodePanel(page: Page): { label: string; value: string }[] | null {
  const panel = page.find('[data-testid="node-panel"]')
  if (!panel.exists()) return null
  return panel.findAll('[data-testid="node-panel-input"]').map((row) => ({
    label: row.get('[data-testid="node-panel-input-label"]').text(),
    value: (row.get('input').element as HTMLInputElement).value,
  }))
}

/** Types `value` into the open side panel's input with the visible label `label`. */
export async function editNodeField(page: Page, label: string, value: string): Promise<void> {
  const row = page
    .get('[data-testid="node-panel"]')
    .findAll('[data-testid="node-panel-input"]')
    .find((candidate) => candidate.get('[data-testid="node-panel-input-label"]').text() === label)
  if (!row) throw new Error(`The side panel has no field '${label}'`)
  await row.get('input').setValue(value)
  await settle()
}
