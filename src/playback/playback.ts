import type { Scenario, ScriptStep } from '../scenario/types'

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

/** Back to the first step. */
export function reset(playback: Playback): Playback {
  return start(playback.sequence)
}

/** The project as it stands at the current position. Views read only this. */
export interface ProjectState {
  readonly current: PlaybackStep
  /** 1-based number of the current step, and the sequence's length. */
  readonly stepNumber: number
  readonly stepCount: number
}

export function derive(playback: Playback): ProjectState {
  const current = playback.sequence[playback.position]
  if (!current) throw new Error(`No playback step at position ${playback.position}`)
  return { current, stepNumber: playback.position + 1, stepCount: playback.sequence.length }
}
