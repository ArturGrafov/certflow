import { useI18n } from '../i18n/i18n'
import { usePlayback } from '../playback/usePlayback'
import type { ActorId } from '../scenario/types'

/** Names of the Scenario's actors and Phases in the current language. */
export function useScenarioText() {
  const { text } = useI18n()
  const { scenario } = usePlayback()

  return {
    /** The actor's role, with its organisation when it has one: "Kunde (Nordhafen Intralogistik GmbH)". */
    actor(id: ActorId): string {
      const actor = scenario.actors[id]
      return actor.organisation ? `${text(actor.role)} (${actor.organisation})` : text(actor.role)
    },
    phase(id: string): string {
      const phase = scenario.phases.find((candidate) => candidate.id === id)
      if (!phase) throw new Error(`Scenario has no Phase '${id}'`)
      return text(phase.name)
    },
  }
}
