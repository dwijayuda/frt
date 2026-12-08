# Stage 3.5c — Reference-Driven Product UI/UX

Status: IMPLEMENTING / VERIFYING (Slice D). No visual acceptance or release authorization.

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


## Slice A exact-head checkpoint (accepted for continuation, not visual approval)

At `1f63f4fdd9b371c8d0ac44c3312744188f5026e2`, [PR CI](https://github.com/dwijayuda/frt/actions/runs/48061569026) and [push CI](https://github.com/dwijayuda/frt/actions/runs/48061530145) completed successfully. Push logs: 182 unit tests, 76 Chromium and 76 Firefox tests. Independently downloaded visual archive and distribution audit match published SHA-256 and ZIP CRC; inspected the new 390 and 1440 CSS px calendar Town captures. Complete hosted optimized distribution 11,743,014 bytes vs same-source canonical 11,962,102 and accepted baseline 11,959,758, retaining 140 character files including 44 historical-only assets. [Audit](https://github.com/dwijayuda/frt/actions/runs/48061530145/artifacts/16167334463) · [Visual review](https://github.com/dwijayuda/frt/actions/runs/48061530145/artifacts/16168239105). Slice A changed the approved Stage 3.5b hosted size by +2,177 bytes, still within gates. New artifact-level independent pixel/replay verification is deferred to final Stage 3.5c head; existing automated regressions passed.

Directly reviewed the five archived reference images and accepted baseline captures; findings in [PR #27 reference audit](https://github.com/dwijayuda/frt/pull/27#issuecomment-7517274002). Slice A calendar captures confirm the map starts around y=498 at 390×900 and y=284 at 1440×900 for the initial calendar preview. The newer unarchived reference boards have not yet been retrieved. Baseline and current captures should be compared using the same scenario, model, seed, slot and resident; do not compare different calendar times as pixel parity.

## Slice B — compact map-first chrome and existing resident identity

- Group the existing calendar advance form and recorded-history drawer in a responsive container. Side-by-side at desktop widths when collapsed; expanded drawers use full rows; phone inputs wrap while retaining their DOM order and accessible labels. No duplication, loss of date controls, or cropping of the panorama.
- Move the map inspector's existing authored occupation/pronouns into its portrait/name/age header. The fuller resident profile remains available in the existing perspective. No fabricated goals, trait tags or opinions.
- Make the existing recorded public timeline's scope explicit (town-wide vs followed resident), and link to Events. The actual public feed query remains unchanged, no private cues or future events added.
- Add a browser regression importing the seed-73 calendar slot-42 record, selecting resident 0, checking layout at all seven widths, capturing 390/1440 screenshots, verifying timeline scope and navigation and comparing canonical exported replay after those actions.
- Source changes restricted to presentation, tests and docs. No new deps or changes to model/kernel/art. Slice B exact-head tests and measured layout gains pending; do not assert the map has moved by a particular number of pixels until captures are inspected.

Next: inspect exact-head CI and new captures, fix failures, measure map position relative to matched Slice A scenario, then refine the authorized resident journal and directional relationship interface, compact public timeline and remaining first-fold/accessibility issues. Retain strict hosted and cold-transfer gates. No deployment or later stage.


## Slice B correction and matched visual review

Exact head `df0c87297792708b484219978d3e8542b4565909`: [PR CI](https://github.com/dwijayuda/frt/actions/runs/48063622874) and [push CI](https://github.com/dwijayuda/frt/actions/runs/48063617701) failed Worlds; Lean and static laboratory passed. Both browsers reported 76 passed and one failure in the same legacy scenery-switch test, which queried the previous combined heading `Event Timeline Public events`. The new scope test and its export equality passed. Corrected the semantic structure: stable heading `Event Timeline`, separate visible scope metadata referenced via aria-describedby, strengthened old and new regressions to verify heading, accessible scope and prior replay behavior. No test removed or engine change. Corrected head awaits fresh CI.

Independently downloaded the failed-head [visual archive](https://github.com/dwijayuda/frt/actions/runs/48063622874/artifacts/16168574139), verified SHA-256 `04dd1ae3b40142038b3c65f8c00d7429640aa32f3b5c84d82d4c4f1efb954242` and all ZIP CRCs. Directly inspected matched Chromium Slice A/B calendar preview captures (same displayed clock 2028-02-28 Afternoon, same selected Rina and district counts). Panorama top approximately 284→229 px at 1440×900 and 498→475 px at 390×900; 55 and 23 px gains respectively. Desktop inspector identity is clearer; mobile portrait appears above fixed navigation but activity is still below it; desktop timeline is still below fold. These captures precede semantic correction and are not release acceptance. New seed-73 slot-42 captures are present in both browser folders; compare at final head. Full mobile-first composition still open.

Five follow-up boards recovered and visually inspected from prior user uploads, as recorded in [PR #27 reference recovery](https://github.com/dwijayuda/frt/pull/27#issuecomment-7517549960). Visual correspondence, not original registered WebP byte identity. Scope and query authorization audit complete; Slice C implementation stays gated on corrected Slice B passing.


## Slice B corrected exact-head checkpoint

At `a0112f39d98e00447adb31b57fc1d8016be2d01c` both [PR CI](https://github.com/dwijayuda/frt/actions/runs/48067395883) and [push CI](https://github.com/dwijayuda/frt/actions/runs/48067388286) passed all jobs. PR logs confirm 182 units, 77 Chromium and 77 Firefox tests; the hosted audit target passed. [Visual](https://github.com/dwijayuda/frt/actions/runs/48067395883/artifacts/16171481048), [hosted audit](https://github.com/dwijayuda/frt/actions/runs/48067395883/artifacts/16171551957), [hosted build](https://github.com/dwijayuda/frt/actions/runs/48067395883/artifacts/16171317623). This clears the implementation gate for Slice C, not final visual acceptance.

## Slice C — directional records and resident journal

Implemented explicit public vs selected resident scope, existing pair portraits with textual role labels and an arrow only for the selected-resident direction, current recorded date cutoff, and clearer paper timeline. Journal identifies its owner, cutoff and known records; differentiates appointments from accomplished activities. No invented first-person diary, dialogue, metrics, reciprocal feelings or new data. Existing queryChronicle and relationshipEpisodes remain unchanged; scope remains controlled by the existing perspective and resident selectors.

Found an inherited stale DOM issue: directional record markup was only regenerated when Relationships was active, leaving previously selected private records in a hidden panel after navigation. Clear that panel on exit, and clear journal owner/cutoff when inactive. No new disclosure permissions. Existing journal records were already cleared when inactive.

Extended the existing seed-73 slot-32 browser fixture to check exact authorized row text against queryChronicle for journal, public pair, selected direction and reverse direction; owner and cutoff labels; no stale hidden private pair or journal markup; seven widths with desktop capture; export equality after navigation. No tests removed. New implementation and tests are unverified pending exact-head CI. Further review must include journal and directional screenshots in both engines, keyboard/contrast/axe, all required width checks, complete replay/artwork/size gates. Map-first mobile compactness, desktop timeline first-fold placement, research/what-if presentation and final independent artifact checks remain open. No merge or release.


## Slice C correction and actual visual review

At `01e8ea4d8fa5785816670e460faf3cc38e33a138` [PR CI](https://github.com/dwijayuda/frt/actions/runs/48071964138) and [push CI](https://github.com/dwijayuda/frt/actions/runs/48071958720) failed Worlds while Lean/static lab passed. Both runs: 182/182 units and 76 passed + 1 failed in each browser. The failure is the existing whole-cast identity test at town-cast.spec.mjs:222: it expected exact resident name "Rina" from the entire figure, which now includes the added role label ("RinaResident"). The expanded seed-73 authorization and replay fixture passed. Corrected pair captions by separating exact identity and role into independently testable elements with whitespace. Preserve all 32 resident name, portrait, episode, journal and event checks; add exact role checks for both public and reversed directional views. No model, artwork, authorization rules or existing test removed. Fresh exact-head verification required before Slice D.

Independently downloaded [failed-head visual archive](https://github.com/dwijayuda/frt/actions/runs/48071964138/artifacts/16174355031), SHA-256 `152e22aeadfe27e18a237348d87df6ae55571960e7e16c2d39ffd9d7d0a0a6f5`, matching published digest; all ZIP CRCs valid. Both browser folders include mobile journal and mobile/desktop directional record captures. Inspected Chromium mobile directional, Firefox mobile journal and Firefox desktop directional: the pair arrows, resident roles, authorized date cutoff and recorded-event timeline are visible; mobile perspective select truncates its long selected label, and date tools occupy ~154px above the content. The full-page mobile captures contain fixed navigation at the captured viewport boundary, not evidence of scrolling obstruction. These captures predate correction, not final visual acceptance. Follow-up: shorter scope label while preserving accessible name and selection semantics; prioritize compact mobile date tools across all Town screens. Local Chromium navigation to a loopback server was blocked by administrator policy (ERR_BLOCKED_BY_ADMINISTRATOR), so no local disclosure prototype measurement is claimed. Verified corrected Slice B hosted ZIP digest and CRC, 184 entries. Use actual GitHub CI captures for new measurements. See [Slice D plan](https://github.com/dwijayuda/frt/pull/27#issuecomment-7518796959). No later stage.


## Corrected Slice C exact-head verification

At `2700f888452d1306553e13e0b9d226dd7e539959`, [PR CI](https://github.com/dwijayuda/frt/actions/runs/48073917008) and [push CI](https://github.com/dwijayuda/frt/actions/runs/48073909182) passed all jobs. 182 units, 77 Chromium, 77 Firefox. Independently downloaded [distribution audit](https://github.com/dwijayuda/frt/actions/runs/48073917008/artifacts/16172733575), [historical and load profiles](https://github.com/dwijayuda/frt/actions/runs/48073917008/artifacts/16173702073), [pixel diagnostics](https://github.com/dwijayuda/frt/actions/runs/48073917008/artifacts/16172638750) and [derivative manifest](https://github.com/dwijayuda/frt/actions/runs/48073917008/artifacts/16173532605). All published SHA-256 hashes and ZIP CRCs match. All 140 diagnostics per browser have equal dimensions, zero differing canvas channels, and source/derivative hashes matching the manifest. All 14 historical version entries (896 resident-version checks across browsers) identical. Hosted 11,749,245 bytes/184 files vs same-source canonical 11,968,336 and accepted baseline 11,959,758; saved 219,091. Paired cold transfer (three repetitions per edition/browser): Chromium 2,216,573→2,178,372; Firefox 2,217,206→2,179,005 bytes, both under 3 MB. This clears Slice D implementation gate, not final visual approval.

## Slice D — native compact calendar/history disclosure

Implemented one native details/summary containing the existing date advance form and history drawer. In ordinary phone use (<=650 CSS px) it defaults closed when entering the calendar model or crossing into phone layout, unless focus is within the panel. Wide layout defaults expanded; user choices persist across ordinary simulation refreshes. Existing clock and playback remain visible. During historical inspection or calendar worker advance, disclosure is forced open and summary activation prevented, with aria-disabled on that summary; the nested history drawer cannot close while inspecting. Return/fork/cancel remain reachable. Existing date values, form controls and transitions unchanged. Resize observer synchronizes presentation-only state without rendering actors on disclosure-only resizes. Shortened relationship scope option text while retaining existing accessible control name and value.

Updated existing calendar/history tests to open the real disclosure when necessary without removing behavioral assertions. Extended matched slot-42 test to measure actual mobile map position and save compact captures, keyboard open/close at phone widths, expanded controls at every width and preserved replay equality. Added mobile focus-across-breakpoints, step persistence, historical lock and return-focus regression. Initial quantitative guard: map viewport top <=390 CSS px at 390×900; design target <=330 remains open, not relaxed as final acceptance. Measure actual output before deciding further refinements. Desktop header overhead, resident first-fold activity and timeline may require adjustment. No new dependencies, original art, engine/model/query changes. New exact-head CI pending; inspect screenshots and fix failures before next slice. No deployment or later stage.
