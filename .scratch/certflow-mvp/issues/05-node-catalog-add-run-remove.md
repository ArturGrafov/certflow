# 05: Node Catalog: add, run and remove Catalog Nodes

Spec: `.scratch/certflow-mvp/spec.md`

**What to build:** Every connection on the Workflow carries a "+". Clicking it opens the Node Catalog: send mail, notify customer portal, wait for deadline, human approval, condition, create task, generate document, call webhook, sign document, archive to DMS, script, each with icon and one-line description. The chosen Catalog Node is inserted on that connection and wired between its neighbours. When playback crosses that connection, the Catalog Node becomes its own Next stop with narration from its default fields (e.g. "✉ Mail an Nordhafen Intralogistik gesendet: Erinnerung Prüfplanung"), logged in the Timeline. On the loop edge it runs each time the loop is taken. The script node lights up and is passed through silently. Catalog Nodes can be deleted, rewiring their neighbours. They survive Back and jumps; Reset removes them. A node added behind the current step never runs retroactively.

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] Node Catalog registry: per type an id, icon, DE/EN name and description, fields with DE/EN defaults, and a narration template; script has no narration.
- [ ] Playback computes the playback sequence from script steps plus Catalog Nodes; adding/removing nodes keeps the presenter on the same script step.
- [ ] "+" on a connection → choose a type → node appears wired in (S1 test).
- [ ] Crossing the connection stops at the Catalog Node with default narration and a Timeline entry (S1 test).
- [ ] A Catalog Node on the loop edge runs twice in a full playthrough (S1 test).
- [ ] Script node lights up but adds no stop and no narration (S1 test).
- [ ] A node added behind the current step does not appear in the Timeline until playback crosses it again after Back or Reset (S1 test).
- [ ] Deleting a Catalog Node rewires its neighbours; Process Nodes still cannot be deleted (S1 test).
- [ ] Catalog Nodes persist through Back and jump; Reset removes them (S1 test).
- [ ] `## Comments` names the registry and Catalog Node shapes for tickets 06–08.
