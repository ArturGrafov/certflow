# 09: README and screen-share polish

Spec: `.scratch/certflow-mvp/spec.md`

**What to build:** The repo explains itself and the page holds up on a shared screen. The README covers what CertFlow is and the problem it addresses, a screenshot, the 17-step story, "Real vs simulated", the requirement sources, the architecture (Scenario → playback → views, Drawing Check port), how to run it locally, and "How this was built" linking `GLOSSARY.md`, the ADRs and `.scratch/`. Layout checks prove the three areas fit at 1920×1080 and 1366×768.

**Blocked by:** 03, 04, 06, 07, 08

**Status:** ready-for-agent

- [ ] README sections as above; live Pages link at the top; no logo or design of a real certification body; the disclaimer and fictional-parties note included.
- [ ] Screenshot of the Drawing Check with Revision A's Findings committed and embedded.
- [ ] "Real vs simulated" names the scripted playback, scripted Drawing Check, Catalog Node effects and illustrative figures as simulated, and the requirements and their sources as real.
- [ ] Mermaid architecture diagram.
- [ ] Playwright: at 1920×1080 and 1366×768 the page does not scroll horizontally and canvas, narration panel and project panel are all visible, on the landing overlay, mid-story and on the closing screen.
- [ ] A full click-through from Start to the closing screen in both languages shows no missing texts (S1 test).
