import { chainOf, type CatalogNode, type InsertAt } from '../catalog/catalogNodes'
import { isSilent } from '../catalog/nodeCatalog'
import type { PlaybackStep, ProjectState } from '../playback/playback'
import type { Localized, Position, Scenario } from '../scenario/types'

/**
 * The Workflow as a graph, built from the Scenario: what the canvas draws.
 * Pure data; the canvas maps it onto Vue Flow.
 */

/** A Process Node: one Phase, or one node of the subflow inside its Phase. */
export interface ProcessNode {
  readonly kind: 'process'
  readonly id: string
  readonly name: Localized
  /** The Phase whose node frames this one; set on subflow nodes. */
  readonly parentId?: string
  /** Set on the Phase that frames the subflow: its node's size. */
  readonly frame?: { readonly width: number; readonly height: number }
}

/** A Catalog Node the presenter added, drawn on the connection it sits on. */
export interface CatalogWorkflowNode {
  readonly kind: 'catalog'
  readonly id: string
  readonly node: CatalogNode
  /** Set when both ends of its connection sit inside the same Phase's frame. */
  readonly parentId?: string
}

export type WorkflowNode = ProcessNode | CatalogWorkflowNode

/** A connection between two nodes, which the project crosses when it moves from one to the other. */
export interface Connection {
  /**
   * `<source>-><target>`, or the Scenario's id for the loop edge. Stable for the
   * page's lifetime. A segment of a Scenario connection carrying Catalog Nodes
   * is `<scenario connection id>#<index>`.
   */
  readonly id: string
  readonly source: string
  readonly target: string
  /** The subflow's loop edge back to its first node (or a segment of it). */
  readonly loop: boolean
  /** Where a Catalog Node dropped on this connection goes: its Scenario connection and place in the chain. */
  readonly insertAt: InsertAt
}

export interface Workflow {
  /** Parents before their children, otherwise in Scenario order. */
  readonly nodes: readonly WorkflowNode[]
  readonly connections: readonly Connection[]
}

/** The id of the (non-loop) connection from `source` to `target`. */
export function connectionId(source: string, target: string): string {
  return `${source}->${target}`
}

const connect = (source: string, target: string): ScenarioConnection => ({ id: connectionId(source, target), source, target, loop: false })

type ScenarioConnection = Omit<Connection, 'insertAt'>

/** Where every node stands: top-left corner, relative to its parent if it has one. */
export type Layout = Readonly<Record<string, Position>>

/**
 * The Workflow drawn from the Scenario and the presenter's Catalog Nodes: each
 * Catalog Node replaces its connection by segments through it.
 */
export function buildWorkflow(scenario: Scenario, catalogNodes: readonly CatalogNode[] = []): Workflow {
  const { subflow } = scenario
  const processNodes = scenario.phases.flatMap((phase): ProcessNode[] => {
    const node: ProcessNode = { kind: 'process', id: phase.id, name: phase.name }
    if (phase.id !== subflow.phaseId) return [node]
    return [
      { ...node, frame: subflow.size },
      ...subflow.nodes.map((child): ProcessNode => ({ kind: 'process', id: child.id, name: child.name, parentId: phase.id })),
    ]
  })

  // Each Phase connects to the next; the subflow is entered at its first node and left from `exitFrom`.
  const entry = (phaseId: string) => (phaseId === subflow.phaseId ? subflow.nodes[0]!.id : phaseId)
  const exit = (phaseId: string) => (phaseId === subflow.phaseId ? subflow.exitFrom : phaseId)
  const phaseIds = scenario.phases.map((phase) => phase.id)
  const scenarioConnections: ScenarioConnection[] = phaseIds.slice(1).map((phaseId, index) => connect(exit(phaseIds[index]!), entry(phaseId)))
  const subflowIds = subflow.nodes.map((node) => node.id)
  scenarioConnections.push(
    ...subflowIds.slice(1).map((id, index) => connect(subflowIds[index]!, id)),
    { id: subflow.loopEdge.id, source: subflow.loopEdge.from, target: subflow.loopEdge.to, loop: true },
  )

  const parentOf = (id: string) => processNodes.find((node) => node.id === id)?.parentId
  const catalogWorkflowNodes: CatalogWorkflowNode[] = []
  const connections = scenarioConnections.flatMap((connection): Connection[] => {
    const chain = chainOf(catalogNodes, connection.id)
    if (chain.length === 0) return [{ ...connection, insertAt: { connectionId: connection.id, index: 0 } }]
    const parentId = parentOf(connection.source) === parentOf(connection.target) ? parentOf(connection.source) : undefined
    catalogWorkflowNodes.push(...chain.map((node): CatalogWorkflowNode => ({ kind: 'catalog', id: node.id, node, parentId })))
    const stops = [connection.source, ...chain.map((node) => node.id), connection.target]
    return stops.slice(1).map((target, index) => ({
      id: `${connection.id}#${index}`,
      source: stops[index]!,
      target,
      loop: connection.loop,
      insertAt: { connectionId: connection.id, index },
    }))
  })
  return { nodes: [...processNodes, ...catalogWorkflowNodes], connections }
}

/** The layout the Scenario starts the canvas with. */
export function initialLayout(scenario: Scenario): Layout {
  return Object.fromEntries(
    [...scenario.phases, ...scenario.subflow.nodes].map((node) => [node.id, node.position]),
  )
}

/** Where a node stands relative to the project's current step. */
export type NodeStatus = 'done' | 'active' | 'upcoming'

/** What a Process Node's view shows. */
export interface ProcessNodeData {
  readonly node: ProcessNode
  readonly status: NodeStatus
}

/** What a Catalog Node's view shows. */
export interface CatalogNodeData {
  readonly node: CatalogNode
  readonly status: NodeStatus
}

/** What a connection's view shows. */
export interface ConnectionData {
  readonly connection: Connection
  readonly taken: boolean
  /** A Catalog Node type is being dragged from the catalog drawer, so this connection accepts a drop. */
  readonly dropTarget?: boolean
}

/** The innermost node a step stands on: its Catalog Node, its subflow node, or else its Phase. */
export function nodeOfStep(playbackStep: PlaybackStep): string {
  if (playbackStep.kind === 'catalog') return playbackStep.node.id
  return playbackStep.step.subflowNodeId ?? playbackStep.step.phaseId
}

/** The node a step stands on, and the Phase framing it, if any. */
function nodesOfStep(playbackStep: PlaybackStep): string[] {
  const node = nodeOfStep(playbackStep)
  if (playbackStep.kind === 'catalog' || node === playbackStep.step.phaseId) return [node]
  return [node, playbackStep.step.phaseId]
}

/** The connection the project crosses going from node `from` to node `to`; none if it stays put. */
export function connectionBetween(workflow: Workflow, from: string, to: string): Connection | undefined {
  if (from === to) return undefined
  const connection = workflow.connections.find((candidate) => candidate.source === from && candidate.target === to)
  if (!connection) throw new Error(`The Workflow has no connection from '${from}' to '${to}'`)
  return connection
}

/**
 * The way from node `from` to node `to` when the project moves between them:
 * the connections crossed and the Catalog Nodes passed through without a stop
 * (silent ones, and ones added behind the presenter). Empty if it stays put.
 */
function route(workflow: Workflow, from: string, to: string): { connections: Connection[]; through: CatalogWorkflowNode[] } {
  if (from === to) return { connections: [], through: [] }
  const catalogNode = (id: string) => workflow.nodes.find((node): node is CatalogWorkflowNode => node.kind === 'catalog' && node.id === id)
  for (const first of workflow.connections.filter((connection) => connection.source === from)) {
    const connections = [first]
    const through: CatalogWorkflowNode[] = []
    let last = first
    for (let passed = catalogNode(last.target); passed && last.target !== to; passed = catalogNode(last.target)) {
      through.push(passed)
      last = workflow.connections.find((connection) => connection.source === passed!.id)!
      connections.push(last)
    }
    if (last.target === to) return { connections, through }
  }
  throw new Error(`The Workflow has no way from '${from}' to '${to}'`)
}

/** Each consecutive pair of nodes the project has stood on, up to the current step. */
function routesTaken(workflow: Workflow, state: ProjectState) {
  const path = state.timeline.map(({ playbackStep }) => nodeOfStep(playbackStep))
  return path.slice(1).map((to, index) => route(workflow, path[index]!, to))
}

/** Ids of every connection the project has crossed up to the current step. */
export function takenConnections(workflow: Workflow, state: ProjectState): Set<string> {
  return new Set(routesTaken(workflow, state).flatMap(({ connections }) => connections.map((connection) => connection.id)))
}

/**
 * Every node's status at the current step: active where the project stands,
 * done where it has been, upcoming elsewhere. A node visited on an earlier pass
 * of the loop stays done; a silent Catalog Node (script) is done once passed.
 */
export function nodeStatuses(workflow: Workflow, state: ProjectState): Record<string, NodeStatus> {
  const active = new Set(nodesOfStep(state.current))
  const reached = new Set(state.timeline.flatMap(({ playbackStep }) => nodesOfStep(playbackStep)))
  for (const { through } of routesTaken(workflow, state)) {
    for (const passed of through) if (isSilent(passed.node.type)) reached.add(passed.id)
  }
  return Object.fromEntries(
    workflow.nodes.map(({ id }) => [id, active.has(id) ? 'active' : reached.has(id) ? 'done' : 'upcoming']),
  )
}

/** Size of a Process Node that frames nothing, in canvas pixels. */
export const processNodeSize = { width: 170, height: 56 } as const

/** Size of a Catalog Node, in canvas pixels. */
export const catalogNodeSize = { width: 160, height: 44 } as const

/** A node's size on the canvas. */
export function nodeSize(node: WorkflowNode): { readonly width: number; readonly height: number } {
  if (node.kind === 'catalog') return catalogNodeSize
  return node.frame ?? processNodeSize
}

export type Side = 'top' | 'right' | 'bottom' | 'left'

/**
 * Which sides of its two nodes a connection leaves and enters by, so that it
 * runs the short way between them in the current layout.
 */
export function connectionSides(workflow: Workflow, layout: Layout, connection: Connection): { source: Side; target: Side } {
  const centre = (id: string) => {
    const node = workflow.nodes.find((candidate) => candidate.id === id)
    if (!node) throw new Error(`The Workflow has no node '${id}'`)
    const { x, y } = absolutePosition(workflow, layout, node)
    const size = nodeSize(node)
    return { x: x + size.width / 2, y: y + size.height / 2 }
  }
  const from = centre(connection.source)
  const to = centre(connection.target)
  const dx = to.x - from.x
  const dy = to.y - from.y
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? { source: 'right', target: 'left' } : { source: 'left', target: 'right' }
  return dy >= 0 ? { source: 'bottom', target: 'top' } : { source: 'top', target: 'bottom' }
}

function absolutePosition(workflow: Workflow, layout: Layout, node: WorkflowNode): Position {
  const own = layout[node.id]
  if (!own) throw new Error(`The layout has no position for '${node.id}'`)
  const parent = node.parentId ? workflow.nodes.find((candidate) => candidate.id === node.parentId) : undefined
  if (!parent) return own
  const origin = absolutePosition(workflow, layout, parent)
  return { x: origin.x + own.x, y: origin.y + own.y }
}

/**
 * Where a newly inserted Catalog Node starts (relative to its parent): halfway
 * between its two neighbours if it fits in the gap between them, or else beside
 * that gap, so it covers neither. Beside the gap it moves along to sit beside one
 * of its neighbours instead if it would cover another node there.
 */
export function insertionPosition(workflow: Workflow, layout: Layout, id: string): Position {
  const node = workflow.nodes.find((candidate) => candidate.id === id)
  const incoming = workflow.connections.find((connection) => connection.target === id)
  const outgoing = workflow.connections.find((connection) => connection.source === id)
  if (!node || !incoming || !outgoing) throw new Error(`'${id}' is not wired into the Workflow`)
  const box = (neighbour: WorkflowNode) => {
    const { x, y } = absolutePosition(workflow, layout, neighbour)
    const { width, height } = nodeSize(neighbour)
    return { x: x + width / 2, y: y + height / 2, width, height }
  }
  const nodeById = (nodeId: string) => workflow.nodes.find((candidate) => candidate.id === nodeId)!
  const from = box(nodeById(incoming.source))
  const to = box(nodeById(outgoing.target))
  const { width, height } = catalogNodeSize
  const centre = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }
  let alternatives: Position[] = []
  if (Math.abs(to.x - from.x) >= Math.abs(to.y - from.y)) {
    const gap = Math.abs(to.x - from.x) - (from.width + to.width) / 2
    if (gap < width + insertionMargin) {
      centre.y = Math.max(from.y + from.height / 2, to.y + to.height / 2) + height / 2 + insertionMargin
      const y = centre.y + besideNeighbourMargin - insertionMargin
      alternatives = [{ x: from.x, y }, { x: to.x, y }]
    }
  } else {
    const gap = Math.abs(to.y - from.y) - (from.height + to.height) / 2
    if (gap < height + insertionMargin) {
      centre.x = Math.max(from.x + from.width / 2, to.x + to.width / 2) + width / 2 + insertionMargin
      const x = centre.x + besideNeighbourMargin - insertionMargin
      alternatives = [{ x, y: from.y }, { x, y: to.y }]
    }
  }
  // Every other node is in the way, and so is a frame unless the new node sits inside it.
  const obstacles = workflow.nodes.filter((other) => other.id !== id && other.id !== node.parentId).map(box)
  const isFree = (at: Position) =>
    obstacles.every(
      (other) => Math.abs(other.x - at.x) * 2 >= other.width + width || Math.abs(other.y - at.y) * 2 >= other.height + height,
    )
  const chosen = [centre, ...alternatives].find(isFree) ?? centre
  const parent = node.parentId ? nodeById(node.parentId) : undefined
  const origin = parent ? absolutePosition(workflow, layout, parent) : { x: 0, y: 0 }
  return { x: chosen.x - width / 2 - origin.x, y: chosen.y - height / 2 - origin.y }
}

/** The space kept between a new Catalog Node and its neighbours, in canvas pixels. */
const insertionMargin = 8
/**
 * The space kept when a new Catalog Node sits straight beside one neighbour: room
 * for the connection between them to run straight instead of doubling back over the node.
 */
const besideNeighbourMargin = 40
