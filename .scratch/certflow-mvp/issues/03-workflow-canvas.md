# 03: Workflow canvas

Spec: `.scratch/certflow-mvp/spec.md`

**What to build:** The top area shows the Workflow: one Process Node per Phase connected in order (Anfrage, Vorgespräch, Auftrag, Prüfplanung, Zertifizierungsplan & Angebot, Brand- und Löschversuche, Prüfbericht, Bewertung, Zertifikat), with Prüfplanung expanded into its subflow (Drawing Revision einreichen → Drawing Check → Expertenprüfung → Follow-up Tasks) and a visible loop edge back to "einreichen". As the presenter clicks Next/Back/jumps, the active node is highlighted, finished nodes marked done, later ones dimmed; the loop edge lights up when the project takes it. The presenter can drag any node, pan, zoom and fit the view. Process Nodes have no delete action.

**Blocked by:** 02

**Status:** resolved

- [x] Built on Vue Flow; nodes, edges and initial layout come from the Scenario, not the component.
- [x] Node status (done / active / upcoming) follows playback through Next, Back, jump and Reset (S1 tests assert visible status).
- [x] The loop edge is visibly marked as taken after step 9 and stays so after (S1 test).
- [x] Process Nodes expose no delete action, including via keyboard (S1 test).
- [x] Dragging a Process Node moves it (S2 Playwright test); Reset restores the initial layout.
- [x] Pan, zoom and a fit-to-screen control work.
- [x] Node labels in DE and EN.
- [x] `## Comments` names how edges are identified, for ticket 05 to attach Catalog Nodes.

## Comments

**Shared shapes later tickets extend**

- **Scenario layout:** `Phase.position` and `SubflowNode.position` (`Position { x, y }` in `src/scenario/types.ts`, canvas pixels, top-left corner; subflow nodes relative to their Phase). `Subflow` gained `exitFrom` (the node the project leaves the subflow from, `expertReview`) and `size` (the frame of the Prüfplanung node, 520×260). Plain Process Nodes are `processNodeSize` (170×56).
- **Workflow graph (pure):** `src/workflow/workflow.ts`. `buildWorkflow(scenario)` → `Workflow { nodes, connections }`. `WorkflowNode` is a union, currently only `ProcessNode { kind: 'process', id, name, parentId?, frame? }` (Prüfplanung has `frame`; its four subflow nodes have `parentId: 'testPlanning'`; parents come before children, as Vue Flow needs). Ticket 05 adds a `CatalogNode` variant.
- **How connections are identified:** `Connection { id, source, target, loop }`. `id` is `connectionId(source, target)` = `` `${source}->${target}` `` for every connection except the loop edge, whose id is the Scenario's `subflow.loopEdge.id` (`'loop'`, `followUp → submitDrawing`). The 12 connections: the Phases in order, entering the subflow at `submitDrawing` (`order->submitDrawing`), the subflow chain, the loop, and leaving from `exitFrom` (`expertReview->certificationPlan`). Ids are stable for the page's lifetime, so a Catalog Node can be attached to a connection id. Ticket 05 inserting a Catalog Node on connection `c` should keep `c` as the attachment key and replace it in the drawn graph by `source -> catalogNode -> target` (two derived connections), so the "+" on each segment and deleting the node (restoring `c`) stay simple.
- **Crossings:** `nodeOfStep(playbackStep)` is the innermost node a script step stands on (`subflowNodeId ?? phaseId`). `connectionBetween(workflow, from, to)` gives the connection between two consecutive steps' nodes (undefined when the step stays on the same node, throws if the graph has none). `takenConnections(workflow, state)` walks `state.timeline`'s nodes and returns the ids crossed so far; that is what lights up the loop edge (from step 9 on) and the other taken connections. Ticket 05's `buildSequence` can use `nodeOfStep` + `connectionBetween` over consecutive script steps to know where to insert Catalog Node steps; `nodeOfStep` and `nodeStatuses` will need a Catalog Node case once `PlaybackStep` gains that variant.
- **Node status:** `nodeStatuses(workflow, state)` → `Record<nodeId, 'done' | 'active' | 'upcoming'>`: active = the current step's node and its Phase, done = reached by an earlier step in `state.timeline` (so a node from the first loop round stays done in the second), upcoming otherwise. Derived only from `ProjectState`, so Next, Back, jump and Reset need nothing extra.
- **Presenter layout state:** `usePlayback()` now also returns `layout` (`Ref<Layout>`, `Layout = Record<nodeId, Position>`, relative to the parent) and `moveNode(id, position)`. `reset()` restores `initialLayout(scenario)`; `next`/`back`/`jumpTo` leave the layout alone. Ticket 05 should keep Catalog Nodes' positions in the same `layout` (and its Catalog Nodes next to it) so Reset clears both in one place.
- **Canvas:** `src/workflow/WorkflowCanvas.vue` (in `App.vue`'s `canvas-area`) maps the graph onto Vue Flow: node type `process` → `ProcessNodeView.vue`, edge type `connection` → `ConnectionView.vue` (a `getSmoothStepPath` edge; the place for ticket 05's "+" button, e.g. via `EdgeLabelRenderer`). Every Process Node has hidden source and target handles on all four sides (`source-<side>`, `target-<side>`); `connectionSides(workflow, layout, connection)` picks the pair facing each other in the current layout, so connections re-route after a drag. Edges have `zIndex: 1` so they draw above the Prüfplanung frame. Drag positions are recorded on `node-drag-stop`. `CanvasControls.vue` holds zoom in / zoom out / fit (dictionary keys `canvas.zoomIn`, `canvas.zoomOut`, `canvas.fit`), plus `@vue-flow/background`.
- **Test ids and helpers:** `workflow-node` (`data-node-id`, `data-status`) with `workflow-node-label`; `workflow-connection` (`data-connection-id`, `data-source`, `data-target`, `data-taken`). `test/support/story.ts`: `workflowNodes(page)` → `{ id, label, status }[]`, `workflowConnections(page)` → `{ id, between: 'source→target', taken }[]`. S2: `e2e/workflow.spec.ts` has `centre(locator)` and `drag(page, locator, by)` helpers (ticket 07 can reuse them for the drawer drag).

**Deviations and notes**

- Process Nodes and connections are `deletable: false`; Vue Flow's delete key stays at its default (Backspace) so ticket 05 can let it remove Catalog Nodes. In happy-dom, Vue Flow matches the delete key on `KeyboardEvent.code`, so S1 keyboard tests must send `{ key, code }` like a real keyboard (a `key`-only event is silently ignored and the test passes vacuously).
- The loop edge lights up from the crossings (`takenConnections`), not from the `takeLoopEdge` effect's `loopCrossings`; both say the same (step 9) and the crossings also light the other connections taken.
- Subflow node labels are the Scenario's (`Zeichnung einreichen`, not "Drawing Revision einreichen" as the ticket text says).
- Pan, zoom and fit are covered by an S2 test (`e2e/workflow.spec.ts`) since happy-dom cannot lay them out. `@vue-flow/controls` was not used: its buttons carry fixed English titles, so the controls are our own buttons on Vue Flow's `zoomIn`/`zoomOut`/`fitView`.
- `pnpm-workspace.yaml` was added with `allowBuilds: { vue-demi: false }`: pnpm 12 fails `install --frozen-lockfile` on an unreviewed build script, and vue-demi (a Vue Flow dependency) only needs its postinstall for Vue 2.
