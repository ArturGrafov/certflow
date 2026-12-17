import type { ProjectState } from '../playback/playback'

/** The closing screen's illustrative figures, in the order shown. */
export interface ClosingFigures {
  /** Days from the Enquiry to the Certificate, by the Scenario's illustrative dates. */
  readonly days: number
  /** How often the project went round the drawing loop. */
  readonly reviewLoops: number
  /** Findings an expert confirmed on the drawings, i.e. before any fire test. */
  readonly findingsCaught: number
  /** Stops of send-mail Catalog Nodes the project ran, not jumped over (simulated: nothing is sent). */
  readonly messagesSent: number
}

/** Figures derived from the project state at the end of playback. */
export function closingFigures(state: ProjectState): ClosingFigures {
  const first = state.timeline[0]?.playbackStep
  const enquiry = first?.kind === 'script' ? first.step.date : undefined
  const certificate = state.documents.find(({ document }) => document.kind === 'certificate')?.date
  return {
    days: enquiry && certificate ? daysBetween(enquiry, certificate) : 0,
    reviewLoops: state.loopCrossings,
    findingsCaught: state.drawings.flatMap((drawing) => drawing.findings).filter(({ status }) => status === 'confirmed').length,
    messagesSent: state.timeline.filter(
      ({ playbackStep, skipped }) => !skipped && playbackStep.kind === 'catalog' && playbackStep.node.type === 'sendMail',
    ).length,
  }
}

const dayMs = 24 * 60 * 60 * 1000

/** Whole days between two ISO `YYYY-MM-DD` dates. */
function daysBetween(from: string, to: string): number {
  return Math.round((utc(to) - utc(from)) / dayMs)
}

function utc(iso: string): number {
  const [year, month, day] = iso.split('-').map(Number)
  return Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1)
}
