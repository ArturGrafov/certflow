import type { Clock } from '../clock'
import type { DrawingRevision, Finding } from '../scenario/types'

/**
 * The Drawing Check port: examines one Drawing Revision and proposes its
 * Findings. A real vision model could implement it later (ADR-0001).
 */
export interface DrawingCheck {
  check(revision: DrawingRevision): Promise<readonly Finding[]>
}

/** How long the scripted check takes, so the loading animation is visible over a screen share. */
export const scriptedCheckDelayMs = 2500

/** Simulated: returns the Scenario's Findings for the revision after a delay on the clock. */
export function scriptedDrawingCheck(clock: Clock, delayMs = scriptedCheckDelayMs): DrawingCheck {
  return {
    check: (revision) => new Promise((resolve) => clock.setTimeout(() => resolve(revision.findings), delayMs)),
  }
}
