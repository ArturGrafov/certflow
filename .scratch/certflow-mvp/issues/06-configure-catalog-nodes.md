# 06: Configuring Catalog Nodes

Spec: `.scratch/certflow-mvp/spec.md`

**What to build:** Selecting a Catalog Node opens a side panel where the presenter edits its label and one or two type-specific fields (send mail: recipient, subject; wait: duration; human approval: approver; generate document: template; call webhook: URL; and so on). The node on the canvas shows the new label, and its narration when playback reaches it uses the entered values, so an interviewer's suggestion can be added live.

**Blocked by:** 05

**Status:** ready-for-agent

- [ ] Side panel opens on selecting a Catalog Node, closes on deselect; Process Nodes open no editing panel.
- [ ] Each type's fields come from the Node Catalog registry, prefilled with defaults in the current language.
- [ ] Edited label shows on the canvas node (S1 test).
- [ ] Narration and Timeline entry use the edited values when playback reaches the node (S1 test).
- [ ] Edits survive Back and jumps; Reset discards them with the node (S1 test).
- [ ] Panel labels in DE and EN; presenter-entered values are shown as typed in both languages.
