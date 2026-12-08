# Stage 3 — Calendar, Durable Life History and Long-Run Simulation

The maintainer approved the Stage 3 simulation foundation and documented limits on 2026-12-08 WIB at `e3777d53bd0c14e7b9cd05e5a5ba648f53dc7a4f`. [PR #24](https://github.com/dwijayuda/frt/pull/24) merged as `9abf5b71a0dc6fea1703a16481fe2403405ce6d7` after both exact-head workflows passed. The merged tree `3054b84774fd1d3c7549a4921fdef300db9c1e5d` matches the approved tree. Product design review belongs to Stage 3.5. [Push CI](https://github.com/dwijayuda/frt/actions/runs/48033056898) · [PR CI](https://github.com/dwijayuda/frt/actions/runs/48033071392)

## Stage 3A — Research and protocol

The accepted runtime advances four activity slots per day. It has stable topology and physical reservations but no civil calendar, constant ages, recent audience buffers, a 2,000-slot replay ceiling, and a worker only for comparative experiments. Whole-state cloning and growing attendance arrays are likely long-run costs. Life Journeys PR #20 contains a design study and illustrated prototype. Its calendar, temporal authorization, and journal principles inform this branch. Its unrelated institutional proposals and preview HTML stay on their own branch. [Life Journeys research](https://github.com/dwijayuda/frt/blob/c721bf37b872bff9e2ddfc7078cd00764cf568bc/research/WORLDS-LIFE-JOURNEYS.md)

The Stage 3 model retains four slots and observes an integer clock. Event-only simulation could jump across quiet periods efficiently but would reorder or skip daily FRT decisions unless its transition equivalence were established. A hybrid model retains every slot transition and uses explicitly ordered appointments, recurring occurrences, and departure windows inside the slot. SimPy's deterministic same-time ordering is a useful example. A TypeScript implementation keeps the current offline browser build and avoids a Python runtime or a dependency on the MIT-licensed SimPy framework. [SimPy time and scheduling](https://simpy.readthedocs.io/en/stable/topical_guides/time_and_scheduling.html)

A proleptic Gregorian calendar maps to UTC civil dates as a timezone-independent day serial. Start on Monday, 28 February 2028, to make month rollover and leap day observable early. A 29 February birthday is observed on 28 February in common years. Birth dates added to the Stage 3 scenario preserve accepted starting ages and are designated synthetic scenario data. Each archive entry records the original slot, a stable within-slot ordinal, participants, and authorization. A bounded live state contains the information needed to continue simulation. A separate append-only history and periodic checkpoints support retrieval. Snapshots accelerate rehydration without changing the replay authority. In the browser, Worker messages exchange snapshots and progress, and user cancellation stops a run before it commits. Canonical saves rederive state by replaying validated inputs and commands. [Event sourcing and snapshots](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing) · [Worker messaging](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers)

The Sims 4 combines obligations and holidays in one calendar. Stardew Valley's release notes show the importance of supporting coincident birthdays, events, and changing venue schedules. Worlds uses progressive disclosure, with a compact date/playback strip, a calendar drawer for date selection and run status, and journals with recorded activity organized by date. Preserve the ivory panels, serif headings, sage controls and versioned v14 portraits from the supplied board pack. Game-design references provide patterns only. Source code, text and artwork are original to FRT Worlds or already licensed in the project. [The Sims 4 calendar](https://www.ea.com/able/news/seasons-release) · [Stardew Valley calendar and schedule changes](https://www.stardewvalley.net/stardew-valley-1-6-update-full-changelog/)

### Temporal extension contract

| Future context | Temporal requirements |
| --- | --- |
| Healthcare and civic services | Appointment windows, duration, admission and opening rules, cancellation and rescheduling, participant-only history when authorized. |
| Worship and community gatherings | Voluntary recurring periods, exceptions and overlapping priorities, scoped attendance. |
| Work, school and childcare | Weekly schedules, longer reserved blocks, overlapping duties, holidays and feasible handoffs. |
| Household and civil commitments | Concurrent obligations, explicit priorities and revision history, with private place and audience policies. |
| Transportation and other towns | Departure windows, nonzero travel cost, accessibility and transfer intervals across date boundaries. |
| Festivals and markets | One-off or recurring windows, multiple coincident events and venue availability. |

Templates identify stable activities and places independent of the calendar. Occurrences use half-open slot intervals, deterministic priority, an opening-hours callback and physical travel budgets. Cancellation and rescheduling are explicit commands. Existing public venues supply production fixtures. Future categories are validated by test-only registries and stay assigned to their stages.

## Acceptance matrix

## Stage 3B–C — Runtime foundation

The opt-in calendar model derives birthdays and ages from its dated scenario registry and retains the accepted 32 portraits. An actual bookshop appointment reserves two slots after feasible cross-district travel. The recurring terrace visit uses the same registration interface. Test-only venues exercise overnight travel, weekday access, longer duration, priorities, cancellation and rescheduling. The event archive captures the engine's audience at emission. An observer cannot stop an accelerated run on a private appointment. The checkpointed history and canonical save contract pass matched unit fixtures. Word for word legacy replay and exact live browser verification are still required for release.

| Gate | Status |
| --- | --- |
| Calendar, birthdays and date boundaries | PASS in calendar unit fixtures |
| Recurrence, obligations, duration, cancel/reschedule, appointments and travel | PASS in runtime and test-only schedule fixtures |
| Authorized durable archive and relationship retrieval | PASS in audience and cutoff unit fixtures. Long-run retrieval pending |
| Batch, checkpoint, save/load, fork and legacy parity | PASS in new-model replay fixtures. Complete legacy regression pending |
| Worker and cancellation responsiveness | NOT RUN |
| Actual watercolor desktop/mobile playback, history, geography and accessibility | NOT RUN |
| Five-year 32-resident run and larger population measurements | NOT RUN |
| Exact-head CI and maintainer approval | NOT RUN |

## Stage 3B–C follow-up — calendar-driven daylight preview
Maintainer noticed that Morning/Afternoon/Evening/Night all used the same daylight painting and asked to continue in regular chat. Recovered 3d2ec30df17d137cd51ac06bbf65db065bef7099, exact PR/push CI 47991768279/47991761925 passed (147 units, 57 Chromium, 57 Firefox, Lean/static lab). Added an explicit opt-in Calendar & Life History preview entry, civil-date clock, four calendar-slot-derived visual palettes for the bundled connected panoramas. Matching filters on plate and foreground copies preserve existing occlusion; actors are moderately lit and controls untouched. Original art bytes, geometry, decisions and legacy preview visuals are unchanged. No astronomical precision, seasonal effects, edited night paintings or fabricated window lights. This is a first color-grading pass, not final visual acceptance. Added leap-day unit test and actual browser screenshots for each phase/district, replay equality, foreground consistency and Stage 2 unchanged test. Exact new-head CI and screenshot review pending. Continue the already planned durable history, worker, cancellation, calendar UI and five-year evaluation gates; Stage 4 locked.


## Stage 3D — date advancement and long-run evidence harness

Recovered exact PR head `92204257cb78ae304572fbea6527b1fc0d01a462`; [CI 47994973207](https://github.com/dwijayuda/frt/actions/runs/47994973207) passed 148 units, 58 Chromium, 58 Firefox, Lean and static lab. Downloaded [visual artifact 16139012567](https://github.com/dwijayuda/frt/actions/runs/47994973207/artifacts/16139012567) (ZIP SHA-256 `380522ed83a4dfb66e52fa77315a617003da1d4075acb3fbf1665e41888db362`). Reviewed all eight real desktop calendar screenshots. The paintings remain coherent; morning/afternoon differ subtly, evening is visibly warm/dim and night is darker but still reads as a darkened daytime painting. Authored window/lamplight masks, local light pools, twilight sky treatment and mobile daypart review remain open. No change to art bytes or geometry.

Implementation slices: `4f43f90970041ec9d69bfbb7210b0112b5b27ee3` removes hard-coded 2,000 slot playback cap and exposes future civil-date selection using the existing worker; `26f5ae37a27cc86896b6875201fda77becc73b63` tests mobile advancement to 2028-03-02 and cancelled long-run export parity; `498e949acfea2417e1340e2080456b72ddc918e5` adds an executable five-year benchmark, including replay, archive serialization, old public events, historical inspection and admission blockers for larger configurations; `9681b87f96445b028493594b0ae8746e504181e6` adds compact touch controls. Candidate exact-head CI and benchmark output are pending; do not report them as passing.

Dedicated worker computation retains every slot transition. A paused start-world reference and worker identity guard prevent stale commits; cancellation terminates the worker and leaves the start world unchanged. This slice commits only the resulting world; integrating archive chunks with interactive steps, loaded records, schedule revisions, branch switching and authorized journal views is still required. Structured clone costs and the main-thread import path need profiling. [MDN Worker.terminate](https://developer.mozilla.org/en-US/docs/Web/API/Worker/terminate), [MDN postMessage](https://developer.mozilla.org/en-US/docs/Web/API/Worker/postMessage), [web.dev off-main-thread design](https://web.dev/articles/off-main-thread). No external code or assets were imported.

| Gate | Status after this slice |
| --- | --- |
| Recovered calendar/daylight CI | PASS at 92204257 only |
| Both district/daypart desktop screenshot inspection | PASS for initial grade inspection; final lighting acceptance FAIL (unlit windows and daytime sky) |
| Calendar and schedule fixtures | PASS at recovered checkpoint |
| Date worker, cancellation and model-specific cap | NOT RUN at new candidate; browser regression committed |
| Durable journal, relationship retrieval, historical navigation/forks in real UI | NOT RUN; UI integration incomplete |
| Five-year run / runtime, peak RSS, archive, checkpoint, save/load and retrieval measures | NOT RUN; executable harness committed |
| 64/100/200 residents | Existing model explicitly rejects non-32 authored populations; harness verifies blocker, not scalability |
| Browser responsiveness, cancellation latency, mobile daypart and accessibility | NOT RUN at candidate |
| Exact-head CI and maintainer approval | NOT RUN |

Run the benchmark locally with Node 22.18+ from worlds: `node --experimental-strip-types --test tests/town-calendar-long-run.test.mjs`. It is included in the existing test glob; collect STAGE3_BENCHMARK JSON from actual CI logs. The harness measures peak process RSS, not isolated browser memory or cancellation latency. If the run fails or exceeds CI resources, profile before optimization and retain the failing gate. Larger authored populations require a separate model/design decision rather than silently synthesizing new residents. Next: verify exact-head CI, collect and inspect benchmark evidence, implement archive ownership and historical UI, then authored environmental lighting and full desktop/mobile acceptance. Stage 4 remains locked.


## Stage 3E–F — durable history, lighting and browser performance

Recovered exact Stage 3D head `4fa2a4db17c40272124616ed9a372b77c05db314`; [CI 47996982996](https://github.com/dwijayuda/frt/actions/runs/47996982996) passed all jobs. The benchmark-only head `498e949acfea2417e1340e2080456b72ddc918e5` passed [CI 47996770281](https://github.com/dwijayuda/frt/actions/runs/47996770281), 149 units, 59 Chromium and 59 Firefox, Lean/static. Seed 73, 32 authored residents, 7,312 slots, final 2033-02-28: 2,945.93 ms runtime; peak process RSS 353,564 KiB after simulation and 628,716 KiB after all measurements; 554,884 events, 92,863,997 serialized archive bytes; 28 checkpoints, 13,601,294 serialized bytes; 400-byte canonical save, 0.06 ms save, 2,768.86 ms load, 0.51 ms old public query, 86.31 ms historical state inspection. Exact state and event replay equality passed. These are Node/CI measurements, not browser RAM or guarantees for other seeds. 64/100/200 remain explicitly rejected by the pinned 32-resident authored model, for both horizons. One-year comparison harness now committed; retrieve fresh results.

Archive ownership: `f3bec8d` validates completed worker deltas; `6e19dee` connects interactive advancement, worker results, replay imports, read-only historical state and explicit branch/return/swap; `8283180` adds civil dates and durable projections. `5ace4f8` unit fixtures verify mixed advancement/loaded archive equality, fork isolation, cutoff and audience; `0d1f56d` browser test verifies read-only history and branch swapping. [CI 47997601845](https://github.com/dwijayuda/frt/actions/runs/47997601845) passed all jobs at that head. History is derived from canonical replay, not an independently editable save. Historical inspection reconstructs from the nearest checkpoint and temporarily displays a past snapshot; the former present is retained, not overwritten. Historical branching truncates the active archive prefix and preserves the former present as an alternate.

Visual: `610f40b` / `d9489f6` / `2770fb9` implement independent window/lamplight masks with a shared 960×640 normalized display reference; existing art and geometry unchanged. [CI 47997939582](https://github.com/dwijayuda/frt/actions/runs/47997939582) passed at `2770fb9cb52b4c9c843d0b8da1e855c997b99d22`. Downloaded and inspected [artifact 16139443972](https://github.com/dwijayuda/frt/actions/runs/47997939582/artifacts/16139443972) actual desktop night/evening captures and historical events; lamplight aligns with painted lanterns and selected glazing, but the daytime-cloud sky still limits night realism. Earlier [artifact 16139978000](https://github.com/dwijayuda/frt/actions/runs/47996982996/artifacts/16139978000) mobile advancement capture was readable; two full controls would crowd the map, so `3797f0b` / `a1fc3df` introduce collapsible history drawer, daypart, directional resident-known pair records and pagination. `f9fc930` tests illumination visibility, paging and both mobile night maps. [CI 47998417034](https://github.com/dwijayuda/frt/actions/runs/47998417034) failed the paging assertion because it compared innerText to textContent (identical displayed record with different whitespace). `a8da2c4` corrects the representation without weakening the comparison.

Public event stop `d7d07b9` preserves all transitions through the matched slot. [CI 47998656018](https://github.com/dwijayuda/frt/actions/runs/47998656018) at `eedd3b9` measured Chromium full date advancement 3,677.18 ms, cancel UI 68.78 ms, largest 16-ms timer gap 761.90 ms, reported JS heap 188,000,000 bytes (nonstandard Chromium estimate). Browser run completed and reached 2033; the suite failed the earlier whitespace assertion and the birthday assertion: stop succeeded on Feb 29 but the birthday was behind the first 40 records. `7ee36bd` adds public kind filter and `72dec12` tests retrieving the actual birthday. No private event-stop option exposed. Firefox browser measurement was not obtained from that failed run.

Responsiveness: `e8173f8` reconstructs imported calendar histories in a cancellable worker; `c19b87a` / `8d71b0e` replace monolithic structured-clone result with acknowledged chunks of at most 4,096 events and one checkpoint. Only the final result commits; cancellation discards accumulated chunks. No measured improvement claimed until fresh browser benchmark logs. This retains full history in memory; storage/heap and transfer limits remain relevant. No external code or assets added. `53977d8` adds one-year comparison. All changes are Stage 3 only.

| Gate | Evidence / status |
| --- | --- |
| Civil calendar, birthdays, schedules, recurrence/travel | PASS at recovered and benchmark heads |
| Five-year 32 resident run, archive/checkpoint/load/retrieval | PASS, actual Node measurements above |
| 64/100/200 scenarios | Explicit model admission blocker verified; not scalable claim |
| Batch/interactive/archive/fork replay equality | PASS at 0d1f56d |
| Read-only history / explicit branch and return | PASS at 0d1f56d |
| Directional journal/paging and event filter | Implemented; exact latest regression NOT RUN |
| Public observable event stop | First stop reached expected date, retrieval assertion failed; fixed with filter, retest required |
| Browser responsiveness | Chromium baseline measured, 762 ms largest timer gap is a remaining issue; chunked candidate NOT RUN |
| Calendar import worker/cancellation and transfer | Implemented, latest candidate NOT RUN |
| Environmental masks | Desktop evidence inspected, lamp alignment substantially improved; sky remains daylight-like; mobile and full acceptance pending |
| Exact-head CI, full mobile/accessibility, maintainer approval | NOT RUN at new candidate |

Next recover actual latest head and exact-head CI; resolve any failures, compare STAGE3_BROWSER_BENCHMARK across Chromium and Firefox, collect one-year metrics, inspect fresh desktop/mobile captures (including history drawer, journal and both night maps), verify participant-only journal/relationship history and import cancellation in real browser. Profile any remaining main-thread delay; refine remaining visual quality without changing pinned art or simulation. No merge or Stage 4.


## Stage 3G — verified chunked performance, archive retrieval and acceptance coverage

Recovered exact head `77b34ba0555c2b45cf2083cf84ba3808f773b345`. [CI 47999692365](https://github.com/dwijayuda/frt/actions/runs/47999692365) passed all jobs: 151 units, 63 Chromium, 63 Firefox, Lean/static. Both previous browser regression failures are resolved. Actual five-year Node benchmark, seed 73: 7,312 slots, 554,884 events, 92,863,997 archive bytes, 28 checkpoints / 13,601,294 bytes, 400-byte save; 2,726.96 ms simulation, 2,299.56 ms reload, 0.55 ms old query, 52.51 ms historical inspection, process peak 628,288 KiB across benchmark. One-year target 1,468 slots, 114,783 events / 19,091,678 bytes, 5 checkpoints / 2,159,727 bytes, 315.02 ms simulation, 279.21 ms reload, 400-byte save. Both state/event equality passed. One-year peak RSS was 672,192 KiB from the same process after the five-year test; not an isolated one-year memory measurement. 64/100/200 remain model admission blockers.

Actual chunked browser benchmark (last date, morning at prior head): Chromium 2,863.81 ms advance, 36.54 ms cancellation UI, 65.5 ms largest timer gap, reported JS heap 157,000,000 bytes; Firefox 3,421.84 ms, 98.37 ms, 70 ms, heap unavailable. Chromium timer gap decreased by 91.4% from earlier 761.90 ms. This is CI evidence, not a universal device guarantee. New target-daypart control and regression now require exactly slot 7312 (night). Re-run that benchmark and report the actual exact slot.

Downloaded [artifact 16141051364](https://github.com/dwijayuda/frt/actions/runs/47999692365/artifacts/16141051364) and inspected desktop night panoramas, historical events, and mobile night/advance screenshots. Both mobile maps fit and remain readable. The sky remains daylight-like under the previous grade. New horizon tint paths are calibrated against the actual afternoon captures; original plates and v14 artwork unchanged. New visual review required before acceptance.

Implementation: `9745027` direct authorized cursor seeking with validation and bounded unique connection discovery; `2405ca6` adopts bounded discovery; `6f05491` exposes public-place and resident known-event filters and civil dates in recent feed; `b17593a` unit coverage for cursor parity, unauthorized cursors, private place and directional discovery; `bcb4adc` browser tests for actual resident journal, directional private-interest event, public-place filtering, cancelled import, responsive widths and scoped axe checks; `3902182` and `7c2174e` sky contours/tints; `cf97184` exact target daypart; `fa91c90` exact final-slot benchmark and sky phase tests; `f48b7b7` exact public filter selector; `4f90838` responsive filter touch sizing. Intermediate CI 48008819480 and 48008856360 units passed, browser failed because getByLabel('Event type') also matched 'Known event type'; corrected with exact matching. Latest candidate verification pending. Do not mark new tests or visuals as passing based on the earlier successful head.

Remaining: inspect latest exact CI, resolve all remaining failures (especially new directional fixture and scoped axe checks), collect exact-slot browser timings, inspect both new sky and mobile journal/relationship captures, verify usability and authorizations. Consider the existing calendar admission limit only as a documented unsupported larger-population measurement, not authorization to change authored residents. Preserve the default model and Stage 2 semantics. No merge or Stage 4.

## Stage 3 acceptance review

Recovered `7c2369fc14f029dbc66d8768e67998bf0d916791`. [CI 48009704550](https://github.com/dwijayuda/frt/actions/runs/48009704550) passed Lean and the static lab and failed two gameplay checks because the filters' accessible names were ambiguous. The recovered visual archive SHA-256 was `4e1024fa13a01c4b4352369df2963f5cbd7a1bfff34a920bdbd20804dc62f864`. Real captures showed hard sky-mask edges. The candidate uses continuous color grading behind actors and preserves the source plates, v14 cast, routes, depth layers, and window and lamp registration.

The public inspector and actor tooltip show personal time during a private booking. Arrival at a public venue remains observable. Directional archive queries use the selected resident's own audience and stop at the viewed slot. The researcher can revise the synthetic pilot schedule in an explicit editor. Changes retain their private audit records, checkpoint and replay state, and recurring cadence. Opening requirements cover physical arrival and the full appointment. A feasible higher-priority booking can reserve time against an overlapping future activity and its connecting travel. Commitments in progress retain their reservation. Test-only clinics, offices, worship spaces, schools, childcare, work, homes, ceremony venues, transport, markets and another town exercise the shared schedule contract.

Two branch slots retain the original trajectory through repeated historical forks. A second fork replaces the active alternate. The original remains available through the history drawer. Export records the active branch. The calendar branch comparison runs in a cancellable worker. Local Chromium completed the ten calendar scenarios, including slot 7,312, successful full import, import cancellation, revised schedule export, directional histories and a repeated historical fork. The browser harness measures chunk transfer separately from full operation time. The Node benchmark sums serialized archive entries individually and includes measurements for older paging and connection lookup.


### Review candidate and acceptance evidence

The gameplay and measurement baseline is `d27c2dcb27b7611a7e551210be6340d1271b8ef0`, with 155 unit tests, 67 Chromium tests, 67 Firefox tests, Lean and the static lab passing. The final candidate adds a fixed seed/slot art review, touch-driven follow through a private home, an in-transit state and a public arrival, keyboard paging, old-record retrieval after a full five-year import, and an adversarial private-mutual-interest fixture. The exact revision and its qualifying CI are recorded in the draft PR. [Baseline CI](https://github.com/dwijayuda/frt/actions/runs/48027743021) · [Stage 3 draft PR](https://github.com/dwijayuda/frt/pull/24)

| Acceptance gate | Evidence |
| --- | --- |
| Civil date, daypart, birthdays and ages | Calendar unit fixtures cover leap-day and Gregorian century rules, age updates and the 2033 endpoint. Playwright reaches the public leap-day birthday and exports 7,312 after selecting Night. |
| Duration, openings, recurrence, conflict and travel | The Rina pilot travels to the Campus bookshop and spends two reserved slots there. Tests cover a recurring terrace visit, travel across calendar boundaries, priority clashes and closed arrival slots. Private schedule revisions replay to the same state and event stream. |
| Determinism and durable history | Tests match interactive and worker transitions, replay and archive contents. Browser playback at 1× and 4× exports the same five-slot replay. Same-slot revisions at checkpoint 256 preserve stable event IDs and whole-history replay. Legacy controls and fixture replay run in the full suite. |
| Authorized history and scene following | The archive tests authorization before filters and pagination. Unit fixtures exercise guessed private cursors, private place projection, researcher-only mutual interest and branch cutoffs. The browser covers private appointment and revision journals, reverse direction, public-place filtering and truthful travel and arrival. |
| Historical inspection and branches | Browser tests verify the recorded-time cutoff, step control lock, return to present, repeated forks and both branch directions. Export and compare use the active branch. Comparisons run in the worker. |
| Five-year browser playback, import, responsiveness | Full run and full worker import reach 7,312. Advance and import cancellation preserve the prior replay. Timing and memory evidence appears below. |
| Desktop and mobile gameplay | Both district plates and all four dayparts are captured at 1,440 px. The mobile capture includes both districts at night, actual follow arrival, calendar, journal and directional history. The reference-lock fixture uses seed 73, slot 42 and resident 0 at 390 and 1,440 px. |
| Accessibility | Browser layout checks at 320, 390, 768, 1,024 and 1,440 px, scoped axe scans, keyboard paging and focus after a fork, labeled selectors, reduced-motion lighting and touch-driven follow. The inherited Firefox native interaction with full Town axe remains outside that automated scan, so the baseline uses Chromium for the full automated scan and both engines for the calendar controls and real interaction checks. |
| Population limits and stage boundaries | The authored scenario admits 32 residents. Tests measure admission rejection for 64, 100 and 200 at both horizons. The cast, panoramas, legacy model and approved geography retain their existing versions. Later institutional behaviors remain in the staged plan. |

### Measured performance

The following Linux CI measurements use seed 73 and the 32 named residents. Archive and checkpoint bytes are serialized JSON sizes. The canonical record reconstructs all events and checkpoints from versioned inputs, so an export can be small even when replay retains a large archive. The measured fixture preserves all 554,884 events through the final slot and import.

| Metric | One year | Five years |
| --- | ---: | ---: |
| Slot | 1,468 | 7,312 |
| Simulation | 500.86 ms | 3,011.61 ms |
| Replay reconstruction | 450.38 ms | 2,593.27 ms |
| Events | 114,783 | 554,884 |
| Archive | 19,091,678 B | 92,863,997 B |
| Checkpoints | 5 / 2,159,727 B | 28 / 13,601,294 B |
| Canonical save and serialization | 400 B / 0.04 ms | 400 B / 0.09 ms |
| Historical state | 41.86 ms | 69.38 ms |
| Old event query / next page | 0.08 / 0.14 ms | 0.44 / 0.12 ms |
| Historical connection discovery | 4.40 ms | 6.36 ms |
| Cumulative process peak after simulation | 644,468 KiB | 357,028 KiB |
| Cumulative process peak after all measurements | 703,608 KiB | 598,516 KiB |

CI executes the five-year test first. The one-year RSS therefore includes the previous benchmark's high-water mark. Two separate Windows Node 22.23.5 invocations gave one-year peaks of 142,940 KiB after simulation and 196,432 KiB after measurements, and five-year peaks of 312,248 and 561,852 KiB respectively. These Windows runs shared the host with other checks, so their runtimes do not serve as isolated CPU comparisons. The earlier Linux CI at `77b34ba0` measured 315 / 2,727 ms for simulation and 279 / 2,300 ms for replay. The newer qualification sample was slower on both horizons. It preserved identical record counts and sizes, and its five-year completed-process peak was lower by 29,772 KiB. The newer size measurement avoids creating a second full archive string.

| Browser on Linux CI | Chromium | Firefox |
| --- | ---: | ---: |
| Advance and commit to 7,312 | 3,381.60 ms | 3,946.26 ms |
| Result transfer and acknowledgments | 963.70 ms | 1,550 ms |
| Full save import | 2,809.15 ms | 4,428.86 ms |
| Import result transfer and acknowledgments | 954.80 ms | 2,316 ms |
| Advance cancellation UI | 58.30 ms | 87.26 ms |
| Import cancellation UI | 63.62 ms | 78.56 ms |
| Largest observed 16-ms timer gap | 68.40 ms | 67 ms |
| Browser-reported JavaScript heap | 177,000,000 B | API unavailable |

The earlier single-message Chromium run had a 761.9 ms gap. The later chunked run that targeted Morning on the final date measured 65.5 ms in Chromium and 70 ms in Firefox. Current measurements target Night and verify the exported slot. The notable remaining cost is cloning and delivering the complete archive to the main thread. The worker exchanges one chunk at a time with acknowledgments, and an import or advance commits atomically only when the last chunk arrives. JavaScript heap estimates exclude other browser allocations. [Browser and Node benchmark logs](https://github.com/dwijayuda/frt/actions/runs/48027743021/job/147344576260)

### Architecture and limitations

The scheduler uses stable activity and place keys, half-open slot intervals, a weekly opening-window helper and injected geography/availability lookups. A transport service can register a boarding window and a physically feasible trip. Later transport stages own transfer chains, waiting and service exceptions. The clinic, civic office, voluntary worship, work/business and leisure policy stays with Stage 4. Civic ceremony commitments stay with Stage 5. Home, school, childcare and caregiving stay with Stage 6. Town networks and migration stay with Stage 7. Generic dates and fixtures introduce no production rules about health, belief, families or marriage.

Canonical model state, stable location topology, navigation geometry, painted plates, art versions, scene selection and the camera remain separate. A turning point in the calendar can change activity and movement only through the engine. Lighting and camera actions consume no random draws. One replay contains one branch. The session retains the original and one alternate and writes neither history nor checkpoints to a persistent browser database. Checkpoints accelerate historical inspection. Imports regenerate the archive from scenario inputs and ordered commands.

The epistemic boundaries apply to application projections. A user inspecting browser process memory can access synthetic engine state. The existing observation rule and consent transitions remain in place. Stage 3 verifies audience, time and branch separation with executable fixtures. Existing Lean results apply under their own stated hypotheses. The new calendar and appointment code has executable tests and no additional Lean correspondence claim. Dawn and night use non-destructive grades of the painted vistas. No astronomical or seasonal simulation is claimed. Night fixtures legitimately show residents returning home or in transit. Character readability is also checked during the warm evening phase and through readable private-context and travel fallbacks. Maintainer art approval remains a separate review.

### Reproduce

From `worlds/` with Node 22.18 or newer:

```sh
npm ci
node scripts/verify-riverside-art.mjs
npm run build
npm test
node scripts/package-town.mjs
npx playwright install chromium firefox
npm run test:e2e -- --output test-results/chromium
FRT_BROWSER_NAME=firefox npm run test:e2e -- --output test-results/firefox
node --experimental-strip-types --test --test-name-pattern "one calendar year" tests/town-calendar-long-run.test.mjs
node --experimental-strip-types --test --test-name-pattern "five calendar years" tests/town-calendar-long-run.test.mjs
```

In PowerShell, set `$env:FRT_BROWSER_NAME='firefox'` before the Firefox command. Use the [player workflow](../worlds/README.md#calendar-and-life-history-stage-3-preview) to inspect the packaged or locally served town. The accepted Stage 2 code and files are the comparison baseline. There is no design approval until the maintainer reviews the exact Stage 3 candidate.

The review at `6dc0ea2d1cd136a2eb94fce3c6a88c0fb7437ce1` passed 156 units and 69 cases per browser. Both browsers exported and imported slot 7,312. The final interaction review found that a completed import could leave an earlier advance cancellation message beside the imported date. A successful commit now clears advance, historical and schedule feedback from the superseded session. The regression reproduces cancel → import → re-export and verifies the new file and the cleared live region. [Qualification run](https://github.com/dwijayuda/frt/actions/runs/48029652245)
