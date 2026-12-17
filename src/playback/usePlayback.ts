import { computed, inject, provide, shallowRef, type ComputedRef, type InjectionKey } from 'vue'
import { nordhafen } from '../scenario/nordhafen'
import type { Scenario } from '../scenario/types'
import * as playback from './playback'

/** The page's single playback: views read `state` and call the operations. */
export interface PlaybackApi {
  readonly scenario: Scenario
  readonly state: ComputedRef<playback.ProjectState>
  next(): void
  back(): void
  /** Jumps to the 0-based position in the playback sequence. */
  jumpTo(position: number): void
  reset(): void
}

const playbackKey: InjectionKey<PlaybackApi> = Symbol('Playback')

/** Creates the page's playback on the Scenario's first step. Call once in App's setup. */
export function providePlayback(scenario: Scenario = nordhafen): PlaybackApi {
  const current = shallowRef(playback.start(playback.buildSequence(scenario)))
  const api: PlaybackApi = {
    scenario,
    state: computed(() => playback.derive(scenario, current.value)),
    next: () => (current.value = playback.next(current.value)),
    back: () => (current.value = playback.back(current.value)),
    jumpTo: (position) => (current.value = playback.jumpTo(current.value, position)),
    reset: () => (current.value = playback.reset(current.value)),
  }
  provide(playbackKey, api)
  return api
}

export function usePlayback(): PlaybackApi {
  const api = inject(playbackKey)
  if (!api) throw new Error('Playback not provided; call providePlayback in App')
  return api
}
