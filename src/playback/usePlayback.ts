import { computed, inject, provide, shallowRef, type ComputedRef, type InjectionKey, type Ref } from 'vue'
import * as catalog from '../catalog/catalogNodes'
import type { CatalogNode, CatalogNodeEdit, InsertAt } from '../catalog/catalogNodes'
import type { CatalogNodeTypeId } from '../catalog/nodeCatalog'
import { nordhafen } from '../scenario/nordhafen'
import type { Position, Scenario } from '../scenario/types'
import { buildWorkflow, initialLayout, insertionPosition, type Layout } from '../workflow/workflow'
import * as playback from './playback'

/**
 * The page's single playback, plus the presenter's edits to the Workflow:
 * views read `state` and `layout` and call the operations.
 */
export interface PlaybackApi {
  readonly scenario: Scenario
  readonly state: ComputedRef<playback.ProjectState>
  /** Where the presenter has put the Workflow's nodes; survives Back and jumps. */
  readonly layout: Readonly<Ref<Layout>>
  /** Whether the presenter has gone past the last step, onto the closing screen. */
  readonly ended: Readonly<Ref<boolean>>
  /** One step on; on the last step it opens the closing screen. */
  next(): void
  /** Leaves the closing screen, back on the last step as it was. */
  returnFromEnd(): void
  back(): void
  /** Jumps to the 0-based position in the playback sequence. */
  jumpTo(position: number): void
  /** Back to the first step, with the Scenario's layout and no Catalog Nodes. */
  reset(): void
  /** Records where the presenter dropped a node (relative to its parent, if it has one). */
  moveNode(id: string, position: Position): void
  /** The Catalog Nodes the presenter has added; survive Back and jumps. */
  readonly catalogNodes: Readonly<Ref<readonly CatalogNode[]>>
  /**
   * Inserts a new Catalog Node of `type` where `at` says (a connection's
   * `insertAt`), placed between its neighbours; returns its id. The presenter
   * stays on the same step.
   */
  addCatalogNode(type: CatalogNodeTypeId, at: InsertAt): string
  /** Changes a Catalog Node's label or field values. */
  updateCatalogNode(id: string, edit: CatalogNodeEdit): void
  /** Removes a Catalog Node; its neighbours are wired to each other again. */
  removeCatalogNode(id: string): void
}

const playbackKey: InjectionKey<PlaybackApi> = Symbol('Playback')

/** Creates the page's playback on the Scenario's first step. Call once in App's setup. */
export function providePlayback(scenario: Scenario = nordhafen): PlaybackApi {
  const current = shallowRef(playback.start(playback.buildSequence(scenario)))
  const layout = shallowRef(initialLayout(scenario))
  const catalogNodes = shallowRef<readonly CatalogNode[]>([])
  const ended = shallowRef(false)
  let added = 0
  const setCatalogNodes = (nodes: readonly CatalogNode[]) => {
    catalogNodes.value = nodes
    current.value = playback.withSequence(current.value, playback.buildSequence(scenario, nodes))
  }
  const api: PlaybackApi = {
    scenario,
    state: computed(() => playback.derive(scenario, current.value)),
    ended,
    next() {
      if (current.value.position === current.value.sequence.length - 1) ended.value = true
      else current.value = playback.next(current.value)
    },
    returnFromEnd: () => (ended.value = false),
    back: () => (current.value = playback.back(current.value)),
    jumpTo: (position) => (current.value = playback.jumpTo(current.value, position)),
    layout,
    reset() {
      ended.value = false
      catalogNodes.value = []
      current.value = playback.start(playback.buildSequence(scenario))
      layout.value = initialLayout(scenario)
    },
    moveNode(id, position) {
      layout.value = { ...layout.value, [id]: { x: position.x, y: position.y } }
    },
    catalogNodes,
    addCatalogNode(type, at) {
      const id = `catalog-${++added}`
      const nodes = catalog.insertCatalogNode(catalogNodes.value, { id, type, connectionId: at.connectionId, values: {} }, at)
      layout.value = { ...layout.value, [id]: insertionPosition(buildWorkflow(scenario, nodes), layout.value, id) }
      setCatalogNodes(nodes)
      return id
    },
    updateCatalogNode(id, edit) {
      setCatalogNodes(catalog.updateCatalogNode(catalogNodes.value, id, edit))
    },
    removeCatalogNode(id) {
      setCatalogNodes(catalog.removeCatalogNode(catalogNodes.value, id))
      layout.value = Object.fromEntries(Object.entries(layout.value).filter(([nodeId]) => nodeId !== id))
    },
  }
  provide(playbackKey, api)
  return api
}

export function usePlayback(): PlaybackApi {
  const api = inject(playbackKey)
  if (!api) throw new Error('Playback not provided; call providePlayback in App')
  return api
}
