# 09: README and screen-share polish

Spec: `.scratch/certflow-mvp/spec.md`

**What to build:** The repo explains itself and the page holds up on a shared screen. The README covers what CertFlow is and the problem it addresses, a screenshot, the 17-step story, "Real vs simulated", the requirement sources, the architecture (Scenario → playback → views, Drawing Check port), how to run it locally, and "How this was built" linking `GLOSSARY.md`, the ADRs and `.scratch/`. Layout checks prove the three areas fit at 1920×1080 and 1366×768.

**Blocked by:** 03, 04, 06, 07, 08

**Status:** resolved

- [x] README sections as above; live Pages link at the top; no logo or design of a real certification body; the disclaimer and fictional-parties note included.
- [x] Screenshot of the Drawing Check with Revision A's Findings committed and embedded.
- [x] "Real vs simulated" names the scripted playback, scripted Drawing Check, Catalog Node effects and illustrative figures as simulated, and the requirements and their sources as real.
- [x] Mermaid architecture diagram.
- [x] Playwright: at 1920×1080 and 1366×768 the page does not scroll horizontally and canvas, narration panel and project panel are all visible, on the landing overlay, mid-story and on the closing screen.
- [x] A full click-through from Start to the closing screen in both languages shows no missing texts (S1 test).

## Comments

**Shared shapes later tickets extend**

- **README:** `README.md` at the repo root. Its screenshot is `docs/images/certflow-drawing-check.png`, generated from the built page by `pnpm screenshot` (`e2e/readme-screenshot.spec.ts`, step 7 in English with the Drawing tab open). That spec is skipped unless `README_SCREENSHOT` is set, so the normal e2e run and CI never rewrite the committed PNG; rerun `pnpm screenshot` (with `CI=1` if port 4183 is busy elsewhere) after visible changes.
- **S2 screen-share checks:** `e2e/screen-share.spec.ts` (`expectWhollyOnScreen`, `expectThreeAreasOnScreen`, `expectNoHorizontalScroll`), at 1920×1080 and 1366×768, in German and English: landing overlay, mid-story on every project panel tab, closing screen and Back to app.
- **S1 missing-text guard:** `test/no-missing-texts.test.ts` clicks from the landing overlay through every stop (with a send-mail and a wait Catalog Node added), on every tab, through all four document previews to the closing screen, reading the page in both languages each time. A leaf text or `title`/`aria-label`/`placeholder` shown in one language but empty in the other, `undefined`/`null`, an unfilled `{placeholder}` or a raw dictionary key fails it. New views are covered as long as the click-through reaches them.

**Deviations and notes**

- **"All three areas visible on the landing overlay and the closing screen":** both screens replace the three areas by design (tickets 01 and 08; S1 asserts the canvas is absent before Start and the narration panel is absent on the closing screen). The S2 check therefore asserts, at both sizes, no horizontal scroll plus: the landing card, Start demo and footer wholly on screen; mid-story the three areas wholly on screen on every tab; on the closing screen the four figures, the illustrative note, the first audit entry, both buttons and the footer wholly on screen, and the three areas again after Back to app.
- **Closing-screen fix (found by S2):** at 1366×768 Back to app and Restart demo sat below the fold inside the scrolling panel. Now only the audit trail's list scrolls (`src/layout/ClosingScreen.vue`); figures and buttons stay put.
- **Catalog Node placement (ticket 05's open item):** `insertionPosition` (`src/workflow/workflow.ts`) still prefers the gap, then the spot beside the gap's middle; if that spot covers another node (or a frame the new node is not inside), it moves to sit straight beside the source, then the target, 40 px off (`besideNeighbourMargin`: with the usual 8 px the smooth-step connection doubled back over the new node and swallowed clicks on it, which `e2e/node-panel.spec.ts` caught). A node on `order->submitDrawing` now sits under Auftrag instead of over Nachforderungen (S2 case added to `e2e/node-catalog.spec.ts`). If all spots are taken it falls back to the old one; the presenter can drag it.
- The missing-text guard was green on first run (it guards earlier tickets' work); mutation-checked by blanking one English narration and by making a dictionary entry its own key.
- The README screenshot is English (the README's language); the live page opens in German.
- The `Enlarge` dialog from ticket 04 was left as it is.
