# CertFlow

**Live demo: https://arturgrafov.github.io/certflow/** (opens in German; [English](https://arturgrafov.github.io/certflow/?lang=en))

CertFlow is a click-through showcase of a certification body for fire-protection products and protection concepts digitising how it runs a certification project: from the customer's Enquiry, through an AI-assisted Drawing Check of the technical drawings, to the issued Certificate.

> **Disclaimer.** CertFlow is an unofficial, independent demo. It is not a real system, holds no real records and is not affiliated with or endorsed by any certification body. The customer (Nordhafen Intralogistik GmbH), the planner (Brandt & Partner Ingenieure), the product (FlexStore Shuttle), the people and the dates are fictional. The requirements the Findings cite are real and come from published sources (see [Requirement sources](#requirement-sources)).

![CertFlow at step 7: the Workflow canvas with the test-planning subflow, the narration panel, and the Drawing tab showing Drawing Revision A with three red Finding markers confirmed by the expert](docs/images/certflow-drawing-check.png)

## The problem

Certification procedures for fire-protection products and protection concepts still run largely on email, PDFs and manual reviews. Nobody can see at a glance where a procedure stands and who is waiting for whom. The costliest loop is reviewing technical drawings against the guideline: a flaw found late, for example after the fire tests have been booked, costs both sides weeks.

CertFlow shows what a digitised procedure could look like:

- the whole Certification Project as a visible **Workflow**, from the Enquiry to the Certificate
- an AI-assisted **Drawing Check** that proposes Findings early, while an expert decides
- every step traceable with its actor and date, and a **Follow-up Task** for the customer per confirmed Finding

The screen has three areas: the Workflow canvas on top, the narration panel (what just happened, with Next, Back and Reset) bottom left, and the project panel (Tasks, Timeline, Drawing and Documents) bottom right. It is laid out for a 1920×1080 screen share and holds up at 1366×768.

## The story in 17 steps

Each click on **Next** advances one step. The step indicator jumps straight to any step.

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

Next on the last step opens a closing screen with illustrative figures and the full audit trail. Along the way the presenter can drag nodes, and add Catalog Nodes from the Node Catalog onto any connection (send mail, wait for a deadline, human approval, …); playback then stops at them too.

## Real vs simulated

| Simulated | Real |
| --- | --- |
| **Scripted playback.** The Certification Project is a fixed script played back step by step; no workflow engine runs it ([ADR-0001](docs/adr/0001-scripted-not-executed.md)). | **The requirements** behind the three Findings: in-rack sprinkler spacing at most 1.50 m, sprinklers doubled at uprights and cross aisles, three branch lines in a double rack, and the compliant values both drawings keep (cross aisle 150 mm, longitudinal aisle 100 mm, levels 2.0 m apart, K80, RTI < 50, 68 °C, wet system, 60 min). |
| **Scripted Drawing Check.** A loading animation followed by prepared Findings: Drawing Revision A fails with three, Revision B passes. No model runs and no drawing is uploaded. | **Their sources.** Every Finding cites the published SSI Flexi Shuttle sprinkler protection concept (VdS 3115, VdS CEA 4001), linked below and in the page footer. |
| **Catalog Node effects.** A Catalog Node only narrates what it would do ("Mail sent to …"); no mail is sent, no webhook called and no script executed. | **The order of the procedure**, from Enquiry and preliminary meeting through test planning, fire tests and Test Report to the Certificate, follows the published route to a certificate. |
| **Illustrative figures and documents.** The closing screen's figures (days, review loops, Findings caught, messages sent), the dates and the document previews are derived from the fictional script, not measured. | |
| **The parties.** Customer, planner, product and people are fictional. | |

## Requirement sources

- [SSI Flexi Shuttle sprinkler protection concept](https://vds.de/pruefung-anerkennung/technische-pruefstelle/information-innovation/informationen-news/sprinklerschutzkonzept) (VdS 3115, VdS CEA 4001): in-rack spacing ≤ 1.5 m doubled at uprights, levels ≤ 2.0 m, cross aisle ≥ 150 mm, longitudinal aisle ≥ 100 mm, 2/3 branch lines, K ≥ 57, RTI < 50, 68 °C, wet system, 60 min.
- [Der Weg zum VdS-Zertifikat](https://vds.de/pruefung-anerkennung/produkte/der-weg-zum-vds-zertifikat): the order of the certification procedure.

## Architecture

A static Vue 3 + TypeScript app built with Vite and served by GitHub Pages. There is no backend, no persistence and no login.

```mermaid
flowchart LR
  scenario["Scenario (data)<br/>src/scenario/nordhafen.ts<br/>Phases, 17 steps, effects,<br/>Drawing Revisions, Findings, documents"]
  catalog["Node Catalog<br/>src/catalog/nodeCatalog.ts"]
  presenter["Presenter state<br/>Catalog Nodes, node positions"]
  playback["Playback (pure)<br/>src/playback/playback.ts<br/>buildSequence, next / back / jumpTo / reset,<br/>derive = fold of effects"]
  state["ProjectState<br/>current step, tasks, drawings,<br/>timeline, documents"]
  port[["Drawing Check port<br/>src/drawing/drawingCheck.ts"]]
  scripted["scriptedDrawingCheck<br/>(prepared Findings after a delay)"]
  views["Views<br/>Workflow canvas, narration panel,<br/>project panel, closing screen"]

  scenario --> playback
  catalog --> presenter
  presenter --> playback
  playback --> state
  state --> views
  views -- "Next, Back, jump, Reset,<br/>add / edit / remove Catalog Node" --> playback
  views -- "check(revision)" --> port
  scripted -. implements .-> port
```

- **Scenario → Playback → views.** The whole Certification Project is data in one Scenario module. Playback turns it (plus the presenter's Catalog Nodes) into a playback sequence, and the project state at any position is the fold of the steps' effects up to it. Back, Reset and jumping are therefore just a different position. Views only read the derived state and call playback's operations; they never keep their own copy of progress.
- **Drawing Check port.** The views ask an injected `DrawingCheck` for a Drawing Revision's Findings. The page wires a scripted implementation on the injected clock; a real vision model could implement the same interface without touching playback.
- **i18n.** German first, English alongside: Scenario and Node Catalog texts carry both languages, the UI dictionary is typed so a missing key fails typecheck, and the language lives in the URL (`?lang=en`).

## Run it locally

Needs Node 24+ and pnpm (the version is pinned in `package.json`).

```sh
pnpm install
pnpm dev            # http://localhost:5173/
```

Checks, as CI runs them:

```sh
pnpm typecheck && pnpm lint && pnpm test && pnpm build
pnpm exec playwright install chromium   # once
CI=1 pnpm test:e2e  # layout and drag checks against the built page
```

`pnpm screenshot` regenerates the screenshot above from the built page.

Tests use two seams: **S1** (Vitest + happy-dom) mounts the whole app with a fake clock and the scripted Drawing Check and clicks through it like a presenter; **S2** (Playwright) checks only what happy-dom cannot lay out: dragging, and that the three areas fit at 1920×1080 and 1366×768.

## How this was built

CertFlow was built with AI coding agents inside a fixed frame: the owner set the vocabulary, the decisions and the spec; agents implemented one ticket at a time, test-first, and their work was reviewed against the repo's coding standards.

- [`GLOSSARY.md`](GLOSSARY.md): the domain language (Certification Project, Drawing Revision, Finding, Catalog Node, …) used in the UI, the code and the tests.
- [`docs/adr/`](docs/adr/): the decisions, starting with [ADR-0001: the Certification Project is scripted, not executed](docs/adr/0001-scripted-not-executed.md).
- [`.scratch/certflow-mvp/`](.scratch/certflow-mvp/): the [spec](.scratch/certflow-mvp/spec.md) and the [tickets](.scratch/certflow-mvp/issues/), each with the notes its implementer left for the next.
- [`CODING_STANDARDS.md`](CODING_STANDARDS.md) and [`docs/implementer-protocol.md`](docs/implementer-protocol.md): what review enforces, and how an agent builds a ticket.
