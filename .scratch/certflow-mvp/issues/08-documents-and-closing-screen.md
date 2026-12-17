# 08: Documents tab and closing screen

Spec: `.scratch/certflow-mvp/spec.md`

**What to build:** The Documents tab lists the documents produced so far (order confirmation, certification plan and offer, Test Report, Certificate), each openable as a simple rendered preview. The Certificate names Nordhafen Intralogistik GmbH, the FlexStore Shuttle, the guideline basis (VdS 3115, VdS CEA 4001) and a validity of four years. Next on step 17 opens the closing screen: illustrative figures derived from playback state, labelled as illustrative (days from Enquiry to Certificate, review loops, Findings caught before the fire tests, messages sent by Catalog Nodes), the full audit trail including Catalog Node runs, and Back to app / Restart demo.

**Blocked by:** 02, 05

**Status:** ready-for-agent

- [ ] Documents appear in the tab at the step that produces them and disappear on Back past it (S1 test).
- [ ] Each document opens a preview in DE or EN; the Certificate shows customer, product, guideline basis and four-year validity (S1 test).
- [ ] Next on step 17 opens the closing screen (S1 test).
- [ ] Figures are derived from playback state (e.g. adding two send-mail nodes changes "messages sent") and visibly labelled as illustrative (S1 test).
- [ ] Audit trail lists every step and Catalog Node run in order, with skipped steps marked (S1 test).
- [ ] Back to app returns to step 17 with state intact; Restart demo equals Reset and returns to the landing overlay or step 1 (S1 test).
- [ ] All texts in DE and EN.
