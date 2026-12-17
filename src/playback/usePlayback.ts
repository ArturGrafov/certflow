import { computed, inject, provide, shallowRef, type ComputedRef, type InjectionKey, type Ref } from 'vue'
import { nordhafen } from '../scenario/nordhafen'
import type { Position, Scenario } from '../scenario/types'
import { initialLayout, type Layout } from '../workflow/workflow'
import * as playback from './playback'

/**
 * The page's single playback, plus the presenter's edits to the Workflow:
 * views read `state` and `layout` and call the operations.
 */
export interface PlaybackApi {
  readonly scenario: Scenario
  readonly state: ComputedRef<playback.ProjectState>
  /** Where the presenter has put the Workflow's nodes; survives Back and jumps. */
  readonly layout: Readonly<Ref<Layout>>
  next(): void
  back(): void
  /** Jumps to the 0-based position in the playback sequence. */
  jumpTo(position: number): void
  /** Back to the first step, with the Scenario's layout. */
  reset(): void
  /** Records where the presenter dropped a node (relative to its parent, if it has one). */
  moveNode(id: string, position: Position): void
}

const playbackKey: InjectionKey<PlaybackApi> = Symbol('Playback')

/** Creates the page's playback on the Scenario's first step. Call once in App's setup. */
export function providePlayback(scenario: Scenario = nordhafen): PlaybackApi {
  const current = shallowRef(playback.start(playback.buildSequence(scenario)))
  const layout = shallowRef(initialLayout(scenario))
  const api: PlaybackApi = {
    scenario,
    state: computed(() => playback.derive(scenario, current.value)),
    next: () => (current.value = playback.next(current.value)),
    back: () => (current.value = playback.back(current.value)),
    jumpTo: (position) => (current.value = playback.jumpTo(current.value, position)),
    layout,
    reset() {
      current.value = playback.reset(current.value)
      layout.value = initialLayout(scenario)
    },
    moveNode(id, position) {
      layout.value = { ...layout.value, [id]: { x: position.x, y: position.y } }
    },
  }
  provide(playbackKey, api)
  return api
}

export function usePlayback(): PlaybackApi {
  const api = inject(playbackKey)
  if (!api) throw new Error('Playback not provided; call providePlayback in App')
  return api
}
