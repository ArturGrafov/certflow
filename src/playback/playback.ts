import type { DrawingRevision, Finding, ProjectDocument, Scenario, ScriptStep, Task } from '../scenario/types'

/** One stop of the playback sequence. Ticket 05 adds Catalog Node steps alongside script steps. */
export interface ScriptPlaybackStep {
  readonly kind: 'script'
  /** Stable across recomputed sequences; identifies the stop in `visited`. */
  readonly key: string
  readonly step: ScriptStep
}

export type PlaybackStep = ScriptPlaybackStep

/** Where the presenter stands. Pure value: every operation returns a new one. */
export interface Playback {
  readonly sequence: readonly PlaybackStep[]
  /** Index into `sequence` of the current step. */
  readonly position: number
  /** Keys of every step the presenter has stood on since the last Reset; the rest are skipped. */
  readonly visited: ReadonlySet<string>
}

/** The playback sequence for a Scenario: its script steps, in order. */
export function buildSequence(scenario: Scenario): PlaybackStep[] {
  return scenario.steps.map((step) => ({ kind: 'script', key: `script:${step.id}`, step }))
}

/** Playback standing on the first step of the sequence. */
export function start(sequence: readonly PlaybackStep[]): Playback {
  return moveTo({ sequence, position: 0, visited: new Set() }, 0)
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
  return { ...playback, position, visited: new Set(playback.visited).add(target.key) }
}

/** Back to the first step. */
export function reset(playback: Playback): Playback {
  return start(playback.sequence)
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
  /** 1-based number of the current step, and the sequence's length. */
  readonly stepNumber: number
  readonly stepCount: number
  /** Every step of the sequence with where it stands relative to the position. */
  readonly steps: readonly { readonly playbackStep: PlaybackStep; readonly status: StepStatus }[]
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

  const happened = playback.sequence.slice(0, playback.position + 1)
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
    // Only script steps change the Certification Project; Catalog Node steps (ticket 05) only narrate.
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

  return {
    current,
    stepNumber: playback.position + 1,
    stepCount: playback.sequence.length,
    steps: playback.sequence.map((playbackStep, index) => ({
      playbackStep,
      status: index < playback.position ? 'done' : index === playback.position ? 'current' : 'upcoming',
    })),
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
