# Fieldwork

FRT Worlds opens directly into a town of 32 fictional adults. The simulation starts running as soon as the page loads. Select a face or use **Find a resident** to see their activity, public connections and relationship history. **Follow resident** highlights the person and limits the public feed to events involving them. **View as resident** opens their own activity, resources, last seen impressions and events they received. **Back to town view** restores the map. Pause to read, use **Next moment** to advance one slot, or restart the current seed. The field guide prompts you to pick a resident, watch a change, then try an experiment. The guided story starts under **Guided tutorial**. The older Living World, evidence laboratory and formal models remain accessible through the research routes.

Open **Research desk** to reveal synthetic private state, compare contextual measures or change the selected resident’s opportunities. Encouragement shifts the probability that they voluntarily spend time and resources developing a trait. A direct trait intervention changes the underlying trait immediately, while other residents retain their old impressions until contact. Neither intervention changes another resident’s choice. Fork a paused world, intervene in one branch and compare the next 24 slots. If the branch clocks differ, the comparison advances the earlier copy to the later clock before counting. The visible branches stay where they were.

**Export replay** records the generator inputs and interventions. This researcher record lets anyone reconstruct the synthetic latent state. Import restores one active branch in a paused state. **Restart** uses the active branch's simulator version and seed from their initial state. Living World has a separate record schema and import control.

## Overview, design concepts and details

This is an ODD description for model `frt-town-v3`. Imports of `frt-town-v1` and `frt-town-v2` use their original transition rules. [ODD protocol](https://doi.org/10.18564/jasss.4259)

| Section | Specification |
| --- | --- |
| Purpose | Examine how opportunity, selective memory, preferences and reciprocal participation jointly affect synthetic relationship histories. |
| Entities and scales | A slot is one of four parts of a day. Agents have seven trait values, private weights, value requirements, social/growth/autonomy motives, energy, money, recovery and cached impressions. A sparse dyad stores familiarity, friendship, trust, strain, directional interest, responses, satisfaction, commitment, refusal and the numbered episodes it has formed. There is at most one active romantic partner per agent. |
| Initialization | A keyed generator creates heterogeneous residents without romantic pairs or previously observed traits. The opening displays the second simulated slot to show more than the morning commute. Seed 73 is the default. Names and age are fictional labels with no gender rules. |
| Process and scheduling | Each resident chooses a feasible activity from their routine, energy, recovery and optional opportunities. Rest replenishes energy, work earns resources, and training spends money and energy and may increase a quality. Existing partners independently allocate relationship effort and may leave. Contacts are paired without replacement by venue, optionally within a public group. This includes residents training at a public venue. A contact updates both participants’ memories. |
| Design concepts | Local evaluation uses the actor’s weights, own traits and remembered target traits. Ordinary contact can create friendship. Romantic bids spend energy, and a recorded refusal blocks further romantic pursuit for that pair. Formation requires separate current choices by both participants and current scoped authorization. Either resident can end the active episode on any slot. After an ordinary encounter, two single, recovered residents can independently opt into a fresh opportunity once eight slots have elapsed since ending. The earlier episode stays closed and visible in history. |
| Observation | The town view shows public events and ties. The resident view replaces the map with own activity and resources, cached impressions timestamped by last encounter, and addressed events. Targets of private interest and subjects of old impressions are separate from the audience. Researcher view shows scripted hidden events and actual values, including a comparison between old impressions and actual state. The perspective control scopes rendering and the entire synthetic state is available to an inspecting browser user. |
| Collectives | Open venues allow all attendees to be paired. Group-constrained venues partition by three arbitrary groups. Home is a private context and has no public encounter lottery. Social opportunities are therefore time dependent. |
| Learning | Optional adaptation increments communication weights on some shared maintenance slots. This is a stipulated sensitivity variant. The current model excludes demographic group effects and strategic deception. |
| Stochastic processes | A deterministic draw is addressed by seed, slot, participant identifiers and channel. Changing a policy does not consume draws for unrelated events. The same draw keys may correspond to different reachable histories when actions alter opportunity or state. |
| Outputs | The bounded event feed supports observation. Cumulative counts and ordered-trait histograms support mechanism comparison. A replay contains a model version, configuration, slot and ordered intervention prefix. Replaying regenerates the resident states as well as the metrics. |

## Model and measurement

Let (Q_i(t)) be the actual quality vector, (O_{ji}(t)) resident (j)’s latest observation of resident (i), and (W_j(t)) the observer’s preference weights. The weighted preference score is the dot product of (W_j) and (O_{ji}), divided by the total weight. It is undefined until observation and abstains under a failed strict value requirement. Similarity uses mean absolute trait distance. The upward policy adds a perceived status gap; the exchange policy blends preferred qualities with observed income and education; the reciprocal policy uses delivered responses and the actor’s own cumulative bids. Opportunity constrains the matching scheduler independently of the scoring rule. The mixed population assigns heterogeneous policies. These are synthetic model variants with heuristic thresholds.

For each trait, report the ordered counts of targets below, equal to, and above an actor, independently for eligible matched contacts, pursuit attempts and formed ties. Pursuit uses perceived qualities. The contact comparator is exposure-matched in the sense of sampling the same scheduler’s eligible encounters. It is pooled over slots and not adjusted for actor, venue selection or changing availability. A partnership contributes both ordered directions, so its above and below counts must be symmetric. These symmetric counts cannot detect a directional demographic pairing pattern. Such a claim would require a declared reference group or role and a comparator with the same strata. The synthetic study does not assign demographic behaviors.

On the resident metrics panel, exposure-adjusted attention is attempts per 100 eligible matched encounters in the selected resident’s current venue. The percentile is the fraction of comparable residents strictly below the selected resident on observed incoming attempts there. Friendship degree counts neighbors with a friendship tie, not all encounters. The inspector shows current ordered traits together with directed interests. Each measure has a separate denominator or definition.

Lean AW01–AW03 establish contact-conditioned memory preservation and deterministic local decision invariance for fixed observation traces. The TypeScript engine tests stale observations and contact scheduling independently. The Lean abstraction does not establish whole-engine correspondence or prove that endogenous contact traces are observationally equivalent. [AutonomousTown.lean](../FRT/Research/AutonomousTown.lean)

The episode protocol checks the current romantic-contact scope before proposal, approval or formation, and checks separate fresh grants at formation. A denial observed while executing a pending attempt discards that attempt. Unilateral closure remains available independently of the contact scope. The town currently handles proposal and formation serially within one slot. [Lean protocol and finite cross-check](../research/RELATIONSHIP-EPISODES.md#fieldwork-integration-and-runtime-checks)

The v3 observer and resident feeds keep 12 events per audience and display the latest five. The older v1 and v2 replays retain their original event buffer and supply public events to the resident feed. Their own activity and cached impressions are still available in the resident view. [Observation benchmark](../research/AUTONOMOUS-TOWN.md#audience-specific-event-retention)

## Operator guide

From the checkout:

```sh
cd worlds
npm ci
npm run dev
npm run build
node scripts/package-town.mjs
npm test
npx playwright install chromium firefox
npm run test:e2e
FRT_BROWSER_NAME=firefox npm run test:e2e
node scripts/town-study.mjs
node scripts/town-study.mjs --benchmark
node scripts/town-study.mjs --episode-audit
node scripts/town-study.mjs --observation-audit
```

Open `worlds/dist/fieldwork.html` directly in a browser to play offline. The file includes the town, in-app routes, fonts and experiment worker. The separate evidence laboratory is available in the hosted build. CI includes the standalone file in the Worlds artifact.

Use `FRT_BROWSER_BIN` for an installed Chromium. Browser checks exercise the production preview. The study writes full paired-seed inputs and histograms to stdout. The app runs entirely in the browser. TypeScript owns the discrete state and scheduler, a browser worker runs the paired-seed experiments, and a DOM map uses native buttons for keyboard selection. CSS transitions depict activity changes while simulation time remains driven by discrete slot timers. The browser map accepts up to 40 residents. The headless model supports benchmarks up to 200.

[Research evidence and findings](../research/AUTONOMOUS-TOWN.md) · [Verification](FRT-WORLDS-VERIFICATION.md)

[Desktop capture](images/frt-town-desktop.png) · [Mobile capture](images/frt-town-mobile.png)
