# 01: Skeleton, CI and Pages, with the landing overlay and language switch

Spec: `.scratch/certflow-mvp/spec.md`

**What to build:** A visitor opening the GitHub Pages link sees CertFlow's landing overlay: the problem in two or three sentences, what CertFlow changes in three bullets, and **Start demo**. Start demo closes the overlay onto an (empty for now) three-area layout: canvas area on top, narration panel bottom left, project panel bottom right. A DE/EN toggle in the header switches all visible text immediately; German is the default and the choice lives in the `lang` URL parameter. A footer states the unofficial-demo disclaimer, that customer, planner and product are fictional, and credits the published SSI Flexi Shuttle sprinkler protection concept with a link. CI and Pages run on every push. This ticket also lays down the shared test shapes every later ticket uses.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Vite + Vue 3 + TypeScript + Tailwind + Vitest + pnpm app, same tool versions as the owner's earlier showcase; built with base `/certflow/` for GitHub Pages (and for `vite preview`).
- [ ] S1 harness: a mount helper that mounts the complete app with an injected fake clock and a chosen `lang`, used by every behaviour test.
- [ ] S2: Playwright configured against the built page, with one smoke check that the landing overlay renders at 1920×1080.
- [ ] Landing overlay with problem statement, three bullets and Start demo; Start demo reveals the three-area layout (S1 test).
- [ ] DE/EN toggle switches every visible string; DE is default; `?lang=en` opens in English and toggling rewrites the URL parameter (S1 tests).
- [ ] UI text comes from a typed DE/EN dictionary; a key missing in one language fails typecheck.
- [ ] Footer disclaimer and source link visible on the landing overlay and in the app, in both languages.
- [ ] No logo, colour scheme or design of any real certification body; neutral CertFlow style.
- [ ] CI workflow on push and pull request: install, typecheck, lint, test, build, YAML lint of workflows, Playwright.
- [ ] Pages workflow deploys `main` to GitHub Pages; the live URL shows the landing overlay.
- [ ] `pnpm typecheck && pnpm lint && pnpm test && pnpm build && pnpm test:e2e` green.
