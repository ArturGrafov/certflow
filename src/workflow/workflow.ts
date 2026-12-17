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

export interface Workflow {
  /** Parents before their children, otherwise in Scenario order. */
  readonly nodes: readonly WorkflowNode[]
}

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
  return { nodes }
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

/** The node a step stands on (a subflow node or a Phase), and the Phase framing it, if any. */
export function nodesOfStep(playbackStep: PlaybackStep): string[] {
  const { step } = playbackStep
  return step.subflowNodeId ? [step.subflowNodeId, step.phaseId] : [step.phaseId]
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
