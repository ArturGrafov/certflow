# 02: Click through the whole story

Spec: `.scratch/certflow-mvp/spec.md`

**What to build:** After Start demo, the presenter can tell the entire Certification Project of the fictional Nordhafen Intralogistik GmbH (FlexStore Shuttle, planner Brandt & Partner Ingenieure) through the narration panel. Each **Next** advances exactly one of the 17 script steps (user story 10) and stops; the narration says what happened and who did it. **Back** undoes one step, **Reset** returns to step 1, and a clickable step indicator jumps to any step, landing in exactly the state Next would have reached. The Tasks tab lists the current Tasks with owner, Phase and status; the Timeline tab lists every step that happened with actor and illustrative date, marking jumped-over steps as skipped. The canvas and drawing come in later tickets; the effects for them (drawing revisions, Findings, Follow-up Tasks, documents, loop edge) are already in the Scenario data so later tickets only render them.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] The Scenario module holds Phases, the Prüfplanung subflow nodes and loop edge, all 17 steps (Phase or subflow node, actor, illustrative date, DE/EN narration, effects), both Drawing Revisions with their Findings (rule, DE/EN statement, measured vs required, source, drawing coordinates), and documents. Dates span about four months; the drawing loop about three weeks.
- [ ] A pure playback module derives the project state at any position by folding step effects; it exposes next / back / jumpTo / reset and the derived state. Views only read derived state.
- [ ] Next advances one step and narration updates; Back from step 1 does nothing harmful; Reset returns to step 1 (S1 tests).
- [ ] Step indicator shows done / current / upcoming; clicking a step jumps there with the same Tasks and Timeline as clicking Next repeatedly, except skipped steps are marked skipped in the Timeline (S1 tests).
- [ ] Tasks tab shows Tasks with owner (customer, expert, certification body), Phase and status, changing as steps progress, including the three Follow-up Tasks opening at step 8 and closing at step 9 (S1 test).
- [ ] Timeline tab lists happened steps with actor and date (S1 test).
- [ ] Next on step 17 is handled (a no-op or placeholder until ticket 08) and tested.
- [ ] All narration and Scenario text present in DE and EN; switching language mid-story keeps the position.
- [ ] `## Comments` names the Scenario's and playback's shapes for tickets 03–08.
