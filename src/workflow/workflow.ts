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

export type WorkflowNode = ProcessNode

/** A connection between two nodes, which the project crosses when it moves from one to the other. */
export interface Connection {
  /** `<source>-><target>`, or the Scenario's id for the loop edge. Stable for the page's lifetime. */
  readonly id: string
  readonly source: string
  readonly target: string
  /** The subflow's loop edge back to its first node. */
  readonly loop: boolean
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

const connect = (source: string, target: string): Connection => ({ id: connectionId(source, target), source, target, loop: false })

/** Where every node stands: top-left corner, relative to its parent if it has one. */
export type Layout = Readonly<Record<string, Position>>

export function buildWorkflow(scenario: Scenario): Workflow {
  const { subflow } = scenario
  const nodes = scenario.phases.flatMap((phase): ProcessNode[] => {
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
  const connections: Connection[] = phaseIds.slice(1).map((phaseId, index) => connect(exit(phaseIds[index]!), entry(phaseId)))
  const subflowIds = subflow.nodes.map((node) => node.id)
  connections.push(
    ...subflowIds.slice(1).map((id, index) => connect(subflowIds[index]!, id)),
    { id: subflow.loopEdge.id, source: subflow.loopEdge.from, target: subflow.loopEdge.to, loop: true },
  )
  return { nodes, connections }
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

/** What a connection's view shows. */
export interface ConnectionData {
  readonly connection: Connection
  readonly taken: boolean
}

/** The innermost node a step stands on: its subflow node, or else its Phase. */
export function nodeOfStep(playbackStep: PlaybackStep): string {
  return playbackStep.step.subflowNodeId ?? playbackStep.step.phaseId
}

/** The node a step stands on, and the Phase framing it, if any. */
function nodesOfStep(playbackStep: PlaybackStep): string[] {
  const node = nodeOfStep(playbackStep)
  return node === playbackStep.step.phaseId ? [node] : [node, playbackStep.step.phaseId]
}

/** The connection the project crosses going from node `from` to node `to`; none if it stays put. */
export function connectionBetween(workflow: Workflow, from: string, to: string): Connection | undefined {
  if (from === to) return undefined
  const connection = workflow.connections.find((candidate) => candidate.source === from && candidate.target === to)
  if (!connection) throw new Error(`The Workflow has no connection from '${from}' to '${to}'`)
  return connection
}

/** Ids of every connection the project has crossed up to the current step. */
export function takenConnections(workflow: Workflow, state: ProjectState): Set<string> {
  const path = state.timeline.map(({ playbackStep }) => nodeOfStep(playbackStep))
  const taken = new Set<string>()
  path.slice(1).forEach((to, index) => {
    const connection = connectionBetween(workflow, path[index]!, to)
    if (connection) taken.add(connection.id)
  })
  return taken
}

/**
 * Every node's status at the current step: active where the project stands,
 * done where it has been, upcoming elsewhere. A node visited on an earlier pass
 * of the loop stays done.
 */
export function nodeStatuses(workflow: Workflow, state: ProjectState): Record<string, NodeStatus> {
  const active = new Set(nodesOfStep(state.current))
  const reached = new Set(state.timeline.flatMap(({ playbackStep }) => nodesOfStep(playbackStep)))
  return Object.fromEntries(
    workflow.nodes.map(({ id }) => [id, active.has(id) ? 'active' : reached.has(id) ? 'done' : 'upcoming']),
  )
}

/** Size of a Process Node that frames nothing, in canvas pixels. */
export const processNodeSize = { width: 170, height: 56 } as const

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
    const size = node.frame ?? processNodeSize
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
