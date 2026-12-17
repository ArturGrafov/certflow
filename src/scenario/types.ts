/**
 * The shape of a Scenario: one Certification Project as data, played back by
 * `src/playback/playback.ts`. Every visible text carries German and English.
 */

/** A text in every language the page speaks. */
export interface Localized {
  readonly de: string
  readonly en: string
}

/** Who acts in a step: the roles of a Certification Project, plus CertFlow itself. */
export type ActorId = 'customer' | 'planner' | 'expert' | 'certificationBody' | 'certflow'

export interface Actor {
  readonly role: Localized
  /** The (fictional) organisation behind the role, when it has one. */
  readonly organisation?: string
}

export interface Phase {
  readonly id: string
  readonly name: Localized
}

/** One node of the test-planning subflow, inside its Phase. */
export interface SubflowNode {
  readonly id: string
  readonly name: Localized
}

export interface Subflow {
  /** The Phase the subflow runs inside. */
  readonly phaseId: string
  /** In order: submit → check → review → follow-up. */
  readonly nodes: readonly SubflowNode[]
  /** The loop edge back, from its last node to its first. */
  readonly loopEdge: { readonly id: string; readonly from: string; readonly to: string }
}

/** Who a Task waits on. */
export type TaskOwner = Extract<ActorId, 'customer' | 'expert' | 'certificationBody'>

export interface Task {
  readonly id: string
  readonly title: Localized
  readonly owner: TaskOwner
  readonly phaseId: string
}

/** What a script step does to the project. Folded in order by playback. */
export type Effect =
  | { readonly kind: 'openTask'; readonly taskId: string }
  | { readonly kind: 'closeTask'; readonly taskId: string }

/** One of the script's steps, told by the narration panel. */
export interface ScriptStep {
  readonly id: string
  readonly phaseId: string
  /** Set for steps inside the subflow. */
  readonly subflowNodeId?: string
  readonly actor: ActorId
  /** Illustrative date, ISO `YYYY-MM-DD`. */
  readonly date: string
  /** Short label for the step indicator and the Timeline. */
  readonly title: Localized
  /** Two or three sentences: what just happened and who did it. */
  readonly narration: Localized
  readonly effects: readonly Effect[]
}

export interface Scenario {
  readonly actors: Readonly<Record<ActorId, Actor>>
  /** In their fixed order. */
  readonly phases: readonly Phase[]
  readonly subflow: Subflow
  /** In script order. */
  readonly steps: readonly ScriptStep[]
  /** Every Task a step can open or close. */
  readonly tasks: readonly Task[]
}
