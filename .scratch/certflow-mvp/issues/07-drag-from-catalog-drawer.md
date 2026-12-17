# 07: Drag from the catalog drawer onto a connection

Spec: `.scratch/certflow-mvp/spec.md`

**What to build:** Besides "+", the presenter can open a catalog drawer at the side of the canvas and drag a Catalog Node type onto any connection; dropping it inserts the node exactly as "+" would. Dropping on empty canvas does nothing.

**Blocked by:** 05

**Status:** ready-for-agent

- [ ] Catalog drawer lists the same types as the "+" menu, from the same registry.
- [ ] Dragging a type onto a connection inserts and wires the node identically to "+" (S2 Playwright test).
- [ ] Dropping on empty canvas or on a node inserts nothing (S2 Playwright test).
- [ ] Drop target connections are visibly highlighted while dragging.
- [ ] Drawer opens and closes without covering the narration or project panel at 1920×1080.
