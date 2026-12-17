# Implementer protocol

How an implementer agent builds one ticket from `.scratch/<feature>/issues/`. The orchestrator's brief names the ticket and the integration branch; this file is everything else.

1. **Read** the ticket, the spec it links, and the `## Comments` of every resolved ticket it is blocked by. Those Comments carry the shared shapes (harness, Scenario, playback, registries) you extend. Check `CODING_STANDARDS.md` for the judgement calls review will apply, and `GLOSSARY.md` for names.
2. **Base**: `git fetch`, then confirm HEAD contains `origin/<integration-branch>`; reset onto it if not. Work on `ticket/<NN>-<slug>`.
3. **Build** with the `tdd` skill, one red-green slice at a time, at the seams the spec's Testing Decisions name (S1 mounted app, S2 Playwright for layout and drag only).
4. **Commit** per slice with a Conventional Commit subject (see `CLAUDE.md`).
5. **Done** when `pnpm typecheck && pnpm lint && pnpm test && pnpm build` is green, `pnpm test:e2e` is green where the ticket touches layout or dragging, and every acceptance criterion holds. Tick the criteria, set `**Status:** resolved`, append a `## Comments` note naming what later tickets must know (locations and names of shared shapes, deviations from the ticket and why), and commit it.
6. **Hand back**: merge the tip of `origin/<integration-branch>` into your branch, re-run the checks, push your branch. The orchestrator merges into the integration branch; you report branch, final SHA, check results and notes.
