# 03: Workflow canvas

Spec: `.scratch/certflow-mvp/spec.md`

**What to build:** The top area shows the Workflow: one Process Node per Phase connected in order (Anfrage, Vorgespräch, Auftrag, Prüfplanung, Zertifizierungsplan & Angebot, Brand- und Löschversuche, Prüfbericht, Bewertung, Zertifikat), with Prüfplanung expanded into its subflow (Drawing Revision einreichen → Drawing Check → Expertenprüfung → Follow-up Tasks) and a visible loop edge back to "einreichen". As the presenter clicks Next/Back/jumps, the active node is highlighted, finished nodes marked done, later ones dimmed; the loop edge lights up when the project takes it. The presenter can drag any node, pan, zoom and fit the view. Process Nodes have no delete action.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] Built on Vue Flow; nodes, edges and initial layout come from the Scenario, not the component.
- [ ] Node status (done / active / upcoming) follows playback through Next, Back, jump and Reset (S1 tests assert visible status).
- [ ] The loop edge is visibly marked as taken after step 9 and stays so after (S1 test).
- [ ] Process Nodes expose no delete action, including via keyboard (S1 test).
- [ ] Dragging a Process Node moves it (S2 Playwright test); Reset restores the initial layout.
- [ ] Pan, zoom and a fit-to-screen control work.
- [ ] Node labels in DE and EN.
- [ ] `## Comments` names how edges are identified, for ticket 05 to attach Catalog Nodes.
