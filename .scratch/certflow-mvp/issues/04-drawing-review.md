# 04: Drawing review

Spec: `.scratch/certflow-mvp/spec.md`

**What to build:** The Drawing tab shows the current Drawing Revision as a grayscale technical drawing framed like a PDF page: a double rack in elevation and plan with in-rack sprinklers, branch lines, aisles, dimensions and a title block (customer, product, drawing number, revision, planner, date). When the Drawing Check step is current, the tab opens automatically and a loading animation runs over the drawing until the scripted check returns. Revision A then shows three numbered red circles at the flaws and a Finding list: in-rack sprinkler spacing 1.80 m (max. 1.50 m), missing doubled sprinklers at uprights/cross aisles, double rack with 2 branch lines (3 required), each with measured vs required value and the source (SSI Flexi Shuttle sprinkler protection concept, VdS 3115, VdS CEA 4001, linked). Findings show proposed, then confirmed after the expert step. Follow-up Tasks in the Tasks tab link to their Finding. Revision B shows no markers and a "check passed" state; once B exists the presenter can switch between A and B.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] Drawing Check port: takes a Drawing Revision, returns its Findings; scripted implementation returns the Scenario's Findings after a delay on the injected clock.
- [ ] Loading animation visible while the check step is current and the check has not returned; advancing the fake clock reveals the result (S1 test).
- [ ] Both SVG drawings use grayscale only; red is used only for Finding markers.
- [ ] Revision A shows exactly three numbered red markers at their Scenario coordinates and a Finding list with statement, measured/required value and linked source (S1 test).
- [ ] Each Finding shows proposed before the expert step and confirmed after it (S1 test).
- [ ] Follow-up Tasks link to their Finding; selecting one highlights its marker (S1 test).
- [ ] Revision B shows no markers and "check passed"; A/B switch available once B exists (S1 test).
- [ ] Compliant values visible in both revisions: cross aisle 150 mm, longitudinal aisle 100 mm, levels 2.0 m apart, K80, RTI < 50, 68 °C, wet system, 60 min.
- [ ] Back and jumping into and out of the check steps show the correct revision and Finding state (S1 test).
- [ ] All texts in DE and EN.
