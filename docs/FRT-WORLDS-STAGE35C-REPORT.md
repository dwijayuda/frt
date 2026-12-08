# Stage 3.5c — Reference-Driven Product UI/UX

Status: IMPLEMENTING / VERIFYING (Slice A). No visual acceptance or release authorization.

## Accepted baseline and scope

Maintainer approved Stage 3.5b at `8f93cc8d9b95c8a9e9fe9f64d8c26ecd85c4157d` on 2026-12-08 WIB and authorized merging [PR #26](https://github.com/dwijayuda/frt/pull/26) and Stage 3.5c only. Merge `c51342cd74055f642b52c588583df29cac9aceca` compared with the approved SHA has zero changed files. [Exact PR CI](https://github.com/dwijayuda/frt/actions/runs/48057870698) and [push CI](https://github.com/dwijayuda/frt/actions/runs/48057862873) passed. New branch: `feature/worlds-product-navigation`. Stage 3.5d and Stage 4 remain locked.

Keep the existing model versions, default, deterministic clock, archive, consent, privacy and replay semantics, all 32 authored residents, original v14 watercolor and earlier replay artwork, offline edition and strict Stage 3.5b optimized-build gates (complete hosted <12,000,000 bytes and smaller than both baselines, cold load <3,000,000 bytes, exact cross-browser canvas pixels). No new production scene or institution, no deployment. Design-only reference elements must not become fictitious facts.

## References and baseline review

- [Life Journeys reference register](https://github.com/dwijayuda/frt/blob/c721bf37b872bff9e2ddfc7078cd00764cf568bc/worlds/art/LIFE-JOURNEYS-REFERENCES.md) identifies R1 relationship/journal/mobile, R2 path and occlusion, R3 motion/expression, R4 cast, R5 revised Riverside, R6 original Riverside, R7 Hill Campus, R8 Night Market, R9 deeper UI and R10 sidebar. [UX specification](https://github.com/dwijayuda/frt/blob/c721bf37b872bff9e2ddfc7078cd00764cf568bc/worlds/art/LIFE-JOURNEYS-UX.md) describes warm paper, sage selection, compact playback, scene-first layout, portrait inspector, journal and timeline, responsive navigation. The source register says five newer boards were not transferred as binaries in PR #20; do not claim their archival or exact reinspection. The archived five originals and subsequent attachment set still need direct side-by-side image comparison at this stage. [Stage 3.5a report](FRT-WORLDS-STAGE35A-REPORT.md#references-and-next-gate) records later review of eight attachments.
- [Accepted actual gameplay captures](https://github.com/dwijayuda/frt/actions/runs/48057870698/artifacts/16167671638) are the baseline visual evidence, not captures of the new UI. [Accepted hosted build](https://github.com/dwijayuda/frt/actions/runs/48057870698/artifacts/16165798563) and [offline build](https://github.com/dwijayuda/frt/actions/runs/48057870698/artifacts/16167665680) preserve the same canonical artwork.
- Source audit: app hash routing preserves Town session across its five sections; mobile fixed bottom nav and desktop masthead already exist; calendar and historical drawer are separate; map actor and renderer modules are separate; the toolbar previously had a plain status label with no persistent active-trajectory label. Small controls and focus near the mobile fixed navigation are initial risks. Preserve existing route names, selectors and accessible operation. Use existing CSS rather than adopting a new framework or introducing additional visual payload.

## Slice A — explicit simulation context

Implemented:
- Existing status is now a polite status region, updated only on text change. Existing live/paused/busy/history states drive a textual, paper-toned status treatment. Original versus alternate trajectory is labeled from the existing branch state. A historical-only notice explains that inspection is read-only and points to existing return/branch actions.
- Simulation playback is an accessible named group. Compact mobile layout, 44px playback/inspector controls, 48px bottom navigation and focus scroll margin; secondary Research Desk navigation visually distinguished without removing it.
- Browser regression asserts read-only notice, alternate/original trajectory, return, and repeated historical branch actions. Additional test covers 320/360/390/412/768/1024/1440 CSS px, page overflow, mobile hit targets, keyboard activation, same paused clock across section navigation, and actual 390/1440 screenshots.

Changes confined to Town layout, UI projection, CSS, tests and docs. No world-state mutation, new dependency, art modification, model version, or new simulation event. These are initial reviewable changes, not the full redesign.

## Acceptance and remaining work

| Gate | Slice A status |
| --- | --- |
| Accepted Stage 3.5b baseline identity | PASS (zero changed files from approved SHA to merge) |
| New playback/branch labels and navigation source | IMPLEMENTED; CI pending |
| Full unit, Lean, Chromium/Firefox and static lab tests | NOT YET VERIFIED at new head |
| Hosted/offline, exact asset and replay parity, size/cold load | NOT YET VERIFIED at new head |
| Desktop/mobile screenshot comparison against actual boards | NOT RUN at new head |
| Map-first composition and compact authorized timeline | OPEN; refine after actual screenshot review |
| Resident inspector, authorized directional relationships and journal information hierarchy | OPEN |
| Historical branching and clear live context | Slice A implemented; further visual review and usability needed |
| Accessibility (contrast, keyboard, screen reader, reduced motion, touch), all seven widths in both browsers | Initial regression added; NOT YET VERIFIED; remaining full audit open |
| Maintainer approval | PENDING |

Next: recover exact PR head and CI, fix all failures before expanding. Inspect actual matched seed/tick 390px and 1440px captures against the reference boards and accepted baseline. Audit focus order and persistent navigation, tune scene/inspector/timeline proportions without changing actor geometry, refine journal and directional relationship cards using only authorized records, capture and test both browsers at all seven widths. Continue Stage 3.5c until all gates pass; no release or 3.5d without separate explicit authorization.
