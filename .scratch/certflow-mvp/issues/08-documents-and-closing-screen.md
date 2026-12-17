# 08: Documents tab and closing screen

Spec: `.scratch/certflow-mvp/spec.md`

**What to build:** The Documents tab lists the documents produced so far (order confirmation, certification plan and offer, Test Report, Certificate), each openable as a simple rendered preview. The Certificate names Nordhafen Intralogistik GmbH, the FlexStore Shuttle, the guideline basis (VdS 3115, VdS CEA 4001) and a validity of four years. Next on step 17 opens the closing screen: illustrative figures derived from playback state, labelled as illustrative (days from Enquiry to Certificate, review loops, Findings caught before the fire tests, messages sent by Catalog Nodes), the full audit trail including Catalog Node runs, and Back to app / Restart demo.

**Blocked by:** 02, 05

**Status:** resolved

- [x] Documents appear in the tab at the step that produces them and disappear on Back past it (S1 test).
- [x] Each document opens a preview in DE or EN; the Certificate shows customer, product, guideline basis and four-year validity (S1 test).
- [x] Next on step 17 opens the closing screen (S1 test).
- [x] Figures are derived from playback state (e.g. adding two send-mail nodes changes "messages sent") and visibly labelled as illustrative (S1 test).
- [x] Audit trail lists every step and Catalog Node run in order, with skipped steps marked (S1 test).
- [x] Back to app returns to step 17 with state intact; Restart demo equals Reset and returns to the landing overlay or step 1 (S1 test).
- [x] All texts in DE and EN.

## Comments

**Shared shapes later tickets extend**

- **Documents in the Scenario:** `ProjectDocument` (`src/scenario/types.ts`) gained `addressee: ActorId` and `body: readonly Localized[]` (the preview's paragraphs). The preview's header rows (reference, date, issued by, addressee, product from `Scenario.product`, basis and validity when set) are built from the document's fields, so a second scenario's documents are a data change.
- **Documents tab:** `src/layout/DocumentsTab.vue`, appended to `ProjectPanel`'s `tabs` as `documents`. Lists `state.documents`; "Öffnen/Open" shows the preview below the list; the preview closes itself when Back drops its document (it looks the open id up in derived state). Test ids: `tab-documents`, `documents-empty`, `document`, `document-open[data-document]`, `document-preview`, `document-close`. Each preview carries an "Illustratives Dokument" badge.
- **Closing screen:** `usePlayback()` gained `ended` (`Ref<boolean>`) and `returnFromEnd()`. `next()` on the last stop sets `ended` (playback's pure `next` is still a no-op there); `reset()` clears it, so Restart demo is exactly Reset (step 1, no Catalog Nodes, original layout; not the landing overlay). `App.vue` shows `src/layout/ClosingScreen.vue` in place of the three areas while `ended`; Back to app re-mounts them on the same step (project panel tab starts on Tasks again, canvas re-fits; positions and Catalog Nodes are kept).
- **Figures:** `src/layout/closingFigures.ts` `closingFigures(state: ProjectState)` → `{ days, reviewLoops, findingsCaught, messagesSent }`: days from the first timeline step's date to the Certificate document's date (120), `loopCrossings` (1), confirmed Findings (3), Timeline stops with `kind === 'catalog'` and `node.type === 'sendMail'` (~~skipped ones count too~~ changed after review: only stops that ran, not skipped ones). Shown with `closing.figure.*` labels and the `figures-illustrative` note.
- **Audit trail:** `state.timeline` through `useStepText()`, numbered, with a "simuliert" badge on Catalog Node stops and "übersprungen" on skipped ones. Test ids: `closing-screen`, `figure[data-figure]` / `figure-value`, `figures-illustrative`, `audit-entry`, `audit-skipped`, `back-to-app`, `restart-demo`. S1 helpers in `test/support/story.ts`: `documentRows`, `openDocument`, `documentPreview`, `closeDocument`, `closingFigures`, `auditTrail`; `openTab` accepts `'documents'`.
- **i18n keys:** `tab.documents`, `documents.*`, `closing.*`.

**Deviations and notes**

- Ticket 02's test "Next on step 17 stays on step 17 until the closing screen exists" was removed: `test/closing-screen.test.ts` replaces it. Ticket 05's loop-edge test clicked Next 30 times to reach the end; it now clicks exactly to the last stop (the Next button is gone once the closing screen is open).
- "Review loops" is the number of times the project went round the loop edge (1), not the number of Drawing Revisions (2).
- No S2 check was added: the closing screen is a plain scrolling panel in the main grid.
