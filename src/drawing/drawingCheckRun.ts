import { onScopeDispose, shallowRef, watch, type Ref } from 'vue'
import { useDeps } from '../deps'
import { usePlayback } from '../playback/usePlayback'
import type { PlaybackStep } from '../playback/playback'
import type { Finding } from '../scenario/types'

/** What the Drawing Check port returned for one revision. */
export interface DrawingCheckResult {
  readonly revisionId: string
  readonly findings: readonly Finding[]
}

/** What the Drawing Check port has done for the current step. */
export interface DrawingCheckRun {
  /** The revision being checked while the port has not returned; null otherwise. */
  readonly running: Readonly<Ref<string | null>>
  /** What the port returned for the current step's check; null before it returns or on other steps. */
  readonly returned: Readonly<Ref<DrawingCheckResult | null>>
}

/** The revision a step starts a Drawing Check on, if it does. */
export function checkedRevision(playbackStep: PlaybackStep): string | undefined {
  if (playbackStep.kind !== 'script') return undefined
  return playbackStep.step.effects.find((effect) => effect.kind === 'startDrawingCheck')?.revisionId
}

/**
 * Calls the Drawing Check port each time the presenter lands on a step that
 * starts a check, and forgets the call when they leave it.
 */
export function useDrawingCheckRun(): DrawingCheckRun {
  const { drawingCheck } = useDeps()
  const { scenario, state } = usePlayback()
  const running = shallowRef<string | null>(null)
  const returned = shallowRef<DrawingCheckResult | null>(null)
  let call = 0

  watch(
    () => state.value.current.key,
    () => {
      const thisCall = ++call
      running.value = null
      returned.value = null
      const revisionId = checkedRevision(state.value.current)
      const revision = scenario.drawingRevisions.find((candidate) => candidate.id === revisionId)
      if (!revision) return
      running.value = revision.id
      void drawingCheck.check(revision).then((findings) => {
        if (thisCall !== call) return
        running.value = null
        returned.value = { revisionId: revision.id, findings }
      })
    },
    { immediate: true },
  )
  onScopeDispose(() => call++)

  return { running, returned }
}
