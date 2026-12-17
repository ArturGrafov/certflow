# 04: Drawing review

Spec: `.scratch/certflow-mvp/spec.md`

**What to build:** The Drawing tab shows the current Drawing Revision as a grayscale technical drawing framed like a PDF page: a double rack in elevation and plan with in-rack sprinklers, branch lines, aisles, dimensions and a title block (customer, product, drawing number, revision, planner, date). When the Drawing Check step is current, the tab opens automatically and a loading animation runs over the drawing until the scripted check returns. Revision A then shows three numbered red circles at the flaws and a Finding list: in-rack sprinkler spacing 1.80 m (max. 1.50 m), missing doubled sprinklers at uprights/cross aisles, double rack with 2 branch lines (3 required), each with measured vs required value and the source (SSI Flexi Shuttle sprinkler protection concept, VdS 3115, VdS CEA 4001, linked). Findings show proposed, then confirmed after the expert step. Follow-up Tasks in the Tasks tab link to their Finding. Revision B shows no markers and a "check passed" state; once B exists the presenter can switch between A and B.

**Blocked by:** 02

**Status:** resolved

- [x] Drawing Check port: takes a Drawing Revision, returns its Findings; scripted implementation returns the Scenario's Findings after a delay on the injected clock.
- [x] Loading animation visible while the check step is current and the check has not returned; advancing the fake clock reveals the result (S1 test).
- [x] Both SVG drawings use grayscale only; red is used only for Finding markers.
- [x] Revision A shows exactly three numbered red markers at their Scenario coordinates and a Finding list with statement, measured/required value and linked source (S1 test).
- [x] Each Finding shows proposed before the expert step and confirmed after it (S1 test).
- [x] Follow-up Tasks link to their Finding; selecting one highlights its marker (S1 test).
- [x] Revision B shows no markers and "check passed"; A/B switch available once B exists (S1 test).
- [x] Compliant values visible in both revisions: cross aisle 150 mm, longitudinal aisle 100 mm, levels 2.0 m apart, K80, RTI < 50, 68 °C, wet system, 60 min.
- [x] Back and jumping into and out of the check steps show the correct revision and Finding state (S1 test).
- [x] All texts in DE and EN.

## Comments

**Shared shapes later tickets extend**

- **Drawing Check port:** `src/drawing/drawingCheck.ts`: `DrawingCheck { check(revision): Promise<readonly Finding[]> }` and `scriptedDrawingCheck(clock, delayMs = scriptedCheckDelayMs /* 2500 */)`, which resolves with `revision.findings` after the delay on the injected clock. It sits in `AppDeps` as `drawingCheck` (`src/deps.ts`); `main.ts` wires the scripted one on `systemClock`; `mountApp({ drawingCheck? })` defaults to the scripted one on the test's `FakeClock`. Tests reveal the result with `clock.advance(10_000)` then `await flushPromises()`.
- **Check run:** `src/drawing/drawingCheckRun.ts`: `useDrawingCheckRun()` (called once in `ProjectPanel`, so it survives tab switches) calls the port whenever the current step carries a `startDrawingCheck` effect (`checkedRevision(playbackStep)`), exposing `running` (revision id until the port returns) and `returned` (`{ revisionId, findings }`). Leaving the step drops a pending call, so a late result never lands on another step; coming back (Back or a jump) runs the check again. The Drawing tab always shows playback's derived `drawings` state; on step 5, once the port has returned, it only adds the "check returned" status (see below).
- **Arriving on a step (after review):** `onArrivingAtStep(arrive)` in `src/drawing/drawingCheckRun.ts` is the one watcher on the current step's key; it calls back with the revision the step checks (or `undefined`). Both the check run and the Drawing-tab auto-open use it.
- **Auto-open:** `ProjectPanel` switches to the Drawing tab whenever the current step starts a Drawing Check. Tests that sit on the Tasks or Timeline tab while clicking through steps 5 or 10 must open their tab after navigating (ticket 02's tests were reordered that way).
- **Scenario additions:** `Scenario.product` (`'FlexStore Shuttle'`, for the title block; ticket 08's Certificate can reuse it). `DrawingRevision` gained `title` (drawing content, Localized), `design: DrawingDesign { sprinklerSpacingM, doubledAtUprights, branchLines, levelSpacingM }` (the SVG is drawn from these) and `notes: DrawingNote[]` (`{ label, value }` Localized: K80/RTI < 50/68 °C, wet system, 60 min, cross aisle 150 mm, longitudinal aisle 100 mm). Finding `at` now matches the sheet: 420×297 (A3 landscape, mm) at 1:50; spacing (86, 34), doubled (100, 64), branch lines (230, 226).
- **Scale and format (after review):** `DrawingRevision` gained `scale` (`'1:50'`) and `format` (`'A3'`), printed in the title block and the view captions (`drawing.scaleCaption`); the sheet's layout itself is still drawn at 1:50 on 420×297 mm.
- **Views:** `src/drawing/DrawingTab.vue` (sheet, loading overlay, revision switch, check status, Finding list, Enlarge dialog) and `src/drawing/DrawingSheet.vue` (the SVG; props `revision`, `findings`, `highlighted`). Which revision is shown and which Finding is highlighted live in `ProjectPanel` (`shownRevisionId`, `highlightedFinding`; both reset when a revision is submitted or un-submitted). `TasksTab` emits `selectFinding(findingId)` from a Follow-up Task's Finding link; `ProjectPanel` then opens the Drawing tab on the revision holding that Finding with its marker highlighted.
- **Test ids:** `tab-drawing`, `drawing-empty`, `drawing-sheet`, `drawing-title-block`, `drawing-revision`, `drawing-notes`, `drawing-check-loading`, `drawing-check-status`, `finding-marker` (`data-finding`, `data-highlighted`), `finding`, `finding-status`, `revision-switch` (buttons `[data-revision]`, `aria-pressed`), `task-finding`, `drawing-enlarge`, `drawing-enlarged`, `drawing-close`. `openTab` in `test/support/story.ts` accepts `'drawing'`.
- **i18n:** new dictionary keys under `tab.drawing`, `drawing.*` and `finding.*`.

**Deviations and notes**

- ~~**Step 5 reveals the Findings.**~~ (changed after review, US10 steps 5/6): at step 5 the loading animation runs until the scripted check returns, then the tab only says the check has returned (`drawing.checkReturned`: "Prüfung abgeschlossen" / "Check completed"), with no markers or Finding list; the 3 proposed Findings come from playback at step 6. `useDrawingCheckRun().returned` is now just the revision id (`string | null`): the view never shows the port's Findings itself. Step 10's animation still comes from the port's delay. Back to 5 replays the animation.
- **Enlarge** (not in the ticket): at 1366×768 the whole A3 page fits the project panel but its text is unreadable over a screen share, so the Drawing tab has an Enlarge button that shows the page over the whole screen (Escape or Close). Ticket 09 may restyle it.
- **S2:** `e2e/drawing.spec.ts` checks the whole drawing page sits inside the project panel with no horizontal scroll at 1920×1080 and 1366×768.
- The grayscale guard is an S1 test: every `fill`/`stroke` on the sheet outside `finding-marker` groups must be `none` or an `#rrggbb` gray. Keep drawing colours as SVG attributes (not Tailwind classes) so it stays meaningful.
- Guards green on first run: the Revision B "no markers / passed" and "no switch before B" tests, the Back/jump tests and the e2e check, because they guard behaviour built in the preceding slices.

