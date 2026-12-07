# FRT Worlds — Life Journeys: longitudinal simulation research and architecture

**Status:** exploratory research and proposed specification, 2026-12-07. No runtime or Lean changes in this PR. Base: illustrated Worlds commit cc454022a5118fcf67f36b5c177503f29ba0c2ee; formal inventory on main 76fb32c9. Companion: [reference-locked UX](../worlds/art/LIFE-JOURNEYS-UX.md). Proposed model version names are not releases.

## 1. Objective and actual baseline

Expand from short adult relationship experiments into an autonomous town in which lives, relationships, goals, households and generations evolve together. Preserve the observer role, optional opportunity interventions and meaningful choices. Marriage, parenthood and reconciliation must not be winning conditions. Ordinary independent lives must be equally legible and viable.

Inspected worlds/src/town.ts, town-ui.ts, current art review, mathematical specification and theorem registry. v3 is default; v4 adds bounded private affect and voluntary support; v5 adds directed loss memory, contact-gap proxy and optional solitude. The seeded hash is addressed by seed, tick, actor, counterpart and channel. Initial 32 adults (2–200 configurable) are 20–44 and all single; ages do not advance. Four slots per day, 1.5s/slot at 1×, 2,000-slot limit (500 days). Morning routines are fixed; no weekends. Venue cohorts are sorted by addressed draw and paired, not a planned social network. Attraction combines observed quality and preferences; formation requires mutual willingness. Existing partners are excluded from romantic pursuit; fidelity is therefore partly enforced, not a free behavioral choice. Conflict uses effort, time and autonomy, strain and repair; recovery is a 1/3-night counter distinct from v4 affect. No marriage, household, parenting, birth, retirement or mortality. Recent events cap at 180, audience feeds at 12; episode history is more persistent but not a lifetime record. State cloned each tick; exported record rebuilds history by replay from seed. Latest illustrated branch now has separate navigation, portrait directory, recent personal journal and public relationship timeline, not a complete life archive. See [Riverside review](../worlds/art/RIVERSIDE-PLAYABLE-REVIEW.md).

## 2. Evidence and boundaries

Scoping review, not systematic review, empirical calibration or novelty certification. Searches on 2026-12-07: life course agency/linked lives; relationship satisfaction age/duration; parenthood longitudinal meta-analysis; commitment investment; infidelity; vulnerability stress adaptation; family stress; agent planning; competing-risk microsimulation; ODD; autonomous games and accessibility. Sources below inspected via indexed abstracts/summaries and official pages; no claim of full-text review. Record access status and contradictory findings before parameter estimation.

| Source | What it motivates | What it does not establish |
|---|---|---|
| [Elder 1998, life course as developmental theory](https://doi.org/10.1111/j.1467-8624.1998.tb06128.x); [principles overview](https://pmc.ncbi.nlm.nih.gov/articles/PMC3307990/) | Lifelong development, agency, timing, linked lives, historical and geographic context | A mandatory sequence of marriage and children |
| [Bühler, Krauss & Orth 2021](https://pubmed.ncbi.nlm.nih.gov/34928690/) | Age and relationship duration as different axes of satisfaction | Individual trajectory prediction or universal decline |
| [Bühler & Orth 2022](https://pubmed.ncbi.nlm.nih.gov/35878099/) | Longitudinal rank-order stability and changing contexts | Fixed satisfaction trait |
| [Investment Model meta-analysis](https://doi.org/10.1111/pere.12268) | Satisfaction, alternatives and investments are distinct from commitment; 202 samples, 50,427 participants | Sunk cost creates an obligation; correlations are causal coefficients |
| [Karney & Bradbury 1995](https://pubmed.ncbi.nlm.nih.gov/7644604/) | Vulnerabilities, stress and adaptive processes in marital trajectories | Random conflict or uniform divorce risk |
| [Mitnick et al. 2009](https://pubmed.ncbi.nlm.nih.gov/20001143/); [2022 parenthood meta-analysis](https://pubmed.ncbi.nlm.nih.gov/35936242/) | Changes during pregnancy/first two postpartum years and heterogeneity; separate childless comparison | Parenthood inevitably reduces wellbeing or causes separation |
| [Masarik & Conger 2017](https://doi.org/10.1016/j.copsyc.2016.05.008); [hardship and child adjustment review](https://pmc.ncbi.nlm.nih.gov/articles/PMC12541141/) | Financial pressure, distress, parenting and interparental conflict as separable pathways | Poverty determines moral worth or child destiny |
| [Fincham & May 2017](https://pubmed.ncbi.nlm.nih.gov/28813298/) | Contextual, relationship and individual correlates of infidelity; alternative hypotheses | A trait, gender or opportunity determines betrayal |
| [Park et al. 2023](https://doi.org/10.1145/3586183.3606763) | Observation, memory, reflection and planning can support believable social agents | Human validity, or the need for nondeterministic LLM decisions |
| [Statistics Canada LifePaths](https://www.statcan.gc.ca/en/microsimulation/lifepaths/overview) | Longitudinal events and competing risks in an open population | Canadian demographic rates transfer to fictional Riverside |
| [Grimm et al. ODD 2020](https://doi.org/10.18564/jasss.4259) | Document model entities, scales, scheduling, submodels, rationale and evaluation | A description alone validates a model |
| [EA Neighborhood Stories](https://www.ea.com/games/the-sims/the-sims-4/news/neighborhood-stories-system?setLocale=en-us) | Autonomous non-player life changes and configurable event categories | Use the same hidden rules or copy protected assets |

Complement earlier [emotional lifecycle](WORLDS-EMOTIONAL-LIFECYCLES.md), [additional priorities](WORLDS-ADDITIONAL-RELATIONSHIP-PRIORITIES.md), [v5 social lives](WORLDS-SOCIAL-LIVES-V5.md). Further targeted review needed for co-parenting after separation, child development and adoption, age-specific mortality, cultural/institutional variation in marriage, kin networks, migration, retirement, bereavement, long-run time use, financial allocation and measurement invariance. Start with no empirical parameter claims.

## 3. Proposed architecture (ODD-oriented)

Entities: Person, RelationshipEpisode, Agreement, Household, KinshipEdge, Goal, Capability, Issue, Plan, Opportunity, Event, ObservationRecord. Stable opaque IDs never recycled; names are display labels. Preserve existing v1–v5 engines, imports and fixtures exactly. New versions share a pure transition contract, not retroactive edits. Store dates as integer day/slot, birth day (negative allowed for initialized adults), membership interval, episode identity and branch identity. Separate relationship, residence, legal/institutional union, parenthood and caregiving. A person may have no romantic tie and many friendships or kin ties. Explicitly version institution policy rather than assuming one universal law.

State separation:
- World truth: actual events, agreements, resources, location, relationship and household intervals.
- Personal information: what was observed, communicated or disclosed, provenance, uncertainty, and last update. No latent partner trait as direct agent input.
- Preferences and values: heterogeneous and revisable, separate priorities for personal growth, commitment, family, care, rest and autonomy; no single attractiveness or moral rank.
- Feasible actions and authorization: separate from desire and willingness; refusal and withdrawal always binding.
- Presentation: audience-specific read-only projection; animation cannot consume engine draws.

Agent policy proposal: feasible actions first; evaluate multiple goals using own information, resource costs and expected consequences. A simple bounded utility policy can choose among feasible actions plus abstention. Compare fixed priority, stochastic utility and bounded planning under the same opportunity draws; no universal human utility. Use explicit plan steps with earliest/latest time, resource reservations, cancellation and replanning. Do not use real-time LLM outputs as authoritative transitions; optional narrative summaries must derive from recorded facts and be labeled, with reproducible template fallback. Compare memory/planning with no-memory and fixed-routine controls. Use stable addressed draws with documented channels and unordered vs directional IDs. New births use deterministic allocation independent of render order.

### Ordered slot transition

1. Apply exogenous scheduled events and advance calendar/age.
2. Update available resources, affect decay and known changes.
3. Construct feasible plans and action proposals from local observations.
4. Resolve resource conflicts, venue availability and independent permissions with deterministic tie breaks.
5. Apply actual activities, encounters, and agreed joint actions.
6. Process due relationship, agreement, household and lifecycle transitions; explicit order for competing transitions.
7. Deliver only authorized observations, update memories, event ledger and summaries.
8. Freeze state for audience projection; checkpoint when due.

Do not let a same-slot discovery influence an earlier proposal unless a separate, documented interaction phase permits it. Simultaneous conflicts need explicit precedence (death/withdrawal cancels pending formation or union; invalid resource reservation cannot execute). Test permutation invariance where promised; otherwise document stable order.

## 4. Calendar and fast-forward decision

Adopt a deterministic fictional Gregorian calendar as proposed default, with explicit scenario epoch (e.g. 1 Jan Year 1, proleptic Gregorian rules, no DST/timezone). Date arithmetic is pure integer, not host Date/timezone. Retain four abstract slots/day for the first long-horizon slice; do not display invented minute precision. Exact intra-slot minutes may be added only with a new scheduler. Derive weekday, month, year, age and anniversary from date. Define leap-day birthday policy (Feb 28 in non-leap years, proposed), test month/year boundaries. Alternative compressed calendar is a distinct experiment, not a UI speed setting.

| Cadence | Candidate decisions |
|---|---|
| Each slot | Daily action, resource use, authorized interaction, affect, private/public events |
| Daily | Rest, household workload, plan review, overdue obligations |
| Weekly | Work/study schedule, weekend, invitations, recurring commitments |
| Monthly or state-triggered | Budgets, goals, career planning, marriage/family discussion, unresolved issues |
| Annual/birthday | Age, long-term life stage, review goals/capabilities |
| Event-driven | Acceptance, withdrawal, relocation, birth, institutional transition, death |

Monthly review must not be the only time a person can withdraw. Age is derived, not randomly incremented. Life transition timing depends on circumstances, not mandatory age milestones. Initial scenario can include established friends, couples, former partners and households with explicit consistent prehistory; no invented prior memories when initialization does not include them.

At current 1×, six seconds/day; 365 days = 36.5 minutes. Proposed 1×/4× detailed play, 16×/64× accelerated playback, next day/week/month/year or next authorized event; long fast-forward runs actual same transitions in a Web Worker with progress, cancel, maximum horizon and checkpoint. A playback speed affects only rendering and batching, never model time or RNG. A 30-year run is roughly 43,830 slots. Do not guarantee speed until benchmark. For next-event stop, predicate uses active audience, not hidden affair, pregnancy or attraction, to prevent timing leaks; stop before displaying a future snapshot if cancelled, branch at exact committed tick. Offer optional auto-pause on authorized milestones, no forced drama. Historical read-only timeline scrubbing and fork-from-history are distinct from advancing simulation. Start with five-year horizon target; profile before 30/80-year expansion.

Hazard modeling: if a rate is proposed per year, convert to slot/day probability as 1-exp(-rate * intervalInYears) only under constant-hazard assumption. Never reuse a per-slot breakup probability as per-month probability. Competing event hazards need an explicit total hazard and event selection or another justified scheduler; prohibit independent impossible combinations. Reassess rate scales after changing cadence. Use synthetic parameter families with zero-event controls rather than arbitrary real-world rates.

## 5. Commitment, marriage and fidelity

Represent Agreement with parties, mutually accepted version, terms, effective time, disclosure scope, end reason and immutable history. Separate relational episode, marriage institution, household membership, and agreement. Proposal may be refused or expire; acceptance binds exact current version, not old assent. At union formation both adults must independently choose, meet scenario eligibility, and have no conflicting institutional union under the configured monogamous profile. Marriage is not a high score. Divorcing/separating can be initiated unilaterally; legal processing and relational withdrawal distinct. No legal-delay rule forces contact, intimacy or cohabitation. No actual legal advice; institutions are synthetic and configurable.

Fidelity: partnered adults may encounter and develop private attraction; feelings, deliberate approach, boundary-respecting friendship, explicit renegotiation, ending an agreement and prohibited conduct are distinct. For research on freely chosen loyalty permit actions that violate one's own promise only when independent counterpart consent and all safety constraints hold. No bypass of another person's refusal. Model actual breach relative to a known active agreement; avoid treating friendships, feelings or mere contact as infidelity. Track undisclosed breach vs suspicion vs evidence vs disclosure, false positive and false negative beliefs. Third party may have incomplete information; do not make them automatically culpable. Never reward coercion, secrecy tactics, surveillance or manipulation. Nonromantic trust violations (broken promise, missed obligation, breach of confidence, financial dishonesty) are similarly explicit, with accident/capacity failure separated from intentional violation. Repair, apology, forgiveness, restored trust, continued contact and reconciliation are independent choices.

Candidate finite checks: same attraction, different agreement; same observed conduct, different actual breach; same breach, different knowledge; same observed faithful action under forced vs freely available alternatives (AG results); forgiveness without restored contact; two pending proposals cannot both create incompatible unions; cancellation invalidates stale acceptance. Map to [CF/PA/FC/LT/AG/PC theorem registry](../docs/THEOREMS.md) as research leads, not proofs of numeric engine. New Lean lemmas should target finite transition guards, interval consistency and observational countermodels separately.

## 6. Households and children

Household ID, dwelling/capacity, resource pool with ownership and contribution, responsibility assignments, dependents, interval membership. Work and care compete for time/energy; care has real modeled cost, may be voluntary or an assigned obligation, not romantic credit. Separate biological, adoptive, guardian and caregiver edges. Acyclic parent graph; parent/guardian age constraints defined by scenario, no adult romantic matching with minors or prohibited close kin. Children have age-appropriate needs, school/play and developing autonomy; they are not a compatibility reward. No sexualized minor content. First family vertical slice can use initialized households and a parenthood-planning decision, then add abstract scheduled birth/adoption after independent decisions and explicit scenario prerequisites. Pregnancy/health data private by default; no intimate detail, involuntary pregnancy mechanism or arbitrary forced parenthood in the first release. Allow choosing no children, non-parent caregivers and single parent households. Separation does not erase kinship; child welfare, safe caregiving capacity and co-parent responsibilities continue without compelling former-partner contact. Death/exit releases active responsibilities through a safe reassignment or explicit unresolved-care state; never silently delete a dependent. Family finances distinguish income, costs, shared and individual resources; no gender-coded tasks. Household options reflect accessibility and time constraints.

Long-term expansion: life-stage portraits and size/pose variants, school and community, employment shifts, housing changes, elder care, retirement, bereavement, migration and open population. Separate survival/departure from romantic ending; preserve archive. Stable population budget and virtualized presentation; do not replace dead/departed IDs. No real demographic predictions without validated data, denominators and contextual sampling. No age, disability, appearance or faith-based moral ranking.

## 7. Conflict, attachment and transformation

Issue record: participants, topic (time, finances, household work, values, future plans, trust, communication, caregiving), actual incompatibility, private appraisals, proposed solution, requested pause, accepted resolution, unresolved history. An issue can recur; not every disagreement is a fight. Compare withdrawal, constructive pause, negotiation, apology, independent exit and unresolved outcome. No inference of internal emotion from expression. Each action uses available knowledge. Attachment/security, jealousy, uncertainty, longing and self/other perceptions should be distinct optional state variables; do not reduce to a universal score or diagnose. VSA-inspired tests compare matched stress and different response strategies. Family Stress-inspired experiments distinguish resource pressure from parental distress and care outcomes; avoid deterministic child outcomes. Connect portable skills and independent goals to capabilities earned through activities, retained after relationship ends; permissions do not transfer automatically. Goal progress measures personal aims and capabilities, not desirability or number of partners.

## 8. Persistence, performance and formal validation

Current clone/replay-from-zero approach is a bottleneck for 40k+ slots; first profile 32/100/200 adults, 1/5/30 years. Use canonical serialization of integers/quantized state where practical, versioned checkpoint with model version, config, seed, tick, branch ancestry, intervention log, scheduler, next ID, state hash and event prefix hash. Append structured events with ID, date, participants, kind, episode/agreement/household references, audience and provenance; snapshots/indexes by resident/date and relation. No hidden event in public index, count, badge, URL payload or search. Persist locally with IndexedDB as candidate, memory fallback/export and migration tests. Keep full histories for research with bounded storage budgets; UI summaries are projections, not deleted memories. Replay from a validated checkpoint must equal full replay and incremental/chunked runs. Preserve old 65KiB/2,000-slot record limits for old schemas; new import format declares caps and validates untrusted records. Worker cancellation returns last committed complete tick. No hidden RNG calls from animation. Measure CPU, memory, checkpoint bytes, archive size, 95th-percentile frame/worker latency and import time; set budgets after baseline. Initial target 30fps on budget mobile in detailed mode, ≤100ms cancel responsiveness where feasible; document measured hardware.

Proposed invariants: no minor enters adult matching; mutual valid formation/union; no invalid/stale acceptance; withdrawal terminates permission; one active union per configured exclusive profile; no impossible concurrent birth/departure; no kin cycle; unique stable IDs; resource and time conservation; no unauthorized event projection; exact replay parity across batch sizes, saves and layout; legacy tests unchanged. Test adversarial imports, leap years, simultaneous events, one-sided decisions, false suspicions, refusal persistence, chosen single life, zero-event conditions, dependent care after separation and death, population cap, no future knowledge. Property tests across seeds and finite exhaustive small worlds; use Lean for normative guards and epistemic countermodels; no theorem claimed here.

## 9. Research experiments and gates

| Experiment | Matched control and measurements |
|---|---|
| Calendar | Existing engine vs new calendar wrapper; fixed date mapping, legacy trace parity, weekday schedules versioned |
| Intentional social plans | Random venue pairing vs invitations/recurring groups; unique encounters, repeated contacts, network diversity, opportunity access |
| Commitment | Choice-enabled vs architecture-enforced exclusivity; agreement compliance, voluntary exit, accepted/declined proposals, suspicion errors |
| Family | Childless/parenthood plans and different resource/care conditions; individual goal progress, distribution of care, child needs met, stress, not marriage success score |
| Conflict | Same stress, alternate response policies; repair, recurrence, exit, independent welfare |
| Memory/longing | Reminders on/off; trajectories and privacy, no implied permission |
| Life outcomes | Stable single, partnered, family, repeated and ended relationships; distributions of goals, autonomy, care, flourishing and capabilities, not romantic leaderboard |

Run predeclared matched seeds across plausible parameter ranges; report denominators (eligible opportunities, person-time, couples, children), effect heterogeneity, sensitivity, negative results and violations (must be zero for normative guards). Separate structural identifiability, synthetic sensitivity and human validity; no claims from one illustrative life. Independent playtest for understanding, qualitative narrative plausibility, accessibility and replay comprehension, not a human prediction study. Later empirical bridge requires consent, data license, ethics review and preregistration where applicable.

## 10. Incremental roadmap

- G0 (now): research/UX specification and design-only prototype. Review with maintainer; no new engine.
- G1 (proposed v6): calendar, birthdays, durable audience history, checkpoint/worker, 5-year replay and planned weekly activity; tests first. Reuse current v5 affect as declared baseline. Keep default stable until reviewed.
- G2 (v7): agreement and marriage ledger, initialized couples, competing choices and explicit nonromantic broken promises; then consent-safe fidelity alternatives and epistemic discovery. First proof: marriage and withdrawal independent of affect.
- G3 (v8): household responsibilities and finances, initialized families, child-safe aging, then scheduled new family events. Test co-parenting after separation.
- G4 (v9): goals, career, evolving priorities, richer conflict/repair, capabilities, support and agency integration.
- G5 (v10): open population, retirement, mortality, intergenerational stories, performance and robust archival navigation.

Each milestone requires model specification, versioned replay, formal obligations, tests and real game screenshots, plus research limits. Do not destabilize active Riverside art work: this branch is stacked above PR #19; merge research after visual branch integration or transplant reviewed documentation only. Names in reference boards are examples, not approved production registry. No prophets/family names in new fictional naming; preserve existing historical records.
