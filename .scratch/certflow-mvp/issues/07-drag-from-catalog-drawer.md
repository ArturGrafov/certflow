# 07: Drag from the catalog drawer onto a connection

Spec: `.scratch/certflow-mvp/spec.md`

**What to build:** Besides "+", the presenter can open a catalog drawer at the side of the canvas and drag a Catalog Node type onto any connection; dropping it inserts the node exactly as "+" would. Dropping on empty canvas does nothing.

**Blocked by:** 05

**Status:** resolved

- [x] Catalog drawer lists the same types as the "+" menu, from the same registry.
- [x] Dragging a type onto a connection inserts and wires the node identically to "+" (S2 Playwright test).
- [x] Dropping on empty canvas or on a node inserts nothing (S2 Playwright test).
- [x] Drop target connections are visibly highlighted while dragging.
- [x] Drawer opens and closes without covering the narration or project panel at 1920×1080.

## Comments

**Shared shapes later tickets extend**

- **Drawer placement:** the catalog drawer sits on the **left** edge of the canvas (`absolute top-2 bottom-14 left-2 z-10` inside `WorkflowCanvas.vue`'s frame), under its toggle button, and ends above the bottom-left zoom controls. Ticket 06's side panel takes the right edge. At 1920×1080 all 11 types fit without scrolling (S2-checked); on shorter canvases the list scrolls.
- **Drawer:** `src/catalog/CatalogDrawer.vue` iterates `nodeCatalog` (same registry and order as the "+" menu). Items are HTML5-draggable; it emits `dragStart(type)` / `dragEnd`. The dragged type travels through `WorkflowCanvas.vue` state (`draggedType`), not `dataTransfer` (which is only set because browsers need data to start a drag), so S1 can drive it with `trigger('dragstart' | 'dragover' | 'drop' | 'dragend')`.
- **Drop target:** `ConnectionData` gained optional `dropTarget` (true on every connection while a type is dragged). `ConnectionView.vue` accepts `dragover`/`drop` on the connection's `<g>` (Vue Flow's 20 px interaction path) and on its "+", and emits `drop(insertAt)`; the canvas calls `addCatalogNode(type, insertAt)`, the same call as "+". Nodes and empty canvas have no drop handler, so dropping there does nothing. While dragging, connections draw a pale teal halo under the line (stronger on hover) and carry `data-drop-target="true"`.
- **Test ids and helpers:** `catalog-drawer-toggle`, `catalog-drawer`, `drawer-type[data-type]` (with `catalog-type-icon`, `catalog-type-name`). S1 helpers in `test/support/story.ts`: `openDrawer`, `startDrawerDrag`, `dropFromDrawer(page, type, selector)`, `connectionSelector(id)`. S2: `e2e/catalog-drawer.spec.ts` (`pointOnConnection` finds a screen point on a connection's drawn path; `dragFromDrawer` drags with the real mouse).
- **i18n keys:** `catalog.drawer`, `catalog.drawerHint`.

**Deviations and notes**

- The drawer lists icon and name only; the one-line description is the item's tooltip, to keep all 11 types visible at 1920×1080 without scrolling.
- `e2e/workflow.spec.ts`'s pan test started its drag in the canvas's top-left corner, where the drawer toggle now sits; it now starts 60 px lower, still on empty canvas. For the same reason, after merging ticket 06, `e2e/node-panel.spec.ts`'s deselecting pane click moved from (20, 20) to (20, 60). Later S2 tests should not click or drag the canvas's top-left corner. (After review: `e2e/node-panel.spec.ts` now finds its empty-canvas click point from the layout with `emptyCanvasPoint`, and both specs wait for boxes to settle with `settledBox`, in `e2e/support/layout.ts`.)
- The S2 drag tests were green on first run because the S1 slices had built the drop path; the drag-onto-connection test was mutation-checked (removing the connection's `@drop` turns it red).
