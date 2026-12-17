import type { Scenario, ScriptStep, Task } from '../scenario/types'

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
}

/** The playback sequence for a Scenario: its script steps, in order. */
export function buildSequence(scenario: Scenario): PlaybackStep[] {
  return scenario.steps.map((step) => ({ kind: 'script', key: `script:${step.id}`, step }))
}

/** Playback standing on the first step of the sequence. */
export function start(sequence: readonly PlaybackStep[]): Playback {
  return { sequence, position: 0 }
}

/** One step on; on the last step it changes nothing. */
export function next(playback: Playback): Playback {
  if (playback.position >= playback.sequence.length - 1) return playback
  return { ...playback, position: playback.position + 1 }
}

/** One step back; on the first step it changes nothing. */
export function back(playback: Playback): Playback {
  if (playback.position <= 0) return playback
  return { ...playback, position: playback.position - 1 }
}

/** Stands on the step at `position` (0-based), as if Next had been clicked up to it. */
export function jumpTo(playback: Playback, position: number): Playback {
  if (position < 0 || position >= playback.sequence.length) return playback
  return { ...playback, position }
}

/** Back to the first step. */
export function reset(playback: Playback): Playback {
  return start(playback.sequence)
}

export type StepStatus = 'done' | 'current' | 'upcoming'

export type TaskStatus = 'open' | 'done'

/** The project as it stands at the current position. Views read only this. */
export interface ProjectState {
  readonly current: PlaybackStep
  /** 1-based number of the current step, and the sequence's length. */
  readonly stepNumber: number
  readonly stepCount: number
  /** Every step of the sequence with where it stands relative to the position. */
  readonly steps: readonly { readonly playbackStep: PlaybackStep; readonly status: StepStatus }[]
  /** Every Task opened so far, in the order opened. */
  readonly tasks: readonly { readonly task: Task; readonly status: TaskStatus }[]
}

/** Folds the effects of every step up to and including the position. */
export function derive(scenario: Scenario, playback: Playback): ProjectState {
  const current = playback.sequence[playback.position]
  if (!current) throw new Error(`No playback step at position ${playback.position}`)

  const taskStatus = new Map<string, TaskStatus>()
  for (const { step } of playback.sequence.slice(0, playback.position + 1)) {
    for (const effect of step.effects) {
      switch (effect.kind) {
        case 'openTask':
          taskStatus.set(effect.taskId, 'open')
          break
        case 'closeTask':
          taskStatus.set(effect.taskId, 'done')
          break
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
    tasks: [...taskStatus].map(([taskId, status]) => ({ task: findTask(scenario, taskId), status })),
  }
}

function findTask(scenario: Scenario, taskId: string): Task {
  const task = scenario.tasks.find((candidate) => candidate.id === taskId)
  if (!task) throw new Error(`Scenario has no Task '${taskId}'`)
  return task
}
