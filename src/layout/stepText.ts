import { useCatalogText } from '../catalog/catalogText'
import { catalogType } from '../catalog/nodeCatalog'
import { useI18n } from '../i18n/i18n'
import type { PlaybackStep } from '../playback/playback'
import { useScenarioText } from './scenarioText'

/** What the narration panel, step indicator and Timeline show for any stop of the playback sequence. */
export interface StepText {
  readonly title: string
  readonly actor: string
  /** Formatted in the current language. */
  readonly date: string
  readonly narration: string
  /** A Catalog Node's stop: it only narrates what it would do. */
  readonly simulated: boolean
}

/** Texts for a script step or a Catalog Node's stop, in the current language. */
export function useStepText() {
  const { text, date } = useI18n()
  const { actor } = useScenarioText()
  const catalogText = useCatalogText()

  return (playbackStep: PlaybackStep): StepText => {
    if (playbackStep.kind === 'catalog') {
      const { node } = playbackStep
      return {
        title: `${catalogType(node.type).icon} ${catalogText.label(node)}`,
        actor: actor('certflow'),
        date: date(playbackStep.date),
        narration: catalogText.narration(node),
        simulated: true,
      }
    }
    const { step } = playbackStep
    return {
      title: text(step.title),
      actor: actor(step.actor),
      date: date(step.date),
      narration: text(step.narration),
      simulated: false,
    }
  }
}
