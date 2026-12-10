# Stage 7 · Generations

The maintainer approved Stage 6 at `53a08edeeb35720f83c985a0167dde3b0afe5c74` in draft [PR #72](https://github.com/dwijayuda/frt/pull/72) and authorized Stage 7. The Stage 7 review branch starts there. Calendar remains the default and the established model identifiers, geographic variants, and canonical art keep their original replay behavior. The production base is `c145a5c36b0daf2fee3d65dea0ba73d33abd7310`.

## Play the review build

Open `dist/living-town.html` from the Stage 7 evidence artifact. Choose **Research Desk → Start Generations town**. **Replay** imports the included records. The **Life** journal filter shows events addressed to the selected resident. **Perspective** shows their work, household and life record.

| Replay | Review |
|---|---|
| Seed 73, slot 1 | Select Rina, follow from Riverside Station, and advance twice. The camera moves into the Regional Train at slot 2 and to Willow Bay Station at slot 3. |
| Seed 73, slot 5 | Open Rina’s Perspective to see the supervised workshop proof with pencil guides. |
| Seed 73, slot 13 | Rina returned after training and used portable editing and layout in a solo project. Shared lesson permission is closed. A separate resident commutes for paid shifts. |
| Seed 73, slots 13 and 17 | Compare Rina’s finished print with the earlier proof. Her teal enamel pin appears in her portrait. Open Teo’s Perspective at slot 13 and Damar’s at slot 17 to read their different impressions of the same pin. |
| Seed 73, slots 60–63 | The Life journal records an optional Night Market visit at slot 60 with the return journey still ahead. Follow Rina until she reaches Riverside Station and the journal records the return at slot 63. |
| Seed 13, slots 7–8 | Follow Rina in the Night Market. She leaves the public scene and settles in Willow Bay. Her earlier Riverside history is still in the Life journal. |
| Seed 73, slots 10 and 97 | In the observer view, an elder-care visitor's location is private. The authorized journal records a visit. The later replay archives Merrow's identity and closes support without removing the earlier entries. |
| Seed 73, slots 16060 and 16061 | Open Jun’s Perspective to compare Sol’s childhood portrait and adult record. From slot 16061, inspect 24 February 2039 at Night to reopen the childhood view from the same replay. |
| Seed 73, 30 years | Sol and Bea are still the same family identities after reaching adulthood. They retain parentage, no longer require child care, and take their own trips to local adult study and work. This replay reconstructs the full event archive and may take time to open. |

## Model choices and limits

The [character transformation research](FRT-WORLDS-CHARACTER-TRANSFORMATIONS.md) compares ways to show ageing, skill, fitness and chosen presentation while keeping canonical identity.

The visual pilot reuses Sol’s canonical childhood and adult artwork. The notebook pairs the portraits after adulthood and shows the portrait for the selected slot during historical inspection. Rina’s proof and finished print are static Canvas illustrations of addressed milestones. Her enamel pin is an authored variation for seed 73 at slots 13–19. Teo’s and Damar’s authored reactions appear only in their own Perspectives after their addressed, in-person encounters at the Riverside workplace. The reactions illustrate personal taste and do not enter relationship decisions. The mapping is scoped to Generations v1 and the existing replay clock. There is no new save field or simulation draw.

- The `frt-town-generations-v1` version pins a 30-year calendar, a regional network, and a life-course policy. Riverside and Willow Bay stations connect by a seven-unit step-free rail edge. Each slot supplies four units. The train scene resolves from the position along that edge. Arrivals require actual location, and opening, capacity and route rules still apply. Temporary learners, commuters, residents, and leisure visitors have separate itineraries. A returning student has a reserved return fare. A voluntary market visit reserves both fares before leaving, and ordinary commuters pay at boarding. The graph and schedules are fictional service assumptions.
- The playable cohort is bounded. It follows the two career cases, an elder with a private support case, and children already in the Families model. One workshop can provide supervised practice and paid shifts. A workshop lesson requires the shared scope. Practice can earn independently usable editing and layout ability. Once the shared scope closes, remembered responses cannot reopen it. Different career choices change actual activities, including choosing a local project or beginning work in Willow Bay. There is no universal moral rank.
- The elder record has a fixed, fictional retirement and bereavement sequence. Consent lasts only while the support window is open. A missing volunteer can leave an explicit unmet visit or a staffed fallback according to the window. Earlier records remain with the same archived ID. Household care follows the Stage 6 rules. Children retain their own IDs on entering adult study or work. Their physical slots are separate from the established 32-person adult encounter roster. New adult family activity is represented by a small independent work/study schedule and addressed milestone disclosures. The parent view shows those milestones and does not follow the adult child's location. The existing 32 adults remain the selectable public cast. The age-stage and regional artwork is original schematic review art.
- The finite adapter follows the [CF](../research/LOVE-AGENCY.md) choice-bound rule only for feasible offered cases, the [PA](../research/PLURAL-AGENCY.md) cycle diagnostic over stated reasons, and the [FC](../research/PROJECT-CAPABILITIES.md) joint-window menu. For [LT](../research/PRACTICE-TRANSFER.md), [AG](../research/AGENCY-INTERVENTION.md) and [PC](../research/PORTABLE-CAPABILITY.md), the executable trace records the proposed response, current scope, and owned independent skill separately. Lean CI verifies the existing cross-language fixture suite. The adaptation of the runtime trace is tested on finite cases and does not establish correspondence for the whole lifecycle model, empirical validation, or attribution of motives.

## Verification

The evidence jobs include exact source and build fingerprints, finite runtime and adapter tests, both browser engines at desktop and emulated-phone sizes, six widths, deferred regional art loading and measured resource timings, the standalone file, and regressions for Stages 4 through 6. The headless benchmark reports cold and warm route evaluation, elapsed time and sampled process RSS over the 30-year run, and an exact replay state and event-stream comparison. It streams event checksums. It does not measure retaining the entire 30-year archive in a browser or qualify an 80-year run.

```sh
cd worlds
npm ci
npx playwright install --with-deps chromium firefox
python -m pip install Pillow==12.3.0 zopfli==0.4.2
python scripts/generate-character-png.py
node --experimental-strip-types --test tests/town-generations.test.mjs tests/town-families.test.mjs
cd experiments/stage36g
../../node_modules/.bin/tsc -p tsconfig.json
FRT_CHARACTER_PNG=1 node build.mjs
cd ../stage7
node browser.mjs
node benchmark.mjs
```

The hosted review build exceeds the existing 11,959,758-byte Pages ceiling. Linux desktop frame performance, physical-phone input, Safari, human screen-reader use, real Canvas context loss, and manual visual review remain open. Maintainer approval of the expanded lifecycle is the Stage 7 acceptance gate.
