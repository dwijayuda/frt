# Stage 5 · Commitments and civil choices

The maintainer approved Stage 4 at `b8325a66e8fa780a288740b9343967727a702bdb` in draft [PR #69](https://github.com/dwijayuda/frt/pull/69) and authorized Stage 5. This review branch starts at that commit. Calendar remains the Canvas default. Autonomous Life and the inherited replay versions retain their existing identifiers, canonical art and transitions. The accepted production base remains `c145a5c36b0daf2fee3d65dea0ba73d33abd7310`.

## Play the candidate

Open `dist/living-town.html` from the Stage 5 evidence artifact. Choose **Research Desk → Start new Commitments town**. Start with **Next moment** or use the **Calendar** to advance to a dated slot. Use **Residents → Perspective → Journal → Agreements** to read events known to one resident. **Town → Follow** uses the resident's actual position. **Research Desk → Researcher trace** explicitly exposes selected synthetic ground truth and agreement records. **Replay** saves and restores the model and its original version. The following trajectories are reproducible:

| Seed and slot | Review |
|---|---|
| 73, 2 | Jun and Damar register a civil marriage. Each participant's journal records it. A public observer can see a civic appointment and arrival. |
| 73, 9 and 13 | Rina and Nadia register at slot 9 and later choose a public ceremony. Follow Rina from slot 12 into the Civic Service Room at slot 13, then advance until she leaves. |
| 73, 5–9 | Milo's unconfirmed suspicion is his own. Gio's later action is recorded only for Gio until he discloses it. Milo chooses to end participation after the apology. |
| 13, 6–21 | Mira and Rani's project-budget conflict includes disclosure, apology, forgiveness, trust repair and a recurring issue. Jun files a civil dissolution at slot 21 independently of Damar. Import `replay-seed-13-slot-21.json` from the evidence archive to inspect these journal entries. |

## Rules and scope

- `frt-town-agreements-v1` and `town-agreement-ledger-v1` identify the opt-in replay and rules. An addressed proposal identifies terms and version. The other adult must assent to that version before expiry. Refusal and withdrawal close it. Revisions need fresh assent. An old proposal, existing affection, a relationship episode, co-presence and care are each insufficient. Civil registration requires both current participants at the open, capacity-limited civic counter without an existing incompatible registration. The pair can choose civil registration alone. A public ceremony requires a separate proposal in which both people assent to the ceremony and announcement. A participant can leave independently and can file civil dissolution without the other appearing. Marriage neither alters residence nor grants any romantic permissions.
- The simulation uses the existing civic room, scene-following and authorized journal illustrations. Ordinary observers see generic appointment activity. The public ceremony is visible only after the two participants choose to disclose it. There is no shared household, family, real-world marriage procedure, or public database of relationship status. The fictional independence of consent draws on Article 23 of the [ICCPR](https://www.un.org/unispal/document/auto-insert-208232/); opening hours and disclosure rules are explicit simulation choices.
- The bounded cohort is an authored experimental setup inside the wider autonomous town. It supplies occasions for agreements and conflicts. Independent seeded choices, feasible resource budgets and actual arrival determine which actions and civic outcomes occur. The comparison includes mutual exclusivity, shared time and a project budget. Attraction and ambiguous cues create no breach. The conflicting action itself must match active terms. Distinct decisions and records cover disclosure, apology, forgiveness, restoring trust for one issue, reconciliation and exit. Support in the underlying model grants no assent or trust restoration. These are synthetic operational definitions.
- The finite tests give counterexamples to inferring current assent from a superseded proposal, or a breach from suspicion and attraction. They also test that accepting forgiveness does not set trust, a civil spouse cannot acquire an incompatible second registration, and one partner can withdraw before registration or file alone afterward. These are executable cases for this ledger. No Lean correspondence is claimed.

## Evidence

The comparison crosses chosen and enforced loyalty with partial and perfect observation over eight fixed seeds and 112 slots per seed. All 32 runs reproduce the exact state and addressed event stream. The competing-action block defines the enforced comparison. Under partial observation, ambiguous suspicion can occur even before an opportunity for a breach. Toggling observation also changes the inherited Autonomous Life model's observation input.

| Loyalty / observation | Voluntarily kept | Prevented | Breaches | Suspicions | Trust restored | Exits |
|---|---:|---:|---:|---:|---:|---:|
| Chosen / partial | 7 | 0 | 28 | 14 | 22 | 13 |
| Chosen / perfect | 7 | 0 | 28 | 0 | 22 | 13 |
| Enforced / partial | 8 | 34 | 0 | 14 | 0 | 6 |
| Enforced / perfect | 8 | 34 | 0 | 0 | 0 | 6 |

The review workflow produces exact-head source and build fingerprints, browser results, desktop and emulated-phone gameplay captures, standalone checks and matched-seed results. The full repository CI and the Stage 5 workflow are separate checks. Reproduce from `worlds/`:

```sh
npm ci
npx playwright install --with-deps chromium firefox
python -m pip install Pillow==12.3.0 zopfli==0.4.2
python scripts/generate-character-png.py
node --experimental-strip-types --test tests/town-agreements.test.mjs tests/town-autonomy.test.mjs
cd experiments/stage36g
../../node_modules/.bin/tsc -p tsconfig.json
FRT_CHARACTER_PNG=1 node build.mjs
cd ../stage5
node browser.mjs
node compare.mjs
```

The optimized review build is about 12.49 MB hosted and 18.33 MB standalone. The hosted build exceeds the existing 11,959,758-byte GitHub Pages ceiling. Linux desktop performance, physical-phone input, Safari, human screen-reader use, real Canvas context loss, and manual visual review remain open. Maintainer review of the marriage, commitment and conflict presentation is the Stage 5 acceptance gate.
