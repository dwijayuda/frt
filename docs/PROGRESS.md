# Progress

## Living Town LT7 qualification

The LT7 draft is stacked on the independent LT6 review at `f09524578cce1410046227340f1e5b5bcb77498a`. [LT6 browser closeout](https://github.com/dwijayuda/frt/actions/runs/48884182102) verified Firefox and native offline play in Chromium and Firefox on the exact LT6 tree. The LT7 companion builds Town and Research as separate entry pages in one Vite asset graph. Both reuse the existing verified PNG derivatives and WOFF2 face sources. The Canvas entry no longer imports the legacy DOM map through its shared activity-label helper. Historical models, art registries and replay records keep their existing formats.

The LT7 workflow rebuilds the exact hosted and standalone editions, runs the inherited Canvas and Atlas checks, and measures the LT6 reference and LT7 candidate serially on the same runner for each browser. See the draft PR for final gate results and artifact identities.

Playback profiling identified pavement containment and visibility checks as costly. LT7 rejects only mathematically disjoint bounding boxes before the existing polygon tests, and reuses the fixed vertex list for each district and mobility mode. The geometry, boundary tolerance and shortest-path tie order are retained.

## Living Town LT6 independent review

The stacked [Life Journeys review](living-town-2/LT6-INDEPENDENT-REVIEW.md) covers journal and branch readability, recoverable local record operations and direct optional entry from Town. The original qualified LT6 and the frozen LT5 are the comparison refs. The stacked candidate is for owner review.

## Worlds generations

Stage 6 was approved at `53a08ed`. Stage 7 adds the opt-in regional and intergenerational replay. See the [Stage 7 report](FRT-WORLDS-STAGE7-REPORT.md) for runtime assumptions, fixture limits, measured evidence, and open checks.

The Stage 7 follow-up distinguishes an optional market visit from the completed return in the Life journal. The [character transformation research](FRT-WORLDS-CHARACTER-TRANSFORMATIONS.md) proposes visual experiments for a separate decision.

The Stage 7 visual pilot shows Sol’s age transition in the family notebook and illustrates Rina’s supervised proof and independent print. A single temporary accessory has two distinct addressed impressions, grounded in the recorded encounters. [Review cases](FRT-WORLDS-STAGE7-REPORT.md)

## Worlds families

Stage 5 was approved at `718b111`. Stage 6 adds the opt-in household and care replay. See the [Stage 6 report](FRT-WORLDS-STAGE6-REPORT.md) for the care allocator, audience boundaries, and current acceptance items.

## Worlds commitments

Stage 4 was approved at `b8325a6`. Stage 5 adds a separate replay version for agreement versions, civil choices and directional conflict records. See the [Stage 5 report](FRT-WORLDS-STAGE5-REPORT.md) for the comparison and open acceptance items.

## Worlds product architecture

Stage 3 was approved and merged. Stage 3.5a keeps the accepted simulation and visual baseline while separating entry routes, research lifecycle, model metadata and Town presentation. The hosted build defers optional research routes. The standalone build still runs from one file. See the [architecture audit](FRT-WORLDS-STAGE35A-REPORT.md) and the [maintainer gates](FRT-WORLDS-STAGED-DEVELOPMENT.md#stage-35--product-architecture-navigation--web-release).

## Worlds calendar and durable history

Stage 3 adds a five-year opt-in calendar with deterministic schedule revisions and audience-specific event histories. Reproducible checks cover the stage's implementation contract and compare exact records across playback, import and historical forks. Existing formal results continue to apply under their stated assumptions. See the [Stage 3 report](FRT-WORLDS-STAGE3-REPORT.md) for measured limits and candidate status.

## 2026-12-06

Read all three tracked files at base `de478acbabf02866dcc360d5157bfc8bdd4ba7cb` and inspected the three-commit history. Created and checked out `research/frt-foundations-v0.1`. The local Elan shim had no configured default in the sandbox. Builds use the installed Lean 4.36.0 and matching Lake directly.

| Milestone | Status |
|---|---|
| M0 · Research bootstrap | Research questions, scoping methodology, source annotations, comparator matrix, mathematical specification and ontology delivered. Several comparators were screened through abstracts or remain leads. Apache 2.0 and CC BY 4.0 are now selected and documented. |
| M1 · Formal foundation | T01–T03 and finite checker built and exercised locally. |
| M2 · Dynamics | Complete. T04–T08, T11–T13, and verified finite checking for nested individual and mutual knowledge. |
| M3 · Synthetic experiments | Complete. Discovery, transformation, and reporting-shift baselines evaluated in reproducible seeded simulations with held-out dyads and time windows. Planning simulations also check outcome-dependent loss. |
| M4 · Empirical bridge | Complete under the roadmap's no-eligible-data path. Published dataset and licensing screen, preregistration-ready design, analysis rules and planning grid. Empirical validation unperformed. |
| M5 · Academic paper | Complete manuscript draft and reproduction package, with internal critical review. External peer review and submission remain outside this milestone. |
| M6 · Later | Decision support and a formal consent protocol remain open. |

The epistemic, dynamic and intervention examples have separate roles. The research branch first checked the T01–T03 build, then added the remaining dynamics and reran Lake. All completed modules are included in `FRT.lean`. A clean Windows checkout passed the proof and fixture checks. The first GitHub Actions run passed on Ubuntu. See [verification](VERIFICATION.md) for commands and fixture scope.

The earlier [mutual-acquaintance branch](https://github.com/dwijayuda/pskernel/tree/research/mutual-acquaintance-dynamics-20261118/research/mutual-acquaintance) was located through branch comparison. Standard root and subtree license paths were absent and the relevant READMEs provided no reuse terms. FRT did not incorporate material or derive a detailed concept mapping from it.

The follow-up completed a finite multi-round discrimination theorem for conditionally independent symmetric reports, a restricted open-loop policy characterization, and a calibration-ambiguity countermodel. The exact two-round weights agree across Lean and Python. Source checks and proof scope are in the [noisy identification note](../research/NOISY-IDENTIFICATION.md).

The M5 [acceptance record](M5-ACCEPTANCE.md) links the finished artifacts and records their scope. Next research priorities are adaptive and latent-seed policies with calibration uncertainty and external scrutiny of measurement and autonomy assumptions.

## v0.2 continuation

Branched from the latest verified v0.1 history at `18faae83cc6ffa2c43c5c520b7f3f4fc02a3fa6b`. Verified baseline CI, rebuilt and ran the Lean and Python checks, cross-checked fixtures, and reproduced the 108 archived settings. The v0.1 manuscript and results are unchanged. The [G0–G6 gate record](../research/V02-GATES.md) links adaptive equivalence, mixture injectivity, partial identification, simulations, the measurement addendum and the second manuscript. No human data were obtained. G6 remains optional and deferred.

## Relational dynamics continuation

Started independently from verified v0.2 on `research/frt-relational-dynamics-v0.3`, leaving the Playground branch unchanged. Added scoped candidate results RD01–RD06 for preferences, commitment, counterfactuals, stability, directed copying and revocable authorization. See [research note](../research/RELATIONAL-DYNAMICS.md). Local Lean is unavailable, but corrected commit f029292 passed [CI run 47573802762](https://github.com/dwijayuda/frt/actions/runs/47573802762), including 48 build jobs, 334 audited theorem declarations, all prior 13 Python tests, both archived research grids, and the new executable examples. The initial build failed only on unused typeclass assumptions; these were omitted without weakening the linter. No empirical data or approval.

Added candidate integration results RD07–RD09: arbitrary finite binary choice-trace ambiguity under unobserved menus, uniform rank bounds on changing transitions across action schedules, and persistence of denied authorization over histories. RD07–RD09 verified at `52f777d0246dbccaa123a3b2bfd5db78f8a68ed4` by [CI run 47574258202](https://github.com/dwijayuda/frt/actions/runs/47574258202): 50 build jobs, 372 audited theorem declarations including helpers, 13 existing Python tests, both archived experiment suites, and the new Lean examples. The strict proof audit remained unchanged. The integration required repairing case analysis and omitting an optional unsafe generated constructor-index helper, as in the existing Formula module.

## Unified relational dynamics

Added candidate UD01–UD06 integrating a deterministic world transition, separate scoped authorization, trusted actor boundary, per-action guard, mixed histories, current viability, robust plans and observation-based policy attempts. See [unified research note](../research/UNIFIED-DYNAMICS.md). Baseline documentation CI 47574393849 passed. Verified at commit 6af7fae by CI run 47594970918: 54 Lake jobs, 417 audited theorem declarations, 13 Python tests, both prior archived grids and the new unified Lean examples. The initial decidability error was repaired with an explicit proof.


Added UP01–UP04 candidates on observation-contingent viability, exact one-step information-cell characterization, a separation example, and future revocation. See [observation policies](../research/OBSERVATION-POLICIES.md). UP01–UP04 verified at 21a8cf2 by CI 47595229844: 56 Lake jobs, 434 audited theorem declarations, 13 Python tests, both archived grids and the unified and policy Lean examples.


Added US01–US03, executable finite one-step synthesis with soundness and completeness relative to the enumerated model. See [synthesis](../research/FINITE-POLICY-SYNTHESIS.md). US01–US03 verified at e24285b by [CI 47595545805](https://github.com/dwijayuda/frt/actions/runs/47595545805): 58 Lake jobs, 445 audited theorem declarations (including generated helpers), 13 existing Python tests, both archived simulation grids and all new Lean executable suites. The finite synthesis fixture returned coarse=false, fine=true, fine_policy=[false,true], empty_worlds=false, empty_actions=false, incomplete_actions=false. The initial synthesis proof failed on a case-split equality and was repaired without changing the statement or audit.

## Finite-horizon continuation

Added FH01–FH04 candidate deterministic belief-state search, executable observation-history policy, correctness equivalence and cooperative task counterexample. See [finite horizon](../research/FINITE-HORIZON.md). FH01–FH04 verified at 681b734 by [CI 47596337479](https://github.com/dwijayuda/frt/actions/runs/47596337479): 62 Lake jobs, 471 audited theorem declarations, 13 Python tests and both archived simulation grids. The horizon fixture returned informative=[false,false,true,false], blind=[false,false,false,false], policy=[ask,left,right,none], revoked=false. Two initial build failures were repaired by renaming reserved binders and using explicit safe action equality; no proof statement or audit was weakened.


Added BS01–BS04 candidates for branch-specific stopping, monotone budgets, explicit decision outcomes, runtime withdrawal, and independent Python verification. See [bounded stopping](../research/BOUNDED-STOPPING.md). BS01–BS04 verified at ff275bd by [CI 47596787961](https://github.com/dwijayuda/frt/actions/runs/47596787961): 64 Lake jobs, 492 audited declarations, 18 Python tests, 12,288 exhaustive-oracle comparisons across 4,096 binary models, matching Lean/Python horizon and stopping fixtures, prior archives and all executable tests. Initial constructor/syntax/linter failures were repaired without weakening statements.


Added CH01–CH04 candidates for declared exogenous control histories, robust bounded policy synthesis, soundness/completeness and withdrawal countermodels. See [control histories](../research/CONTROL-HISTORIES.md). CH01–CH04 verified at 9d25208 by [CI 47597220658](https://github.com/dwijayuda/frt/actions/runs/47597220658): 66 Lake jobs, 516 audited theorem declarations including helpers, 18 Python tests, both archived grids, all prior Lean executable suites and the new control-history suite. The fixture reports unchanged=true, unrelated=true, withdrawal=[false,false,false,false], ready=true, already_done=true. Two unnecessary equality assumptions were removed without weakening verification.


Added an independent Python control-history fixture comparison; separate CI required for this test-only extension.

## Scientific consolidation

Baseline b0affda passed CI 47597446698 (516 audited declarations, 66 build jobs, 19 Python tests). Added CO01–CO03 candidate sharp joint missingness/misclassification bounds, belief/evaluator separation and checked history interface. See [research note](../research/CONSOLIDATION.md). CO01–CO03 verified at f02001f by [CI 47598773896](https://github.com/dwijayuda/frt/actions/runs/47598773896): 72 Lake jobs, 563 audited declarations, 23 Python tests, 3,640 small missingness/error count configurations matched exhaustive contingency tables, new evaluator and history fixtures matched Lean and Python, and prior archives/tests passed. The initial proof projection and decidability issues were repaired without weakening the statements or audit.


Added PT01–PT04 candidates for sharp paired-change identification, controlled belief/evaluator dynamics, decentralized information obstruction, and exact calibrated sensitivity. See [paired transformation](../research/PAIRED-TRANSFORMATION.md). PT01–PT04 verified at 802d031 by [CI 47599422028](https://github.com/dwijayuda/frt/actions/runs/47599422028): 80 Lake jobs, 638 audited declarations, 27 Python tests, matching paired/evaluator/calibration fixtures, exhaustive paired-count and calibration tests, and both prior archives. Initial arithmetic simplification was corrected without weakening the proof.


Added the v0.3 working research note and a four-experiment static evidence laboratory with independent JavaScript model and Lean fixture checks; full CI 47599932325 passed. No deployment.

## Probabilistic preference formation

Baseline 793211f passed CI 47599932325 including five JS tests. Added PP01–PP04 candidate finite Bayesian comparator, stochastic evaluator formation, conditional report path countermodel and exact finite-grid inference. See [research](../research/PROBABILISTIC-PREFERENCE.md) and [inference](GRID-INFERENCE.md). PP01–PP03 verified at 9c6a538 by [CI 47601074727](https://github.com/dwijayuda/frt/actions/runs/47601074727): 82 Lake jobs, 672 audited declarations, 33 Python tests, five JS tests and both archived grids. PP04 exact finite-grid inference tests passed; its coverage argument is analytic, not Lean-formalized. Initial strict syntax/lint errors were repaired without weakening statements or audit.


PP05 verified at e24caec by [CI 47601544376](https://github.com/dwijayuda/frt/actions/runs/47601544376): 84 Lake jobs, 679 audited declarations including helpers, 35 Python tests, five existing JavaScript tests, matching Lean/Python probabilistic fixtures and prior reproduction archives. The new tests check exact finite-grid parameter identification and independently enumerate order/lag effects.

## Heterogeneous and reciprocal dynamics

HR01–HR03 candidate moment diagnostic, calibration drift counterexample/retention bounds, reciprocal stochastic joint transition and separate opt-in inputs. See [research note](../research/HETEROGENEOUS-RECIPROCAL.md). Verified in the subsequent full research workflow.

Added HR04–HR05 normalized local stochastic process and selection countermodel, and finite-grid dyad-level inference (analytic coverage argument, Python tests). HR01–HR04 verified at a8dcdad by [CI 47602732016](https://github.com/dwijayuda/frt/actions/runs/47602732016): 90 Lake jobs, 721 audited theorem declarations, 44 Python tests, five existing JS tests, matching Lean/Python fixtures and both archived grids. HR05 dyadic finite-grid inference passed independent exact distribution/coverage tests; the coverage argument is analytic, not Lean-formalized. Initial strict lint and arithmetic proof failures were repaired without weakening the statements.


Added three browser lessons on probabilistic order effects, heterogeneous mixtures, and reciprocal dynamics/selection. Selected JS–Lean fixture comparisons and independent coin enumeration; separate CI pending. No browser rendering or deployment claimed.

## Multidimensional continuation

Baseline `457fb22` built from a fresh clone and passed on GitHub. Work proceeded on `research/frt-multidimensional-preferences`. The [handoff](CONTINUATION-HANDOFF.md) tracks verified model facts, tested software and open scientific questions. The [critical review](../research/CONTINUATION-EVALUATION.md) ranks calibration and held-out testing ahead of expanding latent psychological vocabulary.

## Communication continuation

A [nine-experiment laboratory](../playground/README.md#communication), Lean proofs CI01–CI03, a practitioner research matrix and a source-restricted review have been produced. The prioritized research gates are recorded in the [communication roadmap](research-roadmap.md#communication-subtheory).

## Integrated communication release

Implemented CI04–CI07, archived exact synthetic comparisons with baselines, added a tenth lab experiment, and integrated the local reasoning interface and validation design. See the [acceptance record](RELEASE-ACCEPTANCE.md) for the scope of the integrated research candidate and boundaries of the empirical and application gates.

## Unified identifiability continuation

On the separate research branch, AH01–AH03 implement a Lean closure obligation and exact rational Python reference algorithms with independent exhaustive tests. See [research note](../research/ALL-HORIZON.md). Exact branch verification is required; no empirical validation is claimed.

AH04 adds an executable two-mechanism comparison and calibrated-anchor sensitivity diagnostic. See the [research note](../research/ALL-HORIZON.md#ah04-a-concrete-rival-mechanism-anchor-experiment); Python tests and exact-head CI establish implementation evidence, not empirical validity.

## Integration review

The AH01–AH04 head `9d2c60a` passed both Lean and browser jobs in [CI 47613499615](https://github.com/dwijayuda/frt/actions/runs/47613499615). Prepared a history-preserving integration candidate with main's exact product vision, documentation links and verification recipe. The separate Vite learning branch has overlapping UI paths and is not overwritten or declared integrated. Scientific validation and stable release remain open.

## FRT Worlds

The flagship app adds paired AH04 play, guided scenarios, an autonomous multi-agent workshop, counterfactual replay, reproducible experiments and a theory explorer. The static lab remains available. The [verification notes](FRT-WORLDS-VERIFICATION.md) distinguish finite fixture checks, conditional Lean results, and open user evaluation.

## Living World continuation

LW01–LW04 adds a costed five-agent model, local profile evaluation, pre/in/post pair states, autonomous scheduling and a researcher editor. See [research note](../research/LIVING-WORLD.md). Exact-head CI required. No new formal proof or empirical claims.

LW05–LW07: added directed experience, independent commitment actions, synthetic neglect/exit and recovery dynamics, voluntary goal revision and perspective-specific displays. See [model assumptions](../research/LIVING-WORLD.md). Exact-head tests required; no new Lean correspondence claimed.

LW09 adds an inspectable local one-step effort policy with a priority baseline, resource-scarcity costs, and recorded policy intervention. Reference tests and browser verification required; no empirical utility or optimality claim.

LW10 adds voluntary goal discussion, conflict and scoped repair with distinct refusal states and unchanged personal motives. Exact-head CI required.

LW11 adds cumulative cost accounting and a deterministic fixed-event policy experiment with equal initial state and unchanged active history. Verification is conditional on exact-head CI.

LW12 implements a public rotating meeting network alongside the open baseline, with explicit opportunity guards and a recorded environment intervention. Exact-head CI required.

LW13 adds versioned, validated single-prefix experiment interchange, public projection export and ten-event progression. Exact-head CI required.

## FRT Worlds initial integrated candidate

LW01–LW13 and the seven original model types are documented in the [acceptance record](FRT-WORLDS-ACCEPTANCE.md). Verification must be confirmed at the final branch head and after merge. No stable release tag or empirical validation implied.

## Learning-first story

Added a seven-chapter default story using guarded Living World transitions and exact priority comparison. See [story design](FRT-WORLDS-STORY.md). All finite paths and production browser behavior require exact-head CI; no learner study claimed.

Social World: contextual introduction, independent NPC contact, separate ordinary-contact state, selectable counterpart, original illustrated paper-theatre scene. See [design and assumptions](FRT-WORLDS-SOCIAL.md). Exact-head CI required; no empirical calibration or learner study.

## V0.4 first phenomenon increment

See [ontology seed](../research/PHENOMENA-ONTOLOGY.md) and [market identification](../research/RELATIONSHIP-MARKETS.md). Three isolated Python tests passed; candidate Lean results await exact-head CI. Autonomous town PR #3 remains separate. No empirical or full release claim.

Ontology intake expanded to 332 unique entries across twelve domains and 29 benchmark identifiers. Only sixteen entries have initial mappings; others are explicitly unaudited. RM01 is the new tested restricted executable benchmark. Initial Lean CI detected decidability elaboration errors; commit a360604 unfolds the relevant predicates, with verification pending.

RM01 and expanded registry passed all CI jobs at 171be0c (47673835373). RM02–RM03 add candidate Lean sharp bounds and feasible-edge equivalence, four locally passing Python tests, and new benchmark mappings. Exact-head verification pending.

RM02b adds sharp bounds for observed formations with a bounded number of missed jointly willing exposures. Five focused local tests pass. The first RM02–RM03 CI failed because omega did not reduce constructor projections; fixed in 03525b2 without changing statements. Full latest-head CI required.

All jobs passed at bd64115 (47674609796), 938 audited theorem declarations, 72 Python tests. Assumption audit adds RM04, AM01, DA01–DA02 candidate formal results and partial matching with abstention; see [audit](../research/ASSUMPTION-AUDIT-V04.md). New exact-head CI required.

The initial RM04/AM01/DA01 CI encountered unknown min lemma and unreduced lambda expressions; corrected at 4b4b00e. DA03 adds exact sparse interval feasibility and minimum error budget, with independent brute-force tests; latest CI pending.

At c9e8671 all jobs passed (47675688280), 969 theorem declarations audited, 79 Python tests. ED01–ED04 add causal and switched-dynamics candidates and five focused tests; see [research note](../research/ENDOGENOUS-DYNAMICS.md). Exact-head CI pending.

ED05 extends the one-episode lifecycle with a fresh-ID protocol, unilateral closure, independent grants and replay/stale-ID tests. See [research note](../research/RELATIONSHIP-EPISODES.md). Exact-head CI required.

ED05 exact-head CI passed at 94f4c62 (47676785742). EN01–EN02 add exact cumulative visibility and opposite-response adaptive observation-law witnesses; latest verification pending. See [popularity dynamics](../research/POPULARITY-DYNAMICS.md).

EN03 adds arbitrary time-varying network partition invariance and a bridge experiment with independently supplied approvals, removal and blocked opportunities. See [network opportunity](../research/NETWORK-OPPORTUNITY.md). Corrected EN01 two-sided tail count at ebc6edf; latest CI pending.

RB56 holds the initial EN03 network fixed and varies a one-round shared activity and current cross-group approvals. The five histories show how the same visible ties can conceal different structural conditions or agreement records. The reader chapter distinguishes formation, selection and social influence. [Network reader comparison](WHEN-TWO-GROUPS-STAY-APART.md) · [RB56 reproduction](../research/NETWORK-OPPORTUNITY.md#rb56-separate-access-and-approval)

RB57 uses PA01–PA02 to distinguish changing the reasons under consideration from changing the available options. The reader chapter applies the comparison to a fictional family memorial and distinguishes reports of customary practice, reported expectations and permission to tell a personal story. [Customs and personal boundaries](CUSTOMS-AND-PERSONAL-BOUNDARIES.md) · [RB57 reproduction](../research/PLURAL-AGENCY.md#rb57-memorial-custom-and-current-permission)

The separation comparison reuses RB39 to distinguish contact effects from shared causes of contact and distress. Changing only the handover channel or practical task load separates the two stipulated models. Changing both leaves them observationally equivalent. The reader chapter separates the remaining task, role-specific agreement and reported experience. [Contact and practical support after separation](AFTER-SEPARATION-CONTACT-AND-SUPPORT.md)

RB42 adds an appointment comparison using the existing scheduler. A refused joint discussion may coexist with a separately authorized private appointment. Time and permission can independently limit the available plan. The reader chapter identifies the populations, comparators and outcome limits of two intervention trials. [When a joint conversation pauses](WHEN-JOINT-CONVERSATION-PAUSES.md) · [RB42 reproduction](../research/ENDOGENOUS-DYNAMICS.md#support-appointments-in-rb42)

The v0.4 checkpoint db4e3c4 passed the [pull-request suite](https://github.com/dwijayuda/frt/actions/runs/47677639234) and [push suite](https://github.com/dwijayuda/frt/actions/runs/47677634788). These supersede the pending verification entries immediately above. CI covers Lean construction and audits, executable reference tests, the static lab and Worlds. It gives no empirical validation or blanket cross-language correspondence.

## Autonomous town

Introduced Fieldwork as the default FRT Worlds experience with 32 autonomous residents, contextual activities, observation-limited policies and voluntary relationship transitions. Preserved existing tutorial routes and record types. Added town replays, paired experiments, contextual metrics, browser and engine regression checks and AW01–AW03. See the [player and operator guide](FRT-TOWN.md) and [research record](../research/AUTONOMOUS-TOWN.md) for reproduction commands, trial outcomes and limitations.

The autonomous-town checkpoint 4b0ebe6 passed its [pull-request suite](https://github.com/dwijayuda/frt/actions/runs/47671145713). The integration resolves conflicts in the root Lean imports, assumptions, theorem inventory and progress log while retaining both sets of changes. The scoped [adversarial review](../research/ASSUMPTION-AUDIT-V04.md#town-integration-and-co-evolution-audit) records the scheduler fix, check boundaries and remaining weaknesses. MA05 adds sharp signed change and drift sensitivity for calibrated task choices. Archive screening covers US speed-dating, US persistence and Indonesian marriage histories. See [MA05](../research/MULTIDIMENSIONAL-PREFERENCES.md#ma05-when-do-two-anchored-blocks-require-change) and [data sources](DATA-SOURCES.md#initial-attraction-marriage-and-persistence-screen).

Integration commit 32a6a4a passed all jobs in both the [pull-request CI](https://github.com/dwijayuda/frt/actions/runs/47682374698) and the [push CI](https://github.com/dwijayuda/frt/actions/runs/47682323816), with draft review tracked in [PR #5](https://github.com/dwijayuda/frt/pull/5).

PE01–PE02 extend the work on commitment and persistence. Sharp synthetic bounds separate completed moves from mechanically blocked intentions under fixed willingness. The formal episode transition closes independently of available relocation resources. The town lifecycle and empirical data remain separate work. See [persistence and exit](../research/PERSISTENCE-AND-EXIT.md).

The PE01–PE02 commit 86f667c passed all jobs in [PR #6 CI](https://github.com/dwijayuda/frt/actions/runs/47683350224). EN04 now evaluates a licensed real proximity archive with held-out days, five simple predictors, three contact thresholds and a fit-window sensitivity analysis. The results pertain to recorded exposure in one school. See [reproduction, findings and limits](../research/TEMPORAL-CONTACT-BASELINES.md).

PE03 adds sharp synthetic bounds for selective access under fixed intent. A reader chapter distinguishes directed attraction from compatibility and commitment from persistence, then compares a selective offer with universal access. RB53 records that executable comparison. [PE03](../research/PERSISTENCE-AND-EXIT.md#pe03-selective-opening) · [Reader chapter](ATTRACTION-COMMITMENT-AND-CHOICE.md)

PE04 separates two mechanisms for the same move record and identifies the missing condition that would distinguish them in the synthetic model. RB54 exercises the signed count bound and the returned witnesses. The accompanying research note distinguishes observed relationship stability from reported breakup expectations and specifies separate tests of access, willingness, selection and reporting. [PE04 and empirical comparison](../research/COMMITMENT-INTERACTION.md)

The care chapter compares family reports of help and distinguishes accepted tasks, earlier commitments and continuing adult responsibilities. RB55 replays four existing scheduling fixtures with competing tasks, a voluntary backup and a participant leaving the window. The comparison covers allocations under specified permissions. Delivery, care quality and outcomes in actual families require separate evidence. [Care, choice and competing duties](CARE-CHOICE-AND-COMPETING-DUTIES.md) · [RB55 reproduction](../research/FAMILY-CARE-SCHEDULING.md)

The Book’s repair chapter compares alternative explanations for a missed promise, distinguishes apology from observed follow-through, and shows how current boundaries constrain a repair. It links the RB24 intake question to a worked comparison and distinguishes experimental trust recovery from perceived risk and health-care guidance. [Promises, repair and boundaries](PROMISES-REPAIR-AND-BOUNDARIES.md)

Fieldwork v3 integrates the guarded ED05 ledger for formation, closure and fresh episodes. It rechecks local willingness after bids and allows closure on slots without maintenance. The original two replay versions retain their mechanics. The [episode study](../research/AUTONOMOUS-TOWN.md#episode-renewal-comparison-in-v3) records matched-seed outcomes and the [guard research](../research/RELATIONSHIP-EPISODES.md#fieldwork-integration-and-runtime-checks) records formal scope, transition parity and empirical limits.

The episode and replay changes passed [PR #8 CI at 8f51a4f](https://github.com/dwijayuda/frt/actions/runs/47686872247). AW04 now separates public, followed-resident, addressed-resident and research histories. In a 7,040 resident-slot comparison, the earlier shared buffer lost public items in 5,929 followed-resident slots. The new buffer matches the full-trace reference on all slots. See the [observation benchmark](../research/AUTONOMOUS-TOWN.md#audience-specific-event-retention).

The [consolidation inventory](INTEGRATION-REVIEW.md#consolidating-the-v04-and-fieldwork-research) reconciles the v0.4 and Fieldwork workstreams and records the outstanding problems before the next research program. The allocation reproduction isolates a source of variation in Fieldwork's published grouping comparisons.

## Love, moral agency, and purpose

[Integration PR #10](https://github.com/dwijayuda/frt/pull/10) merged the cumulative research history into main at `e9be26f8`. The candidate passed both push and pull-request verification. Its tree matches the verified merged tree and the [post-merge Lean, browser and Worlds jobs](https://github.com/dwijayuda/frt/actions/runs/47723841176) passed.

[CF01–CF03](../research/LOVE-AGENCY.md) test what costly helping reveals about concern. Under the stated weak-choice model and a bound on changes in private incentives, the set of compatible direct responses is an exact integer interval. Allowing larger private drift can include zero. The two rival motives have equal ordinary menus, and the [headless Fieldwork prototype](../research/FIELDWORK-CARE.md) shows a residual ambiguity even when public credit is removed. Local verification covered the full Lean build, the existing axiom allowlist, 104 Python tests, eight new Lean/Python fixtures, 110,889 witness-enumeration cases, all reproduction archives, 7,200 matched episode rows, 13 lab tests and 64 Worlds tests. Early proof errors concerned elimination of the conditional interval and definitional simplification of the probe. The build and audit passed after proof repairs. The [companion manuscript](../paper/love-agency-purpose.md) treats Lang's developmental and theological account as a philosophical research question, and the empirical screening yielded no participant-level validation.

[PR #11](https://github.com/dwijayuda/frt/pull/11) merged that increment at `b38b82a`, with [post-merge Lean, browser and Worlds verification](https://github.com/dwijayuda/frt/actions/runs/47738272794). [CF04–CF05](../research/CONCERN-RECORD-ERROR.md) extend the model to a pooled count of recorded label flips. The exact union can exclude zero while admitting either sign. Separate block budgets can suggest consistency when the pooled budget is infeasible. Local Lean audit accepted 1,182 declarations under the existing allowlist. The focused evaluation compares nine Lean/Python fixtures and checks 33,282 small configurations against literal repair enumeration. The error budget remains a sensitivity parameter pending independent measurement evidence.

[PR #12](https://github.com/dwijayuda/frt/pull/12) integrated CF04–CF05 at `3c3b558`. Both exact-head CI runs passed, the focused Lean and Python checks were rerun before merging, and the merged tree matched the tested tree. [Post-merge verification](https://github.com/dwijayuda/frt/actions/runs/47766652702) passed.

[PA01–PA03](../research/PLURAL-AGENCY.md) move from behavioral identification to qualitative reasons and knowledge under competing accounts. Three individually consistent comparisons can form a cycle without any direct reversal. Under the stipulated reasons, actual scoped refusal changes the eligible menu and removes the cycle. Complete factual access still permits different classifications under different accounts of love. Local verification built 134 Lake jobs and audited 1,192 declarations. The finite reference was tested across all 4,096 three-action graph and menu pairs against independent order and path enumeration. The [philosophical companion](../paper/love-agency-in-practice.md) develops love as concern, relationship valuation, attention and practice, distinguishes moral authorship from available alternatives, and compares virtue and capability accounts with Lang's developmental theology. These are formal and interpretive research results with separate empirical proposals.

[PR #13](https://github.com/dwijayuda/frt/pull/13) integrated PA01–PA03 at `f2198ff` after the two exact-head CI runs passed. The merge preserved both parents and matched the verified tree. [Post-merge verification](https://github.com/dwijayuda/frt/actions/runs/47777867514) passed.

[FC01–FC02](../research/PROJECT-CAPABILITIES.md) characterize when individually attainable projects can always be achieved together and apply the existing credit proof to a shared mentor. One window can offer a session to each person separately while forcing a tradeoff between their goals. Adding time changes the joint possibility without making either individual menu larger in the example. Adding time does not restore a withdrawn grant. Lean and Worlds report matching examples and the Worlds oracle covers 259 short window histories. The [transformation roadmap](TRANSFORMATION-ROADMAP.md) tracks the broader program and defines the next comparison between partner-specific learning, strategic adaptation and transferable development. The project options remain a synthetic, headless scenario.

[PR #14](https://github.com/dwijayuda/frt/pull/14) integrated FC01–FC02 at `15f98d6` after both exact-head CI runs passed and the focused project-option comparisons were rerun. The merge preserved both parents and matched the verified tree. [Post-merge verification](https://github.com/dwijayuda/frt/actions/runs/47779922502) passed.

[LT01–LT03](../research/PRACTICE-TRANSFER.md) implement a finite feedback mechanism with four selectable addresses and prove when it preserves or transfers a learned response. In the library comparison, an unchanged cue can give an apparent transfer result with a new person. Changing the request exposes it. A local clarification also makes a shared-code learner fail again under the old convention. The Lean audit accepted 1,224 declarations. Eight Lean and Worlds rows agree, and the independent backward-scan experiment checks 19,680 outcomes. This checkpoint advances a controlled account of interpreting requests. Development of reflective judgment under ambiguity and transfer beyond the task family remain separate.

[PR #15](https://github.com/dwijayuda/frt/pull/15) integrated LT01–LT03 at `857fde5` after exact-head CI and the focused local fixture comparison. The merge preserved both parents and matched the verified tree. [Post-merge verification](https://github.com/dwijayuda/frt/actions/runs/47782385582) passed.

[Library After Hours](../research/FIELDWORK-CARE.md#playable-library-after-hours) is now a guided Worlds route, including in the standalone offline bundle. Players can try a proposal, ask for an invited clarification, work independently, compare four response rules, and decide where to use a correction. The route and fixture runner share the same learning function. The scope filter, hidden goal before clarification, mobile and keyboard interactions, and positive and negative transfer are checked separately from the Lean fixtures. The research note records a controlled learner study design. Playable joint scheduling remains an open implementation step.

AG01–AG05 [separate actual intervention, live alternatives and executed outcomes](../research/AGENCY-INTERVENTION.md). One controller leaves the complete actual audit intact while neutralizing any different proposal policy in the performed trajectory. Same-label substitution gives a distinct audit with the same performed record. The literature comparison separates control of the proposal channel, actual ownership, and suitable responsiveness to reasons. The resulting vignette hypotheses remain untested with people.

PC01–PC06 [connect preparation and later permission](../research/PORTABLE-CAPABILITY.md). For each possible later project, choose one method whose participants still authorize it. The union of missing skills gives the corresponding preparation cost. The example shows that committing first to the cheapest method for the current project can increase the cost of preserving both later choices. A volunteer's unilateral closure of joint scopes can leave learned independent routes available. The empirical comparison remains a proposal, and the MIDUS review concerns metadata and measurement fit.
