# Stage 6 · Families and care

The maintainer approved Stage 5 at `718b111d12a9893dcb86f1e811ebd50012238515` in draft [PR #71](https://github.com/dwijayuda/frt/pull/71) and authorized Stage 6. The Stage 6 candidate branches from that head. Calendar remains the Canvas default. All earlier model identifiers and canonical art remain available. The production base is `c145a5c36b0daf2fee3d65dea0ba73d33abd7310`.

## Play the review build

Open `dist/living-town.html` from the Stage 6 Actions artifact. In **Research Desk**, choose **Start Families town**, **Start Families with an adoption plan**, or **Start Families with a birth plan**. Open an adult's **Perspective** for their household and family tree. The **Family** filter in their **Journal** shows dated records addressed to that guardian. **Replay** accepts the included seed records.

| Replay | Review |
|---|---|
| Seed 73, slot 1 | Jun and Damar share a home and are Sol's parents. Jun has arrived with Sol at school. Public following shows a private context. Jun's perspective can show Sol and the school. |
| Seed 73, slot 2 | Sol has an explicit unmet-care slot after a competing adult appointment. Sana is Bea's sole parent and supervises a childcare session. |
| Seed 73, slots 2–4 | Follow Sana to the Residential Quarter only after actual arrival at slot 3. Following leaves the quarter when Sana departs. Bea's identity and play record stay in the family view. |
| Seed 73, slot 14 | Jun's family journal records a routine family clinic appointment. The observer has no child or appointment details. |
| Seed 13, adoption replay | An elective placement adds Ari to an independent household. Jun and Damar have separate residences after civil dissolution. Sol's parentage and legal eligibility remain recorded, while the scheduler stops automatic visits by the departing guardian. |
| Seed 13, birth replay | The alternate elective schedule reaches its own due date and establishes care when a caregiver is home. The standard Families option creates neither new placement. Rina has a childless household in all three starting options. |

## Rules and boundaries

- `frt-town-families-v1`, `town-family-care-ledger-v1`, and `riverside-campus-family-v1` version the new model, family ledger, and geography. The sample records separate dwelling membership, parentage, guardianship, and actual care. Parent and guardian IDs are restricted to the adult roster and checked for age and age gap. Children have a separate ID domain and never enter adult encounter, romance, or civic-union transitions. The sample trees are two-generation records. There is no lineage aging into the adult roster in Stage 6.
- The controlled three-household slice includes two guardians sharing care, a single-parent household, and independent adults with optional placements. Children age within the supported horizon and accumulate age-appropriate school and play sessions. The opt-in adoption and birth schedules are fictional entry cases. Both require an eligible caregiver actually at home for placement. The model has no medical, legal, fertility, or adoption-screening claims. Elder dependency and guardianship across generations are outside this slice.
- Each slot has four time units. A caregiver with a child can travel only via a step-free route that leaves an activity window. Rooms have opening and occupancy limits for supervised parties. Coverage requires the responsible eligible adult at the resulting place. An authorized handoff needs a co-located outgoing and incoming guardian and consent within the active care plan. An unavailable guardian or an adult appointment can leave explicit unmet care. A recovering guardian travels to the child. The child is never moved to an absent adult. Separate residences leave the family tree intact and end automatic joint trips.
- Household transfers debit individual funds and credit shared funds. Childcare and clinic services debit shared funds only upon completion. The ledger maintains shared funds plus charged services equal to contributed units. A short paid task uses two spare home time units beside quiet home supervision when there is no travel. Wages and existing individual essentials are explicit external inflows and outflows. School, childcare, visiting capacity, and the use of time and money are deliberately simplified.
- Family journal records are addressed to guardians. Interior artwork follows actual arrival and is available in an authorized perspective. Public following uses a generic private context for protected school, childcare, clinic and home trips. The public Residential Quarter shows adult arrivals. The source and offline replay are inspectable synthetic artifacts. The audience rules govern the playable interface.
- The seven new raster illustrations are original schematic art for this slice. The two home types reuse the same interior illustration. The clinic uses the existing reception plate. The public quarter, school, childcare, and three age-appropriate child portraits have separate art. This evidence does not qualify the illustrations as production assets.

## Verification and open items

The review workflow records exact source and build fingerprints, consent and time-budget tests, both browser engines on desktop and emulated phone, offline play, and replay receipts. It also reruns the Stage 4 and Stage 5 browser flows against the new bundle. The full repository verification runs separately.

```sh
cd worlds
npm ci
npx playwright install --with-deps chromium firefox
python -m pip install Pillow==12.3.0 zopfli==0.4.2
python scripts/generate-character-png.py
node --experimental-strip-types --test tests/town-families.test.mjs tests/town-agreements.test.mjs tests/town-autonomy.test.mjs
cd experiments/stage36g
../../node_modules/.bin/tsc -p tsconfig.json
FRT_CHARACTER_PNG=1 node build.mjs
cd ../stage6
node browser.mjs
node replay.mjs
```

The hosted review build exceeds the existing 11,959,758-byte Pages ceiling. Linux desktop performance, physical-phone input, Safari, human screen-reader use, real Canvas context loss, and manual visual review remain open. The stage stops at maintainer approval of the family experience.
