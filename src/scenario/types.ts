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

/** A point on the Workflow canvas, in canvas pixels. */
export interface Position {
  readonly x: number
  readonly y: number
}

export interface Phase {
  readonly id: string
  readonly name: Localized
  /** Where its Process Node starts on the Workflow canvas (top-left corner). */
  readonly position: Position
}

/** One node of the test-planning subflow, inside its Phase. */
export interface SubflowNode {
  readonly id: string
  readonly name: Localized
  /** Where it starts, relative to its Phase's top-left corner. */
  readonly position: Position
}

export interface Subflow {
  /** The Phase the subflow runs inside. */
  readonly phaseId: string
  /** In order: submit → check → review → follow-up. */
  readonly nodes: readonly SubflowNode[]
  /** The loop edge back, from its last node to its first. */
  readonly loopEdge: { readonly id: string; readonly from: string; readonly to: string }
  /** The node the project leaves the subflow from, on to the next Phase. */
  readonly exitFrom: string
  /** Size of the Phase's Process Node, which frames the subflow on the canvas. */
  readonly size: { readonly width: number; readonly height: number }
}

/** Who a Task waits on. */
export type TaskOwner = Extract<ActorId, 'customer' | 'expert' | 'certificationBody'>

export interface Task {
  readonly id: string
  readonly title: Localized
  readonly owner: TaskOwner
  readonly phaseId: string
  /** Set on a Follow-up Task: the confirmed Finding it was created from. */
  readonly findingId?: string
}

/** A published source a requirement is cited from. */
export interface Citation {
  readonly title: Localized
  readonly url: string
}

/** One place where a Drawing Revision breaks a stated requirement. */
export interface Finding {
  readonly id: string
  /** 1-based number within its Drawing Revision, shown in its red circle. */
  readonly number: number
  readonly ruleId: string
  readonly statement: Localized
  readonly measured: Localized
  readonly required: Localized
  readonly source: Citation
  /** Centre of the red circle, in the drawing sheet's units (see `DrawingSheet`). */
  readonly at: { readonly x: number; readonly y: number }
}

/**
 * The design values a drawing is drawn from. The sheet is 420×297 (A3
 * landscape, mm) at scale 1:50; Finding coordinates are in the same units.
 */
export interface DrawingDesign {
  /** Distance between in-rack sprinklers along a branch line, in metres. */
  readonly sprinklerSpacingM: number
  /** Whether a second sprinkler sits at every upright and cross aisle. */
  readonly doubledAtUprights: boolean
  /** Branch lines in the double rack. */
  readonly branchLines: number
  /** Vertical distance between storage levels, in metres. */
  readonly levelSpacingM: number
}

/** One labelled design value in the drawing's notes, e.g. "Sprinkler: K80". */
export interface DrawingNote {
  readonly label: Localized
  readonly value: Localized
}

/** One submitted version of the technical drawing, with the Findings its Drawing Check proposes. */
export interface DrawingRevision {
  readonly id: string
  /** As printed in the title block, e.g. "A". */
  readonly revision: string
  readonly drawingNumber: string
  /** What the drawing shows, as printed in the title block. */
  readonly title: Localized
  /** Illustrative date in the title block, ISO `YYYY-MM-DD`. */
  readonly date: string
  /** Scale as printed in the title block and view captions, e.g. "1:50". The sheet's layout is drawn at 1:50. */
  readonly scale: string
  /** Paper format as printed in the title block, e.g. "A3". The sheet is 420×297 mm. */
  readonly format: string
  readonly design: DrawingDesign
  /** Design values printed beside the views that the drawing does not dimension. */
  readonly notes: readonly DrawingNote[]
  /** Empty for a revision that passes. */
  readonly findings: readonly Finding[]
}

/** What a script step does to the project. Folded in order by playback. */
export type Effect =
  | { readonly kind: 'openTask'; readonly taskId: string }
  | { readonly kind: 'closeTask'; readonly taskId: string }
  /** The customer submits a Drawing Revision. */
  | { readonly kind: 'submitDrawing'; readonly revisionId: string }
  /** The Drawing Check starts on a submitted revision. */
  | { readonly kind: 'startDrawingCheck'; readonly revisionId: string }
  /** The Drawing Check returns: it proposes the revision's Findings, or passes if it has none. */
  | { readonly kind: 'finishDrawingCheck'; readonly revisionId: string }
  /** The expert confirms every proposed Finding of the revision. */
  | { readonly kind: 'confirmFindings'; readonly revisionId: string }
  | { readonly kind: 'produceDocument'; readonly documentId: string }
  /** The project goes round the subflow's loop edge. */
  | { readonly kind: 'takeLoopEdge' }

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

/** A document the project produces, listed in the Documents tab. */
export interface ProjectDocument {
  readonly id: string
  readonly kind: 'orderConfirmation' | 'planAndOffer' | 'testReport' | 'certificate'
  readonly title: Localized
  readonly issuedBy: ActorId
  /** Who it is made out to; its organisation is named in the preview. */
  readonly addressee: ActorId
  /** The preview's text, paragraph by paragraph. */
  readonly body: readonly Localized[]
  /** Illustrative reference number. */
  readonly reference: string
  /** The requirement basis it rests on, for the Test Report and the Certificate. */
  readonly basis?: Localized
  /** How long a Certificate stays valid. */
  readonly validityYears?: number
}

export interface Scenario {
  readonly actors: Readonly<Record<ActorId, Actor>>
  /** The (fictional) product or protection concept being certified. */
  readonly product: string
  /** In their fixed order. */
  readonly phases: readonly Phase[]
  readonly subflow: Subflow
  /** In script order. */
  readonly steps: readonly ScriptStep[]
  /** Every Task a step can open or close. */
  readonly tasks: readonly Task[]
  /** In submission order. */
  readonly drawingRevisions: readonly DrawingRevision[]
  readonly documents: readonly ProjectDocument[]
}
