# Theorem and countermodel registry

## RC1 reconciliation

The [machine-readable theorem inventory](rc1/theorem-inventory.json) indexes 339 explicitly named SR5–SR7 source theorems (78/128/133) with pinned source locations, blobs and actual initial RC1 audit name/axiom records. The strict audit has 2,427 entries (including other declarations); all 302 previously accepted PR #41 roots and 332 question-root associations match. Source snippets are lexical locators, not independently elaborated full theorem types or proof-cone certificates. The original inventory and 11 excluded historical candidate roots retain their historical status. See [scope](rc1/CLAIM-SCOPE.md) and [evidence](rc1/review-evidence.json).


For a question-level index of what these results answer and leave open, see the [research question registry](RESEARCH-QUESTION-REGISTRY.md) and [source audit](RESEARCH-QUESTION-REGISTRY-AUDIT.md). This does not replace the theorem inventory.

The declarations below are in the root import graph. Names without a prefix refer to the linked module. The [audit](../tests/Audit.lean) checks transitive dependencies. See [verification](VERIFICATION.md) for commands and the audited axiom classes.

| ID | Type and declarations | Scope and proof | Precedent and interpretation |
|---|---|---|---|
| T01 | Theorems in [Knowledge](../FRT/Epistemic/Knowledge.lean). `sameRecord_equivalence`, `knows_factive`, `knows_mono`, `knows_distribution`, `knows_positive`, `knows_negative` | All agents, times and histories of the supplied model. Equality is an equivalence. Reflexivity and admissibility give factivity. Implication composes pointwise. Identical cells give both introspection results. | Standard equivalence-frame semantics of Halpern–Moses and Fagin et al. Ideal knowledge does not describe cognitive capacity. |
| T02 | Theorems in [Identifiability](../FRT/Theorems/Identifiability.lean). `identifiable_iff_fiberConstant`, `totalDecoder_of_fiberConstant`, `no_image_decoder` | For arbitrary functions with a common domain, a decoder on the image identifies the target exactly iff it is fiber-constant. Choose a fiber representative for the converse. Equal inputs force equal outputs in the forward direction and witness argument. A prescribed fallback extends a decoder to the whole record type. | Standard quotient/factorization idea, as illustrated by Lean's quotient eliminator. Model-relative identification with complete correctness over a domain. |
| T03 | Theorem `common_implies_mutual` in [Knowledge](../FRT/Epistemic/Knowledge.lean). Countermodels in [Epistemic](../FRT/Examples/Epistemic.lean). `mutual_attraction_without_knowledge`, `mutual_without_common`, `attraction_not_identifiable` | Common entails mutual by taking a single valid step from an admissible world. In the attraction model each person's cell contains actual mutuality and a unilateral alternative. In the common-knowledge model a two-agent chain reaches a world where the fact fails. A pair of histories supplies the decoder obstruction. | Standard reachability and direct finite specializations. The assigned attraction and observation tables are examples. |
| T04 | `knowledge_persists` in [Change](../FRT/Epistemic/Change.lean). `forgetting_loses_knowledge`, `changing_fact_loses_knowledge`, `expanding_admissibility_loses_knowledge` in [Evidence](../FRT/Examples/Evidence.lean) | At an admissible actual history, later equality implies earlier equality among admissible histories. Use the same predicate over the fixed history space at both times. The three binary examples drop refinement, invariance or the fixed domain respectively. | Direct consequence of local information cells. A timestamped statement and a claim about the current state can have different persistence. |
| T05 | `appendSignal_preserves_knowledge`, `knowledge_from_truthful_delivery` in [Change](../FRT/Epistemic/Change.lean). `selective_disclosure`, `assertion_without_truth`, `false_belief` in [Evidence](../FRT/Examples/Evidence.lean) | Equality of an appended pair implies equality of the old record and received signal. Knowing a received message's content requires its truth in every admissible history with that delivery. Construct one asymmetric delivery and one constant false assertion. An independent doxastic accessibility relation can exclude the truth. | Disclosure semantics related to dynamic epistemic logic. The checked implications use perfect retention for this update and the declared truthfulness condition. |
| T06 | `strict_invariant` in [Transition](../FRT/Core/Transition.lean). `interaction_reverses_preference`, `attraction_choice_commitment_free` in [Dynamics examples](../FRT/Examples/Dynamics.lean) | Strict preference preserves equivalence of each weak comparison. A deterministic action flips which of two alternatives is favored. A record with independent fields realizes all eight combinations of attraction, optional choice and commitment intention. | Preference dynamics and transformative choice motivate the distinctions. The free-field example establishes logical underconstraint of this schema. |
| T07 | `order_independent` in [Path](../FRT/Dynamics/Path.lean) and `same_actions_different_outcomes` in [Dynamics examples](../FRT/Examples/Dynamics.lean) | Induct over list permutation. The adjacent-swap case is pairwise commutation. A set-to-true action and a toggle yield distinct endpoints in opposite orders. | Standard commutation argument. Applies to deterministic actions as total state functions under the stated premise. |
| T08 | `discovery_is_fixed`, `transformation_can_change`, `mechanisms_equivalent_iff_policy_fixes_seed`, `mechanisms_agree_under_reference`, `mechanisms_disagree_under_override`, `mechanisms_not_interventionally_equivalent` in [Dynamics examples](../FRT/Examples/Dynamics.lean) | Both mechanisms use a common hidden seed, permit one Boolean action, emit no pre-action record, and then emit action and signal. The fixed mechanism stores the seed. The changing mechanism starts at false and updates to the action. Agreement holds exactly for policies fixing each seed because post-action signal equality requires the chosen action to equal the seed. Replacing the policy by Boolean negation and evaluating seed false at time 1 gives unequal records. | Standard causal identification distinction, with a checked FRT specialization. Pointwise equality implies equality for any shared seed distribution at baseline. A single tested intervention proves inequivalence; other policies may also agree. |
| T11 | Theorems in [NoisyTrace](../FRT/Dynamics/NoisyTrace.lean) and [NoisyDiscovery](../FRT/Examples/NoisyDiscovery.lean). `traceWeight_total`, `traceWeight_eq_of_fair`, `traceWeight_eq_iff`, `noisy_schedule_agreement_iff`, `noisy_interventional_equivalence_iff`, `override_has_report_witness` | Equal-length traces, shared positive-total finite symmetric channel and independent reports. Marginalize suffixes to recover the first bit under a non-fair channel. Cancel a positive first report weight and recur. The mechanisms agree across a permitted open-loop policy family exactly when all scheduled actions equal the seed or the channel is fair. | Standard finite product weights and marginalization, related to one-test misclassification correction. [Research note](../research/NOISY-IDENTIFICATION.md) |
| T12 | `swapWeights_total`, `complemented_trace_swap_eq` in [NoisyTrace](../FRT/Dynamics/NoisyTrace.lean) | If the two weights are swapped and the latent bits complemented, all normalized report probabilities agree. Each report coordinate has the same weight, and the common normalizer is preserved. | A finite calibration ambiguity related to likelihood symmetries. Assumes the channel class allows both orientations. [Research note](../research/NOISY-IDENTIFICATION.md) |
| T13 | `reporting_shift_matches_transformation` in [NoisyDiscovery](../FRT/Examples/NoisyDiscovery.lean) | Keep the latent bit fixed. Swap the reporting weights at each action that differs from that bit. The resulting exact joint report law matches transformation for every preselected finite schedule and all report strings. Positive common normalizers are preserved by swapping. | A constructive measurement-confounding example. An action intervention alone cannot distinguish those two model classes. |
| F02 | `Formula.evaluate_iff` and `mutual_knowledge_can_fail_at_second_level` in [Finite Formula](../FRT/Finite/Formula.lean) and [Modal examples](../FRT/Examples/Modal.lean) | Structural induction over atoms, negation, conjunction, individual knowledge and group mutual knowledge, using complete world and agent enumerations. Iterated group knowledge need not hold at depth two when it holds at depth one. | Soundness and completeness of model evaluation for the supported fragment. Semantic common knowledge is defined independently in the library. |
| F01 | `checkKnowledge_iff` in [Finite Knowledge](../FRT/Finite/Knowledge.lean) | Boolean universal test over a complete list with decidable admissibility, record equality and valuation. `List.all_eq_true` and enumeration coverage give both directions. | Finite semantic evaluation of one modality. Completeness is relative to the supplied enumeration and decidable predicate. |
| T09 | Normative protocol open | A concrete scope, revocation semantics and no-pressure rules require independent specification. | Normative principle N01 remains in force. |
| T10 | Robust decision sets open | Requires specified objectives, uncertainty set and admissible decisions. | No decision-support implementation. |

The constructive forward obstruction in T02 uses no axioms. The image equivalence itself uses `Classical.choice`. Lean can also introduce `propext` and `Quot.sound` through standard library proofs and proof elaboration. The audit reports actual dependencies by declaration.

## v0.2

| ID | Checked declaration and result | Assumptions, countermodels, and provenance |
|---|---|---|
| V02-T01 | [Controlled](../FRT/Stochastic/Controlled.lean) `joint_total`, `joint_normalizer_positive`, `jointFrom_factor`, `joint_factor`, `adaptive_equivalence`. Exact joint weights normalize and factor into the public policy component and forced weight. | Complete distinct finite indices, normalized nonnegative rows, shared scales and common prefix-only policy. The fold and factorization handle empty and zero-weight paths. Standard controlled-product and trace semantics, applied here to FRT. |
| V02-T02 | [Controlled](../FRT/Stochastic/Controlled.lean) `fixed_equivalence_of_cover`, `schedule_factor`, `fixed_of_all_causal`, `adaptive_event_equivalence`. Recover forced laws from joint laws when permitted policies cover each path. | Positive factor for each evaluated path. Deterministic schedules witness coverage for the full class. Bounded stopping only as a public path event. A restricted schedule class can hide a response to an excluded action. |
| V02-T03 | [Adaptive](../FRT/Examples/Adaptive.lean) `transformation_shift_from`, `transformation_shift_adaptively_equivalent`, `direct_anchor_separates`, `latent_policy_separates_equal_marginals`. | T13 extends under public feedback. Direct state anchor and seed-aware action are explicit exceptions to observational equality under changed information. Mechanism application, without a general adaptive-identification claim. |
| V02-T04 | [Adaptive](../FRT/Examples/Adaptive.lean) `seed_complement_from`, `seed_complement_marginal_equivalence`, `conditional_distinction_can_disappear_after_mixing`. | Uniform balanced seed and relabeling. Demonstrates a conditional difference that vanishes after marginalization. |
| V02-T05 | [TraceMixture](../FRT/Stochastic/TraceMixture.lean) `reportMixture_is_weighted_sum`, `reportMixture_injective`, `fair_one_bit_ambiguity`. | Known shared non-fair binary channel and conditionally independent emissions at fixed finite length. Latent trace weights can be correlated; compare equal denominators. Standard two-row inversion repeated by coordinate. |
| V02-T06 | [Partial](../FRT/Measurement/Partial.lean) `Identified`, `ExactlyIdentified`, `identified_nested`, `RobustAt`, `robust_of_nonempty_refinement`. | Exact and robust claims require attainable values. Restriction inclusion shrinks the set. Generic set-identification semantics. |
| V02-T07 | [Partial](../FRT/Measurement/Partial.lean) `prevalence_within_misclassification`, `identified_prevalence_iff`, `prevalence_interval`. | Exact rational lattice for positive total, aggregate misclassification bound only. Witnesses reach every permitted value. Singleton, full interval and contradiction exercised in Lean. Elementary specialization of misclassification bounds. |
| V02-T08 | [Partial](../FRT/Measurement/Partial.lean) `report_le`, `reporting_shift_bound`, `latent_change_bound`, `joint_change_bound`, `latent_change_needed`, `shift_bound_attainable`. | Same positive scales for contrasts interpreted as probabilities; independent stationarity is not imposed when drift is bounded. Drift-only bound sharp in the unrestricted class, joint bound outer. Distinct latent prevalence contrast follows only under the stated measurement budget. |

Research notes provide proof explanations and unsuccessful broader conjectures. [Adaptive](../research/V02-ADAPTIVE.md) · [Mixtures](../research/V02-MIXTURES.md) · [Bounds](../research/V02-BOUNDS.md)

## Relational dynamics continuation

See [RD01–RD06 registry](../research/RELATIONAL-DYNAMICS.md) for statements, source modules, assumptions and limitations. RD01–RD06 passed CI at f029292 (run 47573802762). RD07–RD09 passed integration CI at 52f777d (run 47574258202). The scope and proof declarations are in the research note.

## Unified relational dynamics

See [UD01–UD06](../research/UNIFIED-DYNAMICS.md). Verified at commit 6af7fae by CI run 47594970918: 54 Lake jobs, 417 audited theorem declarations, 13 Python tests, both prior archived grids and the new unified Lean examples. The initial decidability error was repaired with an explicit proof. The authorization guard is a normative model, not a determination of actual consent.


## Observation-contingent policies

See [UP01–UP04](../research/OBSERVATION-POLICIES.md). UP01–UP04 verified at 21a8cf2 by CI 47595229844: 56 Lake jobs, 434 audited theorem declarations, 13 Python tests, both archived grids and the unified and policy Lean examples.


## Constructive finite policy synthesis

See [US01–US03](../research/FINITE-POLICY-SYNTHESIS.md). US01–US03 verified at e24285b by [CI 47595545805](https://github.com/dwijayuda/frt/actions/runs/47595545805): 58 Lake jobs, 445 audited theorem declarations (including generated helpers), 13 existing Python tests, both archived simulation grids and all new Lean executable suites. The finite synthesis fixture returned coarse=false, fine=true, fine_policy=[false,true], empty_worlds=false, empty_actions=false, incomplete_actions=false. The initial synthesis proof failed on a case-split equality and was repaired without changing the statement or audit.

## Finite-horizon observation policies

See [FH01–FH04](../research/FINITE-HORIZON.md). FH01–FH04 verified at 681b734 by [CI 47596337479](https://github.com/dwijayuda/frt/actions/runs/47596337479): 62 Lake jobs, 471 audited theorem declarations, 13 Python tests and both archived simulation grids. The horizon fixture returned informative=[false,false,true,false], blind=[false,false,false,false], policy=[ask,left,right,none], revoked=false. Two initial build failures were repaired by renaming reserved binders and using explicit safe action equality; no proof statement or audit was weakened.


## Bounded stopping

See [BS01–BS04](../research/BOUNDED-STOPPING.md). BS01–BS04 verified at ff275bd by [CI 47596787961](https://github.com/dwijayuda/frt/actions/runs/47596787961): 64 Lake jobs, 492 audited declarations, 18 Python tests, 12,288 exhaustive-oracle comparisons across 4,096 binary models, matching Lean/Python horizon and stopping fixtures, prior archives and all executable tests. Initial constructor/syntax/linter failures were repaired without weakening statements.


## Exogenous control histories

See [CH01–CH04](../research/CONTROL-HISTORIES.md). CH01–CH04 verified at 9d25208 by [CI 47597220658](https://github.com/dwijayuda/frt/actions/runs/47597220658): 66 Lake jobs, 516 audited theorem declarations including helpers, 18 Python tests, both archived grids, all prior Lean executable suites and the new control-history suite. The fixture reports unchanged=true, unrelated=true, withdrawal=[false,false,false,false], ready=true, already_done=true. Two unnecessary equality assumptions were removed without weakening verification.

## Consolidation

[CO01–CO03](../research/CONSOLIDATION.md): CO01–CO03 verified at f02001f by [CI 47598773896](https://github.com/dwijayuda/frt/actions/runs/47598773896): 72 Lake jobs, 563 audited declarations, 23 Python tests, 3,640 small missingness/error count configurations matched exhaustive contingency tables, new evaluator and history fixtures matched Lean and Python, and prior archives/tests passed. The initial proof projection and decidability issues were repaired without weakening the statements or audit.


## Paired transformation and decentralized choice

[PT01–PT04](../research/PAIRED-TRANSFORMATION.md): PT01–PT04 verified at 802d031 by [CI 47599422028](https://github.com/dwijayuda/frt/actions/runs/47599422028): 80 Lake jobs, 638 audited declarations, 27 Python tests, matching paired/evaluator/calibration fixtures, exhaustive paired-count and calibration tests, and both prior archives. Initial arithmetic simplification was corrected without weakening the proof.

## Probabilistic preference formation

[PP01–PP03](../research/PROBABILISTIC-PREFERENCE.md): PP01–PP03 verified at 9c6a538 by [CI 47601074727](https://github.com/dwijayuda/frt/actions/runs/47601074727): 82 Lake jobs, 672 audited declarations, 33 Python tests, five JS tests and both archived grids. PP04 exact finite-grid inference tests passed; its coverage argument is analytic, not Lean-formalized. Initial strict syntax/lint errors were repaired without weakening statements or audit. PP04 is an independently tested statistical procedure and analytic argument, not Lean formalized.


PP05: reported_swap_gap, retention_identified_from_two_lags, copy_ratio_of_retention. PP05 verified at e24caec by [CI 47601544376](https://github.com/dwijayuda/frt/actions/runs/47601544376): 84 Lake jobs, 679 audited declarations including helpers, 35 Python tests, five existing JavaScript tests, matching Lean/Python probabilistic fixtures and prior reproduction archives. The new tests check exact finite-grid parameter identification and independently enumerate order/lag effects.

HR01–HR03: [heterogeneous and reciprocal dynamics](../research/HETEROGENEOUS-RECIPROCAL.md), verified as recorded below.

HR04: localMove_norm, selection_accepts_only_agreement, selection_transcript_masses. HR05 analytic and computational inference, not Lean formalized. HR01–HR04 verified at a8dcdad by [CI 47602732016](https://github.com/dwijayuda/frt/actions/runs/47602732016): 90 Lake jobs, 721 audited theorem declarations, 44 Python tests, five existing JS tests, matching Lean/Python fixtures and both archived grids. HR05 dyadic finite-grid inference passed independent exact distribution/coverage tests; the coverage argument is analytic, not Lean-formalized. Initial strict lint and arithmetic proof failures were repaired without weakening the statements.

## Attribute, recall and mixture continuation

| ID | Representative Lean statements | Scope |
|---|---|---|
| MA01 | [`best_iff_of_coefficients`, `anchored_coefficients_iff`, `anchored_scale_best`, `strict_reversal_with_anchor_split`](../FRT/Research/Multidimensional.lean) | Equal separable coefficients preserve best sets in all menus. A stipulated guarantee distinguishes the concrete rivals, and positive common scale remains observationally irrelevant. |
| MA02 | [`compatible_iff_anchored_scores`, `mem_candidates_iff`, `candidates_no_gaps`, `candidates_refine`](../FRT/Research/Multidimensional.lean) | Exact known-consequence weak comparison filter, contiguous feasibility and refinement. Executable interval, singleton and contradiction witnesses. |
| MA03 | [`opposing_bundles_incomparable`, `lex_secondary_cannot_compensate`](../FRT/Research/Multidimensional.lean) | Illustrates two alternatives to additive evaluation. |
| MA04 | [`recall_choice_path_eq`, `guaranteed_delivery_separates`](../FRT/Research/Recall.lean) | All finite ordinary signal–choice paths agree in the restricted rivals and the demonstrated intervention separates. |
| HM01 | [`determinant_eq_dispersion`, `dispersion_eq_zero_iff`, `strict_iff_heterogeneous`, `log_convex`](../FRT/Research/MixtureMoments.lean) | Finite positive-mixture moment determinant equals pair dispersion. Strictness characterizes separation among contributing rates at lag zero. |

## Communication

| ID | Lean statements | Scope |
|---|---|---|
| CI01 | [`adaptive_trace_eq`, `opposed_attraction_same_adaptive_evidence`, `evolving_rivals_same_evidence`](../FRT/Research/Communication.lean) | Matched-factor dynamics give equal finite observed histories under any common deterministic observation-based policy. Two concrete rivals have distinct starting attraction, friendliness, availability and comfort. |
| CI02 | [`mirrored_observations_same_partition`](../FRT/Research/Communication.lean) | An exact duplicate signal adds no distinctions between worlds. |
| CI03 | [`refusal_has_no_message`, `out_of_scope_no_disclosure`, `meeting_and_commitment_do_not_extend_scope`, `grant_on_other_scope_cannot_undo_withdrawal`](../FRT/Research/Communication.lean) | Protected protocol choices, current scope, meeting agreement and commitment are represented by different operations. |

## Integrated communication

| ID | Lean statements | Scope |
|---|---|---|
| CI04 | [`mem_observedLinks_iff`, `observedLinks_narrow`, `hidden_parent_excludes`, `no_observed_cycle`, `replay_edge_before_cursor`](../FRT/Research/ConversationGraph.lean) | Explicit typed annotations restricted to earlier visible endpoints, audience monotonicity and acyclic finite chronological traces. |
| CI05 | [`signals_of_perm`, `posterior_add_copy`, `conflicting_copies_are_flagged`, `same_bits_different_update`](../FRT/Research/CommunicationProvenance.lean) | Correlated copies reconciled by external lineage. Deduplication, order invariance, conflict status and exact 3:1 vs 9:1 mass under different source assumptions. |
| CI06 | [`run_only_permitted`, `run_conserves_credits`, `run_uses_at_most`, `exit_blocks_any_later_offer`, `revocation_blocks_same_scope`, `order_can_change_throughput`](../FRT/Research/VoluntaryScheduling.lean) | Finite indivisible tasks, exact multi-agent credits and scoped authorization at execution; queue order can change throughput. |
| CI07 | [`supported_iff_nonempty_unanimous`, `opposed_candidates_force_ambiguity`](../FRT/Research/CompatibleClaims.lean) | Support requires a nonempty compatible set with unanimous truth. Opposite surviving candidates force ambiguity. |

## Unified identifiability

| AH01 | [forced_eq_of_closed](../FRT/Stochastic/AllHorizon.lean) | Paired backward-function closure and equal output imply equal forced weights for all words under shared positive scales. Verification requires exact branch CI. |
| AH02 | [rational reference](../simulations/all_horizon.py) | Exact span search and certificate verification; mathematical correctness argument and executable tests, not Lean formalized. |
| AH03 | [adaptive TV reference](../simulations/all_horizon.py) | Finite public-policy search and binary testing interpretation; analytic and executable, not Lean formalized. |
| AH04 | [Synthetic anchor experiment](../simulations/transformation_anchor.py) | Exact rival-model equivalence and finite-horizon TV diagnostics; executable reference and analytic test targets, not Lean formalized. |

## Living World conditional lemmas

LW01 resource accounting: `spend_conserves`, `spend_impossible`. LW02 observation-only invariance: `stale_observation_invariant`. LW03 minimal pair phase transitions: `refusal_blocks_formation`, `closed_pair_stays_closed`, `end_is_unilateral`. See [Lean module](../FRT/Research/LivingWorld.lean) and [research assumptions](../research/LIVING-WORLD.md). Machine-check status depends on exact-head CI. Full executable correspondence is open; LW04 autonomous policy is illustrative.

The v0.4 statements RM01–RM04, AM01, DA01–DA03 (where formalized), ED01–ED05 and EN01–EN03 were built by [push CI at db4e3c4](https://github.com/dwijayuda/frt/actions/runs/47677634788). The runtime comparisons and scope appear below.

## Market identification

RM01: [MarketIdentification](../FRT/Research/MarketIdentification.lean) — cross-multiplied share comparison, valid equal-observation witnesses with opposite conditional contrasts, and no sign decoder. The Python sharp endpoint calculation is supported by a separate analytic argument and tests, not a Lean correspondence proof.

## Reciprocal selection

RM02–RM03: [ReciprocalSelection](../FRT/Research/ReciprocalSelection.lean) — sharp integer willingness identified set and equality of exposure-restricted versus willingness-restricted feasible edge and assignment predicates. Python matching distributions are not Lean correspondence proofs.

RM02b `censored_right_count_iff`: exact lattice identified set under an externally specified missed-joint-event budget. This generalizes RM02.

## Assumption audit continuation

RM04, AM01, DA01–DA02: [RelationalMeasurement](../FRT/Research/RelationalMeasurement.lean) — interval willingness identified set, sharp net-score overlap fiber, net+total injectivity, full rectangle additivity iff, gauge ambiguity and bounded rectangle error. Sparse graph solver and partial matching enumeration are executable Python models, not Lean correspondence proofs.

DA03: exact sparse interval feasibility is Python only; `partial_assignment_equivalence` extends feasible-edge equivalence to arbitrary common capacity and abstention.

## Endogenous dynamics

ED01–ED04: [EndogenousDynamics](../FRT/Research/EndogenousDynamics.lean) — all finite ordinary trace equivalence under endogenous exposure, separating hypothetical regime, sharp finite-cohort causal effect bounds, time-varying invariant envelope, and refusal/joint-effect separation. Matrix simulation and its norm bound are not Lean correspondence proofs.

ED05: [RelationshipEpisodes](../FRT/Research/RelationshipEpisodes.lean) gives a fresh-episode protocol and stale-ID history invariants. Its scope is the specified episode protocol.

EN01–EN02: [PopularityDynamics](../FRT/Research/PopularityDynamics.lean) proves an urn numerator identity, valid mass normalization, opposite response ranks, equal observation mass and all-horizon adaptive trace equality; common-exposure separation. Python distributions are tested separately, not correspondence-proved.

EN03: [NetworkOpportunity](../FRT/Research/NetworkOpportunity.lean) establishes partition invariance for both ties and structural opportunities across arbitrary time-varying admissible histories. Python finite bridge experiment is not correspondence-proved.

## AW01–AW03: observation under a fixed contact trace

AW01 preserves observations of an unseen target during a slot. AW02 gives equal deterministic decisions when two worlds agree on the recorded contact and the actor’s prior memory. AW03 extends unchanged impressions of an unobserved target to finite contact traces. The propositions condition on the contact sequence. They do not rule out information carried by differences in who is encountered. [Lean source](../FRT/Research/AutonomousTown.lean)

## MA05. Repeated anchored comparisons

[`signed_change_iff`, `candidate_change_iff`, `bounded_drift_iff`](../FRT/Research/Multidimensional.lean) give sharp signed changes over two nonempty integer intervals, connect them to MA02's verified candidates, and cover a supplied additive drift budget. The Python analysis is cross-checked against a finite Lean example and an independent small-grid oracle. No participant data or cross-language theorem is supplied.

## PE01–PE02. Constrained physical relocation

[`sharp_additions`, `live_episode_closes_without_resources`](../FRT/Research/PersistenceExit.lean) give the exact finite integer set of added physical moves under fixed intent and prove unilateral episode closure without the resources needed for a separate physical move. Python reproduces finite Lean fixtures and exhaustively checks small cases. See the [research note](../research/PERSISTENCE-AND-EXIT.md) for scope and empirical constraints.

ED05 integration: [`guarded_formation_requires_both_scopes`, `blocked_formation_cancels`, `guarded_close_without_contact`, `stale_guarded_events`](../FRT/Research/RelationshipEpisodes.lean) connect fresh episode approval and current romantic-contact scope in FRT's authorization kernel. Closure of a pending attempt on denial precludes replay of its earlier grants. The finite comparison samples the executable TypeScript ledger, while separate tests exercise town scheduling and replay. [Scope and reproduction](../research/RELATIONSHIP-EPISODES.md#fieldwork-integration-and-runtime-checks).

AW04: [`retainFor_exact`, `capBeforeFilterHidesVisible`](../FRT/Research/AutonomousTown.lean). Updating a bounded feed with an audience-filtered event agrees with filtering and capping the complete trace. Applying the cap first lets an unobserved event displace a previously observed event. The runtime is tested against a reference on finite traces. [Observation scope and comparison](../research/AUTONOMOUS-TOWN.md#audience-specific-event-retention).

## CF01–CF03. Costly helping and concern responsiveness

[`within_scoreBounds`, `responseBounds_exact`, `same_ordinary_responses`, `zero_private_return_separates`](../FRT/Research/ConcernIdentification.lean) verify exact score constraints from weak choices, sharp drift-sensitive bounds and a pointwise ordinary-choice countermodel with a separating hypothetical intervention. Consistency, known costs, one credible gain contrast and the private-payoff drift bound are task assumptions. See the [research note](../research/LOVE-AGENCY.md).

## CF04–CF05. Pooled response-label errors

[`repair_at_violations`, `Repair.violations_le`, `scoreCells_exact`, `responsesWithErrors_exact`, `feasibleWithErrors_zero_iff`](../FRT/Research/ConcernRecordError.lean) verify the minimum number of label corrections at a fixed score, the labeled score cells, and the exact union of compatible direct responses under one pooled flip budget and bounded drift. Zero errors recovers CF02. A Python sweep and literal flip-mask enumeration provide independent finite comparisons. [Research note](../research/CONCERN-RECORD-ERROR.md)

## PA01–PA03. Plural agency and interpretations

[`preservesAll_iff_no_cycle`, `retained_exists`, `retained_iff_no_incoming`, `robust_knowledge_iff`](../FRT/Research/PluralAgency.lean) characterize a strict transitive extension, show the retained set under one-way reachability is nonempty on nonempty finite menus, and characterize cross-account knowledge for independent factual histories and interpretations. The Lean examples use scoped withdrawal and show disagreement even under a complete factual record. [Research note](../research/PLURAL-AGENCY.md)

## FC01–FC02. Individual and joint project capabilities

[`bundle_on`, `all_goals_joint_iff`, `two_tasks_require_two_credits`](../FRT/Research/ProjectCapabilities.lean) characterize when individually attainable predicates always have a joint history over a finite set of agents, and identify a shared-credit obstruction through the existing scheduler. The test fixtures exhibit one-window infeasibility, a feasible expanded schedule, and a counterexample to dropping finite coverage. [Research note](../research/PROJECT-CAPABILITIES.md)

## LT01–LT03. Practice and transfer

[`train_lookup`, `rehearsal_agreement`, `transfer_under_stable_interpretation`, `response_permitted`, `denied_response`](../FRT/Research/PracticeTransfer.lean) characterize an entry after arbitrary finite admitted feedback, agreement under matched rehearsal records, conditional transfer of learned request interpretation, and rechecking the proposed act's current scope. Executable examples give a cue shortcut and negative transfer after pooling incompatible local meanings. [Research note](../research/PRACTICE-TRANSFER.md)

## AG01–AG05. Intervention on an actor's proposal

[`performed_allowed`, `replay_eq_iff_no_overrides`, `performedReplay_eq_iff_same_along`, `redirect_preserves_actual_replay`, `redirect_performed_independent_of_proposal`, `redirect_erases_policy_variation`](../FRT/Research/AgencyIntervention.lean) verify preservation of permission, exact full and performed replay criteria, and a dormant controller that preserves the full actual audit while eliminating the effect of policy variation on the performed trajectory. The fixture uses scoped grants and shows that identical-label substitution changes only the audit. [Research note](../research/AGENCY-INTERVENTION.md)

## PC01–PC06. Portable skills and changing projects

[`canPrepare_iff`, `canPrepare_alternative_methods`, `runnable_after_exit_iff`, `runnable_after_revoke_iff`, `runnable_of_more_skills`, `fits_iff`, `canPrepare_permitted_routes`](../FRT/Research/PortableCapability.lean) characterize affordable preparation for alternative projects, the effect of withdrawal on permission, preservation of routes under added skills, and the coverage assumption on finite catalog checking. PC06 combines preparation and later permission scenarios. [Research note and countermodels](../research/PORTABLE-CAPABILITY.md)

## SR1 candidate (not accepted)
[SocialRoles](../FRT/Research/SocialRoles.lean) — see [SR1 report](FRT-SR1-REPORT.md) for proposed declaration IDs SR1-01–06, exact hypotheses, scoped finite comparisons and outstanding verification. No new established theorem status until exact-head build and audit; inherited EN03, Unified and Consent unchanged.

## SR2 candidate (not accepted)
[ResourceAllocation](../FRT/Research/ResourceAllocation.lean), candidate SR2-01–06 in [report](FRT-SR2-REPORT.md): accounting, joint fit, menu/authority gates, serial withdrawal and choice counterexamples. Pending exact-head build/audit; accepted prior results unchanged.

SR2-07 candidate: [AvailabilityHistory](../FRT/Research/AvailabilityHistory.lean) adds conditional report/record frame, record-based choice, prefix clock and balance preservation; pending exact-head verification. See SR2 report.

## SR3 candidate (not accepted)
[SocialNorms](../FRT/Research/SocialNorms.lean), SR3-01–05 proposed families in [report](FRT-SR3-REPORT.md); build/audit and parity pending.

## SR4 candidate (not accepted)
[Coevolution](../FRT/Research/Coevolution.lean): SR4-01–04 proposed families in [report](FRT-SR4-REPORT.md), pending build/audit and independent parity.
