# Stage 4 · Autonomous Life

The maintainer accepted Stage 3.6h at `c145a5c36b0daf2fee3d65dea0ba73d33abd7310` in [PR #62](https://github.com/dwijayuda/frt/pull/62) and authorized Stage 4 only. This candidate is on `feature/worlds-autonomous-life`. The draft PR records its exact head, test results and review artifact. Stage 4 acceptance is pending. Linux desktop performance and manual checks from [Stage 3.6h](FRT-WORLDS-STAGE36H-REPORT.md#open-qualification-items) remain open.

## Play the review build

Download `frt-worlds-stage4-review` from the draft PR's Stage 4 Actions run and open `dist/living-town.html` in a browser. The existing Calendar town opens first. Open **Research Desk → Start new Autonomous Life town** to start the opt-in seed-73 model. Use **Next moment** or **Play** and **Follow** a resident. Open **Perspective** to see that resident's own goal, funds, activity and remembered reports. **Research Desk → Researcher trace** explicitly opens the selected resident's synthetic model trace. Use **Replay** to save or import either of the Canvas model versions. The review artifact includes the browser captures, replay checks and matched-seed data alongside the playable build.

## Model and institution assumptions

- `frt-town-autonomy-v1` adds a record version and an expanded geography version. The original eight model identifiers retain their own replay semantics. The authored adults, both canonical districts, PNG character derivatives, Calendar and evidence laboratory remain available. The old HTML player directs Autonomous Life replay imports to the Canvas edition. There are no new dependencies or real participant records.
- A resident gets fallible cues about communication or follow-through. A cue depends on an addressed synthetic behavior draw and a separate perception draw. Online cues carry less weight. The resident retains up to eight dated reports per counterpart, including conflicting reports, and recent evidence carries more weight. The displayed estimate uses weighted counts with one prior count in each direction. A stated preference is separately disclosed to the recipient, and unknown attributes stay out of the partial-knowledge policy. The perfect-knowledge comparison deliberately uses the inherited full observation. The feature set of the partial policies is therefore also narrower than the perfect-knowledge policies. Relationship trust is a separate update in the episode and maintenance state. Actual quantities and late observations never retroactively change earlier reports.
- Each adult gets an independent modeled goal and a bounded one-leg activity choice. Scores weigh actual openings, travel time, available funds and energy. An accepted invitation or selected recurring event can compete with discretionary goals. Work earns funds, activity can consume them, and the day's essential cost uses one available unit. Amounts and consequences are synthetic. Routines, inactivity and no-contact visits are legitimate trajectories. A resident can prefer an independent path. Refusal revokes romantic contact for that direction. An active episode can be ended by either participant at any strain level. Existing guarded episode creation still requires current mutual approval before formation.
- The v5 affect routines are reused for private optional support and separation. A voluntary support interaction spends one energy unit from the provider in this version. Support grants no romantic permission and no points toward formation. This is a bounded synthetic support routine. Employment, beliefs, appearance and coping are not ranked by morality or used as proxies for clinical conditions.
- Riverside Clinic offers abstract routine appointments. A resident books a feasible slot before travelling or receiving service, and capacity limits appointments. The slot can cover booking and an ordinary local trip. The visit costs one fictional resource unit. There is no diagnosis, treatment, urgency triage or implied real service availability. The observer sees a private context, including on protected trips, and the clinic painting loads only in a resident-authorized view. The Civic Service Room models a general counter errand with opening and capacity constraints. Hill Campus Commons supports secular and spiritual quiet time, ordinary community use and staying away. Both public rooms switch into view only on authorized arrival while following. Quiet activity content is addressed to its resident. These institutional constraints are design inferences from general practices and rights principles. [NHS appointments and bookings](https://www.nhs.uk/nhs-services/gps/gp-appointments-and-bookings/) · [Community library toolkit](https://www.gov.uk/government/publications/community-libraries-good-practice-toolkit/community-libraries-good-practice-toolkit) · [ICCPR Article 18](https://www.un.org/unispal/document/auto-insert-208232/)

## Reproducible evidence

The local TypeScript build and the four targeted model tests passed, including all eight inherited replay fixture hashes in the same run. The draft PR points to exact-head full repository CI and a separate browser run with screenshots, observed visits and archive evidence. The matched comparison uses 8 fixed seeds over 448 slots per condition, with the accepted Calendar baseline, observation and goal-policy ablations within the new version, two memory horizons and two goal weights. Differences are conditional on these synthetic assumptions, including the shared contact constraints. A source-pinned independent replay check compares state and the entire addressed event stream through the five-year supported horizon.

Mean formations per seed were 56.75 for accepted Calendar, 28.38 for perfect knowledge with baseline decisions, 17.75 for partial knowledge with baseline decisions, 22.88 for perfect knowledge with goals, and 16.75 for partial knowledge with goals. The advanced partial-knowledge case averaged 3,253.88 repeat contacts and 4,082.75 goal sessions, with 128 clinic appointments, 111 civil errands, 112.25 secular quiet visits and 149.75 spiritual quiet visits. Varying the memory half-life from 4 to 64 slots gave 15.75 and 16.00 formations. Varying goal weight from 0.65 to 1.35 gave 3,541 and 4,219.38 goal sessions. Goal weight materially changed quiet-room participation. The within-version observation comparison also changes the available preference inputs. The accepted Calendar comparison additionally differs in scope preferences and affect.

The seed-73 long replay matched at all 7,312 slots, with 734,442 captured events. Final state SHA-256 was `7765de48f766f09a9e4c6833e489ec843b5935101df9485100492d366f24ce3e`. The addressed event-stream SHA-256 was `1656112dc805e1d5b8e3f5fa29f8f339c19cc9aaaada18dbc3a4c2fb1a03f164`. These pins identify the executed synthetic case and provide a reproduction check.

| Gate item | Review evidence |
|---|---|
| Contradictory and aging evidence, invisible-trait isolation | `town-autonomy.test.mjs` |
| Withdrawal and refusal without high strain, valid replay and historical cutoff | `town-autonomy.test.mjs`, inherited Calendar verification, `long-replay.json` |
| Feasible visits and bounded resources with independent and nonparticipating alternatives | `town-autonomy.test.mjs`, `matched-seeds.json` |
| Public follow, private clinic, resident scope, researcher exit cleanup, desktop and phone layout, standalone review | `browser-results.json` and actual captures in exact-head artifact |
| Manual play-through, human visual judgment and inherited performance/manual items | Open for the maintainer. Simulated touch and automated browser accessibility are separate evidence. |

```sh
cd worlds
npm ci
npx playwright install chromium firefox
python -m pip install Pillow==12.3.0 zopfli==0.4.2
python scripts/generate-character-png.py
npm test
cd experiments/stage36g
../../node_modules/.bin/tsc -p tsconfig.json
FRT_CHARACTER_PNG=1 node build.mjs
cd ../stage4
node browser.mjs
node compare.mjs
```

The private scopes describe what the simulated observer or resident can know. The offline research software and replay seed are inspectable. The study compares executable models and does not establish empirical realism or a Lean proof of the new behavior. The artwork, modeled opening hours and walkable routes describe a fictional town.

Local optimized review build size was 12,474,667 hosted bytes and 18,315,048 standalone bytes. The three new plates account for 564,164 hosted bytes. The build without those plates totals 11,910,503 bytes. The full review build exceeds the Stage 3.6h publication ceiling of 11,959,758 bytes. The publication ceiling and the deployed build stay in place. The candidate's cold Town entry does not request the new art, as checked by the browser verifier.
