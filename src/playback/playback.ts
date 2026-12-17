import { chainOf, type CatalogNode } from '../catalog/catalogNodes'
import { isSilent } from '../catalog/nodeCatalog'
import type { DrawingRevision, Finding, ProjectDocument, Scenario, ScriptStep, Task } from '../scenario/types'
import { buildWorkflow, connectionBetween, nodeOfStep } from '../workflow/workflow'

/** One stop of the playback sequence: a script step. */
export interface ScriptPlaybackStep {
  readonly kind: 'script'
  /** Stable across recomputed sequences; identifies the stop in `visited`. */
  readonly key: string
  readonly step: ScriptStep
}

/**
 * One stop of the playback sequence: a Catalog Node, each time the project
 * crosses its connection. It only narrates; it changes nothing in the project.
 */
export interface CatalogPlaybackStep {
  readonly kind: 'catalog'
  /** `catalog:<node id>:<crossing>`, the crossing counted from 1; stable across recomputed sequences. */
  readonly key: string
  readonly node: CatalogNode
  /** The illustrative date: that of the script step the project is moving on to. */
  readonly date: string
}

export type PlaybackStep = ScriptPlaybackStep | CatalogPlaybackStep

/** Where the presenter stands. Pure value: every operation returns a new one. */
export interface Playback {
  readonly sequence: readonly PlaybackStep[]
  /** Index into `sequence` of the current step. */
  readonly position: number
  /** Keys of every step the presenter has stood on since the last Reset; the rest are skipped. */
  readonly visited: ReadonlySet<string>
  /**
   * Keys of Catalog Node steps added behind the position: they have not happened,
   * so the Timeline leaves them out until the presenter goes back past them.
   */
  readonly addedBehind: ReadonlySet<string>
}

/**
 * The playback sequence: the Scenario's script steps, with a stop for each
 * Catalog Node each time the project crosses its connection. Silent Catalog
 * Nodes (script) add no stop.
 */
export function buildSequence(scenario: Scenario, catalogNodes: readonly CatalogNode[] = []): PlaybackStep[] {
  const workflow = buildWorkflow(scenario)
  const crossings = new Map<string, number>()
  const scriptSteps = scenario.steps.map((step): ScriptPlaybackStep => ({ kind: 'script', key: `script:${step.id}`, step }))
  return scriptSteps.flatMap((scriptStep, index): PlaybackStep[] => {
    const previous = scriptSteps[index - 1]
    if (!previous) return [scriptStep]
    const crossed = connectionBetween(workflow, nodeOfStep(previous), nodeOfStep(scriptStep))
    if (!crossed) return [scriptStep]
    const stops = chainOf(catalogNodes, crossed.id)
      .filter((node) => !isSilent(node.type))
      .map((node): CatalogPlaybackStep => {
        const crossing = (crossings.get(node.id) ?? 0) + 1
        crossings.set(node.id, crossing)
        return { kind: 'catalog', key: `catalog:${node.id}:${crossing}`, node, date: scriptStep.step.date }
      })
    return [...stops, scriptStep]
  })
}

/** Playback standing on the first step of the sequence. */
export function start(sequence: readonly PlaybackStep[]): Playback {
  return moveTo({ sequence, position: 0, visited: new Set(), addedBehind: new Set() }, 0)
}

/**
 * Swaps in a recomputed sequence (Catalog Nodes added, changed or removed),
 * keeping the presenter on the same step. If that step is gone, they stay on
 * the step before it. Stops added behind the position have not happened.
 */
export function withSequence(playback: Playback, sequence: readonly PlaybackStep[]): Playback {
  const keys = sequence.map((step) => step.key)
  const standing = playback.sequence
    .slice(0, playback.position + 1)
    .reverse()
    .find((step) => keys.includes(step.key))
  const position = standing ? keys.indexOf(standing.key) : 0
  const known = new Set(playback.sequence.map((step) => step.key))
  const addedBehind = new Set(
    keys.filter((key, index) => index < position && (playback.addedBehind.has(key) || !known.has(key))),
  )
  return { sequence, position, visited: playback.visited, addedBehind }
}

/** One step on; on the last step it changes nothing. */
export function next(playback: Playback): Playback {
  return moveTo(playback, playback.position + 1)
}

/** One step back; on the first step it changes nothing. */
export function back(playback: Playback): Playback {
  return moveTo(playback, playback.position - 1)
}

/**
 * Stands on the step at `position` (0-based) with the project state Next would
 * have reached; steps jumped over stay unvisited and show as skipped.
 */
export function jumpTo(playback: Playback, position: number): Playback {
  return moveTo(playback, position)
}

function moveTo(playback: Playback, position: number): Playback {
  const target = playback.sequence[position]
  if (!target) return playback
  // A stop added behind has not happened, so nothing lands on it: Back goes past it
  // and it happens when the project reaches it again.
  if (playback.addedBehind.has(target.key)) return moveTo(playback, position - 1)
  // Going back past a stop added behind lets it happen when the project crosses it again.
  const addedBehind = new Set(
    [...playback.addedBehind].filter((key) => playback.sequence.findIndex((step) => step.key === key) < position),
  )
  return { ...playback, position, visited: new Set(playback.visited).add(target.key), addedBehind }
}

export type StepStatus = 'done' | 'current' | 'upcoming'

export type TaskStatus = 'open' | 'done'

/** Where a submitted revision's Drawing Check stands. */
export type DrawingCheckStatus = 'notStarted' | 'running' | 'passed' | 'failed'

export type FindingStatus = 'proposed' | 'confirmed'

export interface DrawingState {
  readonly revision: DrawingRevision
  readonly check: DrawingCheckStatus
  /** Findings the check has proposed so far; empty until it returns. */
  readonly findings: readonly { readonly finding: Finding; readonly status: FindingStatus }[]
}

/** The project as it stands at the current position. Views read only this. */
export interface ProjectState {
  readonly current: PlaybackStep
  /**
   * The script step's number (1-based, as in the Scenario) of the current step,
   * or, on a Catalog Node stop, of the script step before it; and the number of
   * script steps. Catalog Node stops are not numbered.
   */
  readonly stepNumber: number
  readonly stepCount: number
  /** Whether the presenter stands on the first step, so Back has nowhere to go. */
  readonly atStart: boolean
  /**
   * Every step of the sequence with where it stands relative to the position, its
   * 0-based `position` in the sequence and, for script steps, its `number`.
   * Stops added behind are left out: they have not happened and cannot be stood
   * on until the presenter goes back past them.
   */
  readonly steps: readonly {
    readonly playbackStep: PlaybackStep
    readonly status: StepStatus
    readonly position: number
    readonly number?: number
  }[]
  /** Every step up to and including the current one; `skipped` if the presenter jumped over it. */
  readonly timeline: readonly { readonly playbackStep: PlaybackStep; readonly skipped: boolean }[]
  /** Every Task opened so far, in the order opened. */
  readonly tasks: readonly { readonly task: Task; readonly status: TaskStatus }[]
  /** Every Drawing Revision submitted so far, in submission order. */
  readonly drawings: readonly DrawingState[]
  /** Documents produced so far, with the date of the step that produced each. */
  readonly documents: readonly { readonly document: ProjectDocument; readonly date: string }[]
  /** How often the project has gone round the subflow's loop edge. */
  readonly loopCrossings: number
}

/** Folds the effects of every step up to and including the position. */
export function derive(scenario: Scenario, playback: Playback): ProjectState {
  const current = playback.sequence[playback.position]
  if (!current) throw new Error(`No playback step at position ${playback.position}`)

  const happened = playback.sequence.slice(0, playback.position + 1).filter((step) => !playback.addedBehind.has(step.key))
  const taskStatus = new Map<string, TaskStatus>()
  const drawings = new Map<string, DrawingState>()
  const documents: ProjectState['documents'][number][] = []
  let loopCrossings = 0
  const updateDrawing = (revisionId: string, change: (drawing: DrawingState) => DrawingState) => {
    const drawing = drawings.get(revisionId)
    if (!drawing) throw new Error(`Drawing Revision '${revisionId}' acted on before it was submitted`)
    drawings.set(revisionId, change(drawing))
  }

  for (const playbackStep of happened) {
    // Only script steps change the Certification Project; Catalog Node steps only narrate.
    if (playbackStep.kind !== 'script') continue
    const { step } = playbackStep
    for (const effect of step.effects) {
      switch (effect.kind) {
        case 'openTask':
          taskStatus.set(effect.taskId, 'open')
          break
        case 'closeTask':
          taskStatus.set(effect.taskId, 'done')
          break
        case 'submitDrawing':
          drawings.set(effect.revisionId, {
            revision: findById(scenario.drawingRevisions, effect.revisionId, 'Drawing Revision'),
            check: 'notStarted',
            findings: [],
          })
          break
        case 'startDrawingCheck':
          updateDrawing(effect.revisionId, (drawing) => ({ ...drawing, check: 'running' }))
          break
        case 'finishDrawingCheck':
          updateDrawing(effect.revisionId, (drawing) => ({
            ...drawing,
            check: drawing.revision.findings.length > 0 ? 'failed' : 'passed',
            findings: drawing.revision.findings.map((finding) => ({ finding, status: 'proposed' })),
          }))
          break
        case 'confirmFindings':
          updateDrawing(effect.revisionId, (drawing) => ({
            ...drawing,
            findings: drawing.findings.map(({ finding }) => ({ finding, status: 'confirmed' })),
          }))
          break
        case 'produceDocument':
          documents.push({ document: findById(scenario.documents, effect.documentId, 'document'), date: step.date })
          break
        case 'takeLoopEdge':
          loopCrossings++
          break
        default: {
          const unhandled: never = effect
          throw new Error(`Unhandled effect ${JSON.stringify(unhandled)}`)
        }
      }
    }
  }

  const scriptNumber = (step: PlaybackStep) => (step.kind === 'script' ? scenario.steps.indexOf(step.step) + 1 : undefined)
  const steps = playback.sequence
    .map((playbackStep, index): ProjectState['steps'][number] => ({
      playbackStep,
      position: index,
      status: index < playback.position ? 'done' : index === playback.position ? 'current' : 'upcoming',
      number: scriptNumber(playbackStep),
    }))
    .filter(({ playbackStep }) => !playback.addedBehind.has(playbackStep.key))
  return {
    current,
    stepNumber: happened.reduce((number, step) => scriptNumber(step) ?? number, 0),
    stepCount: scenario.steps.length,
    atStart: playback.position === 0,
    steps,
    timeline: happened.map((playbackStep) => ({ playbackStep, skipped: !playback.visited.has(playbackStep.key) })),
    tasks: [...taskStatus].map(([taskId, status]) => ({ task: findById(scenario.tasks, taskId, 'Task'), status })),
    drawings: [...drawings.values()],
    documents,
    loopCrossings,
  }
}

function findById<T extends { readonly id: string }>(items: readonly T[], id: string, what: string): T {
  const item = items.find((candidate) => candidate.id === id)
  if (!item) throw new Error(`Scenario has no ${what} '${id}'`)
  return item
}
