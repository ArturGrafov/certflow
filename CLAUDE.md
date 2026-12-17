# CLAUDE.md

CertFlow is a personal showcase project, independent of the helmut.cloud platform. There is no Jira here.

Vocabulary lives in `GLOSSARY.md` and decisions in `docs/adr/`. Read ADR-0001 before touching anything that plays the Certification Project or the Drawing Check.

Building a ticket as an implementer agent: follow `docs/implementer-protocol.md`. Reviewing: apply `CODING_STANDARDS.md`.

## Branding

CertFlow is not affiliated with VdS. Never use the VdS logo, colours or corporate design, and never name VdS in the product or repo name. Citing VdS guidelines (VdS 3115, VdS CEA 4001) as the source of a requirement is fine. The customer, the planner and the product in the scenario are fictional; keep them that way.

## Issue tracker

Specs and tickets are local markdown under `.scratch/<feature-slug>/`, following `~/code/docs/agents/issue-tracker.md`, with two differences here:

- `.scratch/` is **committed**: specs, tickets and their resolutions are part of the visible history. Commit ticket status changes along with the work they describe.
- There is no Jira. The `.scratch/` files are the source of truth.

## Commits and branches

- Push every branch you create to `origin`, so the history is visible on GitHub.
- One commit per finished tdd slice, using Conventional Commit subjects (`feat:`, `fix:`, `test:`, `chore:`, `docs:`, `refactor:`).
- Commit messages carry no `Co-Authored-By` or other AI attribution lines.
- Merge commits use a `merge:` subject, e.g. `merge: ticket NN <title>`.
