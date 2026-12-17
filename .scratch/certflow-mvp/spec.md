# Spec: CertFlow MVP

Status: ready-for-agent

Vocabulary: `GLOSSARY.md`. Decisions: `docs/adr/0001-scripted-not-executed.md`.

## Problem Statement

The owner is sending an unsolicited application to a German certification body for fire-protection products and protection concepts. Its certification procedures still run largely on email, PDFs and manual reviews. The owner wants to show, rather than claim, that they understand that business and can digitise it. They need something they can present over a screen share in an interview, and something they can leave behind as a link for staff to open on their own.

The certification procedure is long: preliminary meeting, order, test planning with technical documentation, a certification plan with an offer, fire and extinguishing tests, test report, assessment and certificate. Its costliest loop is reviewing technical drawings against the guideline. A flaw found late, for example after the fire tests have been booked, costs both sides weeks. Nobody outside the owner's head can see what a digitised version of that procedure would look like.

## Solution

A static web app, **CertFlow**, hosted on GitHub Pages. It plays back one Certification Project step by step, each time the presenter clicks **Next**. ADR-0001: it is scripted, not executed. The project certifies a fictional in-rack sprinkler protection concept, the **FlexStore Shuttle** of the fictional customer **Nordhafen Intralogistik GmbH**, designed by the fictional planner **Brandt & Partner Ingenieure**. The requirements are real. They come from the published SSI Flexi Shuttle sprinkler protection concept (VdS 3115, VdS CEA 4001), which is credited.

The screen has three areas:

- the **Workflow** canvas, where Process Nodes light up as the project advances
- the **narration panel**, which explains what just happened, with Next, Back and Reset
- the **project panel**, with Tasks, Drawing, Timeline and Documents tabs

The highlight is test planning. The customer submits Drawing Revision A. An AI Drawing Check (simulated) marks three Findings in red on a grayscale drawing, and an expert confirms them. CertFlow creates a Follow-up Task for the customer per Finding. Drawing Revision B then passes.

The presenter can also show the tool's flexibility live. They can move nodes, and add Catalog Nodes from the Node Catalog onto any connection, such as "send mail" or "wait for deadline". Playback then narrates those nodes too. A landing overlay frames the problem. A closing screen sums up the project with illustrative figures and an audit trail. The UI is German first, and an EN toggle is kept in the URL.

## User Stories

### Presenter (the owner, over a screen share)

1. As the presenter, I want the app to open on a landing overlay that states the problem and what CertFlow changes, so that I can frame the demo in one sentence before clicking Start.
2. As the presenter, I want a **Start demo** button on the landing overlay, so that the Certification Project begins at its first step when I choose.
3. As the presenter, I want each click on **Next** to advance exactly one step and then stop, so that I can talk through every step at my own pace.
4. As the presenter, I want the narration panel to describe, in two or three sentences, what just happened and who did it (customer, expert, certification body, CertFlow), so that the audience understands the step without my prompting.
5. As the presenter, I want **Back** to undo exactly one step, so that I can repeat a step when someone asks a question.
6. As the presenter, I want **Reset** to return to the very beginning (step 1, the original layout, no Catalog Nodes), so that I can run the demo again cleanly.
7. As the presenter, I want a step indicator with one entry per step that I can click to jump to it, so that I can skip straight to the Drawing Check when time is short.
8. As the presenter, I want jumping to bring the project to exactly the state it would have reached by clicking Next, so that what I show after a jump is consistent.
9. As the presenter, I want the step indicator to show the current step, the steps done and the steps ahead, so that I always know where I am in the story.
10. As the presenter, I want the 17 steps to tell the story in this order:
    1. Enquiry received.
    2. Preliminary meeting held, with limits of use and sizing parameters agreed.
    3. Order received.
    4. The customer submits technical documentation, including Drawing Revision A.
    5. The Drawing Check runs.
    6. The Drawing Check proposes 3 Findings.
    7. The expert confirms them.
    8. 3 Follow-up Tasks are created for the customer.
    9. The customer closes them and submits Drawing Revision B.
    10. The Drawing Check runs again and passes.
    11. The expert signs off the documentation.
    12. The certification plan and offer are sent.
    13. The customer accepts.
    14. The fire and extinguishing tests are run and passed.
    15. The Test Report is written.
    16. The certification body assesses it.
    17. The Certificate is issued.

    That way the story matches the real procedure.
11. As the presenter, I want **Next** on the last step to open a closing screen, so that the demo ends on a summary rather than an idle screen.
12. As the presenter, I want the closing screen to show illustrative figures (elapsed days, review loops, Findings caught before the fire tests, messages sent), clearly labelled as illustrative, so that I can make the business case without claiming false data.
13. As the presenter, I want the closing screen to list the full audit trail of the project, including every Catalog Node that ran, so that traceability is visible as a benefit.
14. As the presenter, I want to leave the closing screen back to the app or restart the demo, so that I can answer follow-up questions on the live screen.

### Workflow canvas

15. As the presenter, I want the Workflow canvas to show one Process Node per Phase, connected in order (Enquiry, Preliminary meeting, Order, Test planning, Certification plan and offer, Fire and extinguishing tests, Test Report, Assessment, Certificate), so that the whole procedure is visible at a glance.
16. As the presenter, I want the Process Node of the current Phase highlighted, finished ones marked done and later ones dimmed, so that the canvas shows the project's progress.
17. As the presenter, I want test planning shown as a subflow (submit Drawing Revision → Drawing Check → expert review → Follow-up Tasks) with a visible loop edge back to "submit", so that the audience sees a loop and a human approval gate.
18. As the presenter, I want the loop edge to light up when the project goes round it the second time, so that the loop is clearly being used.
19. As the presenter, I want to drag any node to a new position, so that I can rearrange the Workflow while talking.
20. As the presenter, I want Process Nodes to have no delete action, so that I cannot break the story by accident.
21. As the presenter, I want to pan and zoom the canvas and fit it back to the screen, so that I can focus on the subflow and return to the overview.

### Node Catalog

22. As the presenter, I want a "+" on each connection that opens the Node Catalog, so that I can add a Catalog Node exactly where I want it.
23. As the presenter, I want the Node Catalog to offer these nodes, each with an icon and a one-line description, so that it feels like a real workflow tool:
    - send mail
    - notify the customer portal
    - wait for a deadline or reminder
    - human approval
    - condition (if/else)
    - create a task
    - generate a document from a template
    - call a webhook or API
    - sign document
    - archive to DMS
    - script
24. As the presenter, I want the chosen Catalog Node to appear on that connection, wired in between its two nodes, so that the Workflow stays connected.
25. As the presenter, I want to open a catalog drawer and drag a node from it onto a connection, as an alternative to "+", so that adding nodes feels natural.
26. As the presenter, I want to select a Catalog Node and edit its label and one or two fields in a side panel (for example the recipient and subject for send mail, the duration for wait), so that I can take an interviewer's suggestion live.
27. As the presenter, I want each Catalog Node type to come with sensible German and English defaults for its fields, so that a node narrates well without any editing.
28. As the presenter, I want playback to stop at a Catalog Node as its own step when the project crosses its connection, with narration built from the node's fields (e.g. "✉ Mail sent to Nordhafen Intralogistik: Reminder test planning"), so that the added node visibly does something.
29. As the presenter, I want a Catalog Node on the loop edge to run each time the loop is taken, so that the loop semantics are honest.
30. As the presenter, I want the script node to light up and be passed through without narration or an extra stop, so that it shows flexibility without pretending to run code.
31. As the presenter, I want to delete a Catalog Node, which rewires its two neighbours directly, so that I can undo an addition.
32. As the presenter, I want Catalog Nodes and moved positions kept when I go Back or jump, and removed only by Reset, so that my live edits survive navigation.
33. As the presenter, I want a Catalog Node added behind the current step to run only after I go Back past it or Reset, never retroactively, so that the history shown stays consistent.

### Project panel

34. As the presenter, I want a Tasks tab listing the current Tasks with their owner (customer, expert, certification body), Phase and status, so that the audience sees who is waiting for whom.
35. As the presenter, I want Follow-up Tasks shown in the Tasks tab, each linked to its Finding, so that the link from Finding to work is visible.
36. As the presenter, I want a Drawing tab showing the current Drawing Revision as a grayscale technical drawing (rack elevation and plan with in-rack sprinklers, branch lines, aisles, dimensions and a title block naming the revision), presented like a PDF page, so that it looks like a real submission.
37. As the presenter, I want the Drawing tab to open automatically while a Drawing Check runs, with a loading animation over the drawing, so that the AI step is the visual focus.
38. As the presenter, I want each proposed Finding marked by a numbered red circle at its place in the drawing, so that the flaw is obvious at a glance.
39. As the presenter, I want a Finding list next to the drawing in which each Finding states the requirement, the measured versus required value and the source (e.g. "In-rack sprinkler spacing 1.80 m, max. 1.50 m (SSI Flexi Shuttle concept, VdS 3115)"), so that the check is credible.
40. As the presenter, I want each Finding to show whether it is proposed or confirmed by the expert, so that the human decision is visible.
41. As the presenter, I want to switch between Drawing Revision A and B in the Drawing tab once B exists, so that I can show the before and after.
42. As the presenter, I want Drawing Revision B to show no red markers and a "check passed" state, so that the success is unmistakable.
43. As the presenter, I want a Timeline tab listing every step that has happened, with its actor and illustrative date, including Catalog Node runs, so that the project history is traceable.
44. As the presenter, I want steps I skipped by jumping marked as skipped in the Timeline, so that the Timeline stays honest after a jump.
45. As the presenter, I want a Documents tab listing the documents produced so far (order confirmation, certification plan and offer, Test Report, Certificate), each openable as a simple rendered preview, so that the paper trail is tangible.
46. As the presenter, I want the Certificate preview to name the fictional customer and product, the guideline basis and a validity of four years, so that the final artefact looks plausible.

### Language and framing

47. As a visitor, I want the app to open in German, so that German-speaking staff read it in their own terms (Anfrage, Vorgespräch, Auftrag, Prüfplanung, Prüfbericht, Zertifikat).
48. As a visitor, I want a DE/EN toggle in the header that switches every visible text immediately, so that English speakers can follow too.
49. As the presenter, I want the language kept in the URL (`?lang=en`), so that I can send a link that opens in English.
50. As a visitor, I want a footer stating that CertFlow is an unofficial demo, that the customer, planner and product are fictional, and that the requirements come from the published SSI Flexi Shuttle sprinkler protection concept (with a link), so that nobody mistakes it for a real system or real records.
51. As a visitor opening the shared link alone, I want the landing overlay and the narration to carry the story without a presenter, so that I understand the demo unaided.
52. As a visitor, I want to see no logo or corporate design of any real certification body, so that CertFlow reads as an independent tool.

### Owner (developer)

53. As the owner, I want every push to `main` built and deployed to GitHub Pages, so that the shared link is always current.
54. As the owner, I want CI to run typecheck, lint, tests, build, a YAML lint of the workflows and the layout checks on every push and pull request, so that the public repo stays green.
55. As the owner, I want the README to explain what CertFlow is, show a screenshot, list what is real and what is simulated, cite the requirement sources, and link the `.scratch/` spec and tickets plus ADRs, so that the repo also shows how I work with agents.
56. As the owner, I want the scenario (steps, narration, Findings, documents) to be data the app plays back, rather than logic scattered through components, so that adding a second scenario later is a data change.
57. As the owner, I want the Drawing Check behind an interface with a scripted implementation, so that a real vision model could be plugged in later without touching playback.

## Implementation Decisions

- **Shape.** A single Vite app (Vue 3, TypeScript, Tailwind, Vitest, pnpm), the same stack and versions as the owner's earlier showcase. It is built static and served by GitHub Pages as a project site under `/certflow/`. There is no backend, no persistence and no login (ADR-0001). A reload brings back the landing overlay. Only the language survives, in the URL.
- **Scenario (data).** One module holds the whole Certification Project as data:
  - the Phases, in order, with their DE/EN names
  - the test-planning subflow nodes and the loop edge
  - the 17 script steps, each with its Phase or subflow node, actor, illustrative date, DE/EN narration and its effects. Effects are Tasks opened or closed, a Drawing Revision submitted, a Drawing Check started or finished, Findings proposed or confirmed, Follow-up Tasks created or closed, documents produced, and the loop edge taken.
  - the two Drawing Revisions with their Findings
  - the documents

  Components never hard-code story content.
- **Playback.** A pure module. It takes the Scenario and the presenter's Catalog Nodes (each attached to one connection), and works out a **playback sequence**. That is the script steps, with a Catalog Node step inserted each time the project crosses that node's connection. A connection crossed twice, such as the loop edge, inserts the node twice. Script nodes add no step. The project state at any position is derived by folding the effects of every step up to it. That makes Back, Reset and jumping trivial and consistent: Back is position − 1, jumping is setting the position, and jumped-over steps are recorded as skipped in the Timeline. Changing the Catalog Nodes recomputes the sequence but keeps the presenter on the same script step, so nothing is ever retroactive. The UI only reads derived state and calls next / back / jumpTo / reset / addCatalogNode / updateCatalogNode / removeCatalogNode.
- **Workflow canvas.** Built on Vue Flow:
  - The Process Nodes and the test-planning subflow come from the Scenario.
  - Node status (done, active, upcoming) comes from playback.
  - Positions start from the Scenario's layout and can be moved by dragging. Positions are presenter state, and Reset restores them.
  - Every connection carries a "+" that opens the Node Catalog. A catalog drawer supports dragging a Catalog Node onto a connection as an alternative.
  - Process Nodes have no delete action. Catalog Nodes do, and deleting one rewires its neighbours.
  - Selecting a Catalog Node opens a side panel for its label and type-specific fields.
- **Node Catalog.** A registry of Catalog Node types, each with an id, icon, DE/EN name and description, its fields with DE/EN defaults, and a narration template built from those fields. The types: send mail, notify customer portal, wait for deadline, human approval, condition, create task, generate document, call webhook, sign document, archive to DMS, script. Script has no fields beyond the label and no narration.
- **Drawing Check port.** An interface that takes a Drawing Revision and returns its Findings, with a scripted implementation that returns the Scenario's Findings for that revision after a delay on the injected clock. Playback derives everything else. The loading animation is shown while the step "Drawing Check runs" is current and the check has not yet returned.
- **Drawings.** Two hand-built SVG drawings in grayscale only, so that red is reserved for Finding markers. Each shows a double rack in elevation and plan, in-rack sprinklers, branch lines, aisles, dimension lines and a title block (customer, product, drawing number, revision, planner, date). They are framed like a PDF page. Findings carry drawing coordinates for their red circle and number.
  - **Revision A** breaks three requirements of the SSI Flexi Shuttle concept:
    1. in-rack sprinklers 1.80 m apart, where at most 1.50 m is allowed
    2. no doubled sprinklers at the uprights or cross aisles
    3. a double rack with 2 branch lines, where 3 are required
  - **Revision B** fixes all three.
  - **Both revisions** keep the compliant values visible: cross aisle 150 mm, longitudinal aisle 100 mm, levels 2.0 m apart, sprinklers K80, RTI < 50, 68 °C, wet system, 60 min operating time.
- **Finding citation.** Each Finding has a rule id, a DE/EN statement, the measured and the required value, and a source: "SSI Flexi Shuttle sprinkler protection concept (VdS 3115, VdS CEA 4001)", linked to the published page.
- **People.** The actors are roles: customer (Nordhafen Intralogistik GmbH), planner (Brandt & Partner Ingenieure), expert, certification body, CertFlow. Fictional personal names may appear on Tasks and documents. No real company appears as a party to the project.
- **i18n.** A small typed dictionary per language, with DE as the default and the language read from and written to the `lang` URL parameter. Scenario and Node Catalog texts carry both languages. A missing key fails typecheck.
- **Framing screens.** The landing overlay gives the problem in two or three sentences, what CertFlow changes in three bullet points, and Start demo. The closing screen shows illustrative figures derived from the playback state, labelled as illustrative. The figures are days from Enquiry to Certificate (from the illustrative dates), review loops, Findings caught before the fire tests, and messages sent by Catalog Nodes. Below them is the full audit trail, with Back to app and Restart demo.
- **Branding.** CertFlow's own neutral visual style. There is no logo, colour or design of any real certification body. The footer carries the disclaimer and the source credit.
- **Layout.** Designed for a 1920×1080 screen share first and usable at 1366×768. The canvas takes the top area, with the narration panel bottom left and the project panel bottom right. Phone layouts are not a goal.
- **CI workflow.** On push and pull request: install, typecheck, lint, tests, build, a YAML lint of the workflows, and the Playwright layout checks.
- **Pages workflow.** On push to `main`: build and deploy to GitHub Pages.
- **README.** What CertFlow is and the problem it addresses, a screenshot, the 17-step story, "Real vs simulated", the requirement sources, the architecture (Scenario → Playback → views, plus the Drawing Check port), how to run it locally, and "How this was built", linking `GLOSSARY.md`, ADRs and `.scratch/`.

## Testing Decisions

- **Good tests** check what the presenter or a visitor can observe, through the mounted app, and survive refactors of internals. They don't assert on private functions, component internals, store shapes or Vue Flow internals.
- **Seam S1, the mounted app (main seam).** Vitest with happy-dom mounts the complete app with an injected fake clock and the scripted Drawing Check. Tests click Start, Next, Back, Reset and step-indicator entries, use "+" on a connection to add Catalog Nodes, edit their fields, delete them, and switch language. They then assert on visible output:
  - narration text
  - the step indicator's current, done and upcoming steps
  - node status on the canvas
  - Tasks and Follow-up Tasks
  - red Finding markers and the Finding list per Drawing Revision
  - Timeline entries, including skipped steps and Catalog Node runs
  - the documents list
  - the closing screen's figures and audit trail
  - the URL's `lang` parameter

  Playback, the Scenario, the Node Catalog and i18n are covered here, without separate unit tests of their internals.
- **Seam S2, the built page in Playwright.** A few checks on what happy-dom cannot lay out: dragging a Process Node moves it, and dragging a Catalog Node from the drawer onto a connection inserts it. At 1920×1080 and 1366×768, the page does not scroll horizontally and the canvas, narration panel and project panel are all visible.
- **Lifecycles tested past their end.** S1 covers Next on the last step (the closing screen), Back from step 1, the loop edge crossed twice with a Catalog Node on it, and a Catalog Node added behind the current step.
- **Prior art:** none in this repo yet. The first ticket sets up the S1 harness (mount helper, fake clock, language helper) and the S2 config, and later tickets reuse them. The owner's earlier showcase uses the same split, with S1 for behaviour and Playwright for layout only.

## Out of Scope

- A real workflow engine, executing the script node, or any Catalog Node having real side effects (no mail is sent).
- A real AI Drawing Check, uploading a real PDF or image, or any call to a model API.
- Any backend, database, persistence of canvas edits across reloads, login or roles.
- More than one scenario, editing the Scenario in the UI, or deleting or rewiring Process Nodes.
- Phone layouts.
- The factory assessment and surveillance of the product route, which ends at the Certificate.
- Any logo, colour or corporate design of a real certification body.

## Further Notes

- The repo is public from the start (`ArturGrafov/certflow`). It contains no secrets: there are none, because nothing calls a paid API.
- Requirement sources: https://vds.de/pruefung-anerkennung/technische-pruefstelle/information-innovation/informationen-news/sprinklerschutzkonzept (the SSI Flexi Shuttle concept: in-rack spacing ≤ 1.5 m doubled at uprights, levels ≤ 2.0 m or ≤ 3.0 m with barriers, cross aisle ≥ 150 mm, longitudinal aisle ≥ 100 mm, 2/3 branch lines, K ≥ 57, RTI < 50, 68 °C, wet, 60 min), plus https://vds.de/pruefung-anerkennung/produkte/der-weg-zum-vds-zertifikat for the order of the procedure.
- Illustrative dates should span about four months, from Enquiry to Certificate, with the drawing loop taking about three weeks.
- The owner gives the verbal intro in interviews. The landing overlay must still stand on its own for visitors with the link.
