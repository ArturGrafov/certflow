import { useI18n } from '../i18n/i18n'
import { usePlayback } from '../playback/usePlayback'
import type { ActorId } from '../scenario/types'

/** Names of the Scenario's actors and Phases in the current language. */
export function useScenarioText() {
  const { t, text } = useI18n()
  const { scenario } = usePlayback()

  return {
    /** The actor's role, with its organisation when it has one: "Kunde (Nordhafen Intralogistik GmbH)". */
    actor(id: ActorId): string {
      const actor = scenario.actors[id]
      return actor.organisation ? `${text(actor.role)} (${actor.organisation})` : text(actor.role)
    },
    /** "Befund 1: Abstand der Regalsprinkler zu groß" for a Finding of any Drawing Revision. */
    finding(id: string): string {
      const finding = scenario.drawingRevisions.flatMap((revision) => revision.findings).find((candidate) => candidate.id === id)
      if (!finding) throw new Error(`Scenario has no Finding '${id}'`)
      return `${t('tasks.finding')} ${finding.number}: ${text(finding.statement)}`
    },
    phase(id: string): string {
      const phase = scenario.phases.find((candidate) => candidate.id === id)
      if (!phase) throw new Error(`Scenario has no Phase '${id}'`)
      return text(phase.name)
    },
  }
}
