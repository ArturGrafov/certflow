# 01: Skeleton, CI and Pages, with the landing overlay and language switch

Spec: `.scratch/certflow-mvp/spec.md`

**What to build:** A visitor opening the GitHub Pages link sees CertFlow's landing overlay: the problem in two or three sentences, what CertFlow changes in three bullets, and **Start demo**. Start demo closes the overlay onto an (empty for now) three-area layout: canvas area on top, narration panel bottom left, project panel bottom right. A DE/EN toggle in the header switches all visible text immediately; German is the default and the choice lives in the `lang` URL parameter. A footer states the unofficial-demo disclaimer, that customer, planner and product are fictional, and credits the published SSI Flexi Shuttle sprinkler protection concept with a link. CI and Pages run on every push. This ticket also lays down the shared test shapes every later ticket uses.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] Vite + Vue 3 + TypeScript + Tailwind + Vitest + pnpm app, same tool versions as the owner's earlier showcase; built with base `/certflow/` for GitHub Pages (and for `vite preview`).
- [x] S1 harness: a mount helper that mounts the complete app with an injected fake clock and a chosen `lang`, used by every behaviour test.
- [x] S2: Playwright configured against the built page, with one smoke check that the landing overlay renders at 1920×1080.
- [x] Landing overlay with problem statement, three bullets and Start demo; Start demo reveals the three-area layout (S1 test).
- [x] DE/EN toggle switches every visible string; DE is default; `?lang=en` opens in English and toggling rewrites the URL parameter (S1 tests).
- [x] UI text comes from a typed DE/EN dictionary; a key missing in one language fails typecheck.
- [x] Footer disclaimer and source link visible on the landing overlay and in the app, in both languages.
- [x] No logo, colour scheme or design of any real certification body; neutral CertFlow style.
- [x] CI workflow on push and pull request: install, typecheck, lint, test, build, YAML lint of workflows, Playwright.
- [ ] Pages workflow deploys `main` to GitHub Pages; the live URL shows the landing overlay.
- [x] `pnpm typecheck && pnpm lint && pnpm test && pnpm build && pnpm test:e2e` green.

## Comments

**Shared shapes later tickets extend**

- **S1 mount helper:** `test/support/mountApp.ts` exports `mountApp({ clock?, lang? })`, which sets the URL's `?lang=` (none when `lang` is omitted, i.e. German), mounts the whole `App.vue` attached to `document.body` and returns `{ page, clock }`. `urlLang()` reads the current URL's `lang` parameter. Add new injected fakes (the scripted Drawing Check, etc.) as further `MountAppOptions` with defaults, so existing tests stay untouched. Auto-unmount between tests is in `test/support/setup.ts`.
- **Fake clock:** `test/support/fakeClock.ts` (`FakeClock`, `advance(ms)`), implementing `Clock` from `src/clock.ts` (`systemClock` in the page). ESLint forbids `Date.now`, `new Date()`, `setTimeout`, `setInterval` and `performance.now` in `src/` outside `src/clock.ts`: read time through the injected clock.
- **Injected deps:** `src/deps.ts` (`AppDeps`, `provideDeps`, `useDeps`). Only `clock` so far; the Drawing Check port belongs here.
- **i18n:** `src/i18n/dictionary.ts` holds the UI dictionary: `de` (the source of keys, `as const`), `en: Dictionary`, `MessageKey`. A key missing from or added to `en` fails typecheck (guarded by `test/dictionary.test.ts`). `src/i18n/i18n.ts`: `provideI18n()` (called once in `App.vue`), `useI18n()` returning `{ lang, t, setLang }`, `Lang = 'de' | 'en'`, `langs`. `setLang` rewrites `?lang=` with `history.replaceState`. Scenario and Node Catalog texts should carry their own DE/EN pairs and be picked by `lang`, not go through this dictionary.
- **Sources:** `src/sources/sources.ts` (`sources.sprinklerConcept`, the published SSI Flexi Shuttle concept URL); Findings should cite it from there. Its title is the dictionary key `footer.sourceTitle`.
- **Layout:** `App.vue` is header (`LanguageToggle`) / main / `PageFooter`. Main shows `LandingOverlay` until Start demo, then the three areas with `data-testid` `canvas-area`, `narration-panel`, `project-panel` (canvas on top, 3fr / 2fr rows; bottom split in two columns). Other test ids: `landing`, `start-demo`, `lang-de`, `lang-en`. Header and footer stay visible on the landing overlay.
- **S2:** `playwright.config.ts` builds and serves the page with `vite preview` under `/certflow/` on port **4183** (not 4173, so it does not reuse another local preview server), Chromium only. Specs in `e2e/`; `e2e/landing.spec.ts` is the 1920x1080 smoke check.
- **Style:** neutral slate with a teal accent. Red is kept free for Finding markers.

**Deviations and notes**

- Tool versions, configs, `FakeClock`, the deps pattern and both workflows are copied from the owner's earlier showcase (with base `/certflow/`).
- The Pages criterion is unticked: it can only be verified after merge to `main`. GitHub Pages is not yet enabled on `ArturGrafov/certflow` (the Pages API returned 404); the owner must set Settings > Pages > Source to "GitHub Actions" before the first deploy succeeds.
- `yamllint` is not installed locally; the workflows were linted with `yamllint --strict` from a throwaway venv. CI uses the runner's preinstalled `yamllint`.
- The dictionary guard and the Playwright smoke check were green on first run, because they guard behaviour built in the preceding slices.
