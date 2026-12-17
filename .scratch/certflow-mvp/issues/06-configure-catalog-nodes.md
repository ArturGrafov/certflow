# 06: Configuring Catalog Nodes

Spec: `.scratch/certflow-mvp/spec.md`

**What to build:** Selecting a Catalog Node opens a side panel where the presenter edits its label and one or two type-specific fields (send mail: recipient, subject; wait: duration; human approval: approver; generate document: template; call webhook: URL; and so on). The node on the canvas shows the new label, and its narration when playback reaches it uses the entered values, so an interviewer's suggestion can be added live.

**Blocked by:** 05

**Status:** resolved

- [x] Side panel opens on selecting a Catalog Node, closes on deselect; Process Nodes open no editing panel.
- [x] Each type's fields come from the Node Catalog registry, prefilled with defaults in the current language.
- [x] Edited label shows on the canvas node (S1 test).
- [x] Narration and Timeline entry use the edited values when playback reaches the node (S1 test).
- [x] Edits survive Back and jumps; Reset discards them with the node (S1 test).
- [x] Panel labels in DE and EN; presenter-entered values are shown as typed in both languages.

## Comments

**Shared shapes later tickets extend**

- **Side panel:** `src/catalog/CatalogNodePanel.vue` (prop `node: CatalogNode`, emits `close`), rendered by `WorkflowCanvas.vue` as an overlay on the canvas's **right** edge (`absolute right-2 top-2 bottom-2`, `w-64`, `z-10`). Ticket 07's catalog drawer should sit on the left edge (the zoom controls are bottom-left, so above them) or otherwise avoid the right 17rem.
- **Selection:** the canvas keeps `selectedId` (UI state, not project progress) set by Vue Flow's `@node-click` (Catalog Nodes only; a Process Node click clears it) and cleared by `@pane-click` and the panel's close button. The panel's node is looked up in `catalogNodes`, so deleting the node or Reset closes the panel with nothing extra.
- **Editing:** every input writes straight through `usePlayback().updateCatalogNode(id, { label } | { values: { [fieldId]: value } })` on `input`; inputs show `useCatalogText().label/fieldValue`, so untouched fields follow the language and typed ones stay as typed. Editing the stop the presenter stands on re-narrates it in place (same step).
- **Test ids/helpers:** `node-panel` (`aria-label` = `nodePanel.title`, `data-node-id`), `node-panel-input` (label row; field rows carry `data-field-id`) with `node-panel-input-label`, `node-panel-close`. `test/support/story.ts`: `selectNode(page, id)`, `clickCanvas(page)`, `nodePanel(page)` → `{ label, value }[] | null`, `editNodeField(page, label, value)`. S1: `test/configure-catalog-nodes.test.ts`; S2: `e2e/node-panel.spec.ts` (1366×768: panel inside the canvas, Backspace in an input edits text and does not delete the node, zoom controls still clickable).
- **i18n keys:** `nodePanel.title`, `nodePanel.label`, `nodePanel.close`, `nodePanel.simulated` (a one-line note in the panel that the node only narrates).

**Deviations and notes**

- An emptied label or field is kept as typed (empty), not reverted to the default: reverting would refill the input while the presenter is typing.
- `updateCatalogNode` needed no change; most S1 tests were green once the first slice wired the inputs, and each was mutation-checked (dropping the write-through, not recomputing the sequence on update, not clearing nodes on Reset, hard-coding a panel label, ignoring the close event all turn them red).
- The selection is not passed back into Vue Flow's `selected`; Vue Flow's own selection still drives Backspace-delete of the clicked node.

