import { onScopeDispose, shallowRef, watch, type Ref } from 'vue'
import { useDeps } from '../deps'
import { usePlayback } from '../playback/usePlayback'
import type { PlaybackStep } from '../playback/playback'

/** What the Drawing Check port has done for the current step. */
export interface DrawingCheckRun {
  /** The revision being checked while the port has not returned; null otherwise. */
  readonly running: Readonly<Ref<string | null>>
  /**
   * The revision whose check the port has returned on the current step; null
   * before it returns or on other steps. Its Findings are playback's to propose.
   */
  readonly returned: Readonly<Ref<string | null>>
}

/** The revision a step starts a Drawing Check on, if it does. */
export function checkedRevision(playbackStep: PlaybackStep): string | undefined {
  if (playbackStep.kind !== 'script') return undefined
  return playbackStep.step.effects.find((effect) => effect.kind === 'startDrawingCheck')?.revisionId
}

/**
 * Calls `arrive` each time the presenter arrives on a step (and once at once),
 * with the revision whose Drawing Check that step starts, if it starts one.
 * Keyed on the step, so a recomputed sequence (Catalog Nodes added, changed or
 * removed) does not count as arriving.
 */
export function onArrivingAtStep(arrive: (checkedRevisionId: string | undefined) => void): void {
  const { state } = usePlayback()
  watch(
    () => state.value.current.key,
    () => arrive(checkedRevision(state.value.current)),
    { immediate: true },
  )
}

/**
 * Calls the Drawing Check port each time the presenter lands on a step that
 * starts a check, and forgets the call when they leave it.
 */
export function useDrawingCheckRun(): DrawingCheckRun {
  const { drawingCheck } = useDeps()
  const { scenario } = usePlayback()
  const running = shallowRef<string | null>(null)
  const returned = shallowRef<string | null>(null)
  let call = 0

  onArrivingAtStep((revisionId) => {
    const thisCall = ++call
    running.value = null
    returned.value = null
    const revision = scenario.drawingRevisions.find((candidate) => candidate.id === revisionId)
    if (!revision) return
    running.value = revision.id
    void drawingCheck.check(revision).then(() => {
      if (thisCall !== call) return
      running.value = null
      returned.value = revision.id
    })
  })
  onScopeDispose(() => call++)

  return { running, returned }
}
