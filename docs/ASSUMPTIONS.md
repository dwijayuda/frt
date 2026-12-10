# Assumptions and claim types

## RC1 scope and assumptions

All historical assumption IDs and B1–B3 remain binding; see the [consolidated scope ledger](rc1/CLAIM-SCOPE.md) and [question-by-question review](rc1/QUESTION-REVIEW.md). In particular, typed authorization, fixed trusted authorities, admissible states, valid initial conditions, complete finite domains where required, factorized targets, compatible coupling and positive denominators cannot be dropped from the applicable results. The human protocol and its independent review obligations remain inactive and incomplete; R/F/S/E/V classifications are preserved.


The [research question registry](RESEARCH-QUESTION-REGISTRY.md) maps assumptions to motivating questions; its [source audit](RESEARCH-QUESTION-REGISTRY-AUDIT.md) states verification limits and unresolved premise checks. Existing assumption IDs remain authoritative.

| ID | Type | Statement and scope | Check or limitation |
|---|---|---|---|
| D01 | Definition | Information records induce equivalence at a fixed agent and time. | Time synchrony is a modeling convention. |
| D02 | Definition | Knowledge at an agent's record quantifies over all admissible histories with that record. | The quantifier defines idealized knowledge relative to the chosen model. |
| A01 | Mathematical premise | For factivity, the actual history is admissible. | Empty cells outside the model can make universal knowledge vacuous. |
| A02 | Mathematical premise | Identifiability is relative to the chosen domain, observation and target. | Changes to any of the three can change the answer. |
| A03 | Optional premise | Refinement requires later equality to imply earlier equality on admissible histories. | Forgetting and shifting domains can violate it. |
| A04 | Optional premise | Recorded disclosure carries asserted content with truthfulness at delivered histories. | Delivery, timing, credibility and content truth are separate. |
| A05 | Optional premise | A compatibility target and intervention are declared for each compared mechanism. | Changing an action input in a toy model alone identifies no human effect. |
| A06 | Optional premise | The repeated-report model conditions on the seed and a preselected finite schedule. Conditional reports are independent and use one shared symmetric channel with positive total weight. | At equal match and flip weights, no permitted schedule distinguishes the mechanisms through reports. |
| A07 | Optional premise | Channel orientation is calibrated when comparing latent traces. | If a channel and its weight-swapped counterpart are both allowed, complementing the latent trace preserves the whole report law. |
| A08 | Optional premise | A report channel is invariant across actions in the discovery-versus-transformation separation theorem. | T13 shows that a fixed state with action-dependent reporting can exactly reproduce the alternative law. |
| N01 | Normative principle | Consent must be voluntary, specific and revocable. Prior agreement, conduct and attraction provide no authorization in this framework. | A protocol requires a separate normative specification. |
| N02 | Normative principle | Protect privacy and allow withholding information. | Do not treat observation completeness as a research entitlement. |
| E01 | Empirical hypothesis | Consented measurements could distinguish some explicitly restricted versions of fixed-state and interaction-dependent models. | Requires reliable measurements and pre-declared discrimination criteria. |
| Q01 | Open problem | Identify assumptions under which restricted discovery and transformation mechanisms can be distinguished. | Compare across interventions, measurement models and feasible policies. |

Theorems and countermodels are indexed separately. Perfect recall, complete preferences, fixed utilities, rational choice, stationarity, deterministic transitions and equal information across agents are optional modeling choices.

## v0.2 additional assumptions

| ID | Type | Statement and limitation |
|---|---|---|
| A09 | Mathematical | Complete nonduplicated finite state, action and observation indices with nonnegative weights and positive constant normalizers. A state can carry the declared relevant history. |
| A10 | Mathematical | The common action kernel uses only the same transcript prefix or a common projection. Private, mechanism-dependent or latent-state-dependent policies are outside this factorization. |
| A11 | Mathematical | To recover forced weights from a restricted family, each target transcript has some admissible policy with a positive action factor. |
| A12 | Mathematical | Calibrated repeated report inversion assumes a known non-fair symmetric channel with conditionally independent emissions. Integer mixture weights are a linear representation for common-scale distributions. |
| A13 | Mathematical | Partial prevalence uses a stated misclassification bound. Drift contrasts use bounded changes to both calibration coordinates and common scales. Mixed contrast bounds need not be sharp under additional constraints. |
| A14 | Empirical design | Evidence for an auxiliary anchor or drift bound must support the target and arm/time comparison. An objective task report cannot by itself validate a subjective latent construct. |

## Relational dynamics continuation

| ID | Type | Premise |
|---|---|---|
| RD-A1 | Mathematical | Strict-best choice and cross-feasibility are needed to infer strict reversal from changed choices. Ties and menus may otherwise explain change. |
| RD-A2 | Normative/model | A commitment is declared; evaluator/time and authorization are independent. No preference change authorizes coercion. |
| RD-A3 | Mathematical | Counterfactual outcomes require a specified structural model and alternative action. Robust compatibility quantifies over a nonempty model class. |
| RD-A4 | Mathematical | Every nonfixed step strictly decreases a natural rank for finite settling; synchronous directed copying uses one declared predecessor. |
| RD-A5 | Normative | Grant events are assumed explicit and voluntary; scoped revocation and exit are always defined. Rejoining does not restore authorization. No legal or psychological inference is made. |

## Unified dynamics assumptions

- UD-A1: the kernel's required participants and scope must correctly represent affected agents and action meaning; the list is nonempty for joint action. Feasibility and willingness are stipulated Boolean signals.
- UD-A2: actor identity and voluntariness are supplied by a trusted external boundary; events are serialized and atomic. The model is not an authentication system.
- UD-A3: blocked proposals stutter in the world abstraction; control events change only the authorization ledger. Observations of attempts, changed psychological states after refusal, and stochastic transitions need explicit extensions.
- UD-A4: finite robust plans use a common open-loop action list and nonempty admissible session class. Future authorization is not guaranteed by past commitments.

## Finite horizon

FH-A1: finite initial list covers all modeled possibilities, action enumeration complete for completeness, deterministic guarded transitions and exact observation projection. FH-A2: no exogenous authorization events during the planned horizon; actual execution must check permission, feasibility and willingness anew. FH-A3: exact action count and terminal Boolean goal, not expected welfare or guaranteed cooperation. Empty model class rejected.

BS-A1: bounded stopping allows variable action counts, with success only when the declared terminal goal holds. Stopping itself is not disallowed by a failed goal. BS-A2: actual permission must be checked on the actual current session before each proposed action. Last-moment revocation is modeled as a serialized control event; no guarantee across arbitrary unmodeled future events.

CH-A1: one guarded deterministic action, then an owner-checked control history from the finite declared schedule list (or none), then observation. All alternatives considered; no probability weights. CH-A2: control histories preserve world state in this abstraction. The read projection specifies legitimate observation access; actual authorization must be rechecked before execution. CH-A3: robust success across listed possible histories does not imply complete coverage of real future events or remove the option to withdraw.

CO-A1: binary finite table, arbitrary missing latent labels, observed label error budget externally justified; equal totals and independent feasible tables for contrast. CO-A2: stipulated two-act full-menu expected-weight model with strict choice, belief orientation anchor and binary evaluator; no universal rationality or Bayesian updating assumed. CO-A3: trusted successful-action records and declared control alternatives, conditioning on success; out-of-model histories must not produce proposals.

PT-A1: paired binary latent counts on a common cohort; no linkage constraints other than the stated marginals. PT-A2: controlled extreme belief/evaluator updates are stipulated, not Bayesian; known-consequence anchor is part of the model. PT-A3: independent one-step local policies and specified joint task predicate, not a shared preference or entitlement to information.
PT-A4: common integer report and prevalence scales, valid counts, specified calibration and bounded drift; no claim about finite sample coverage or high-dimensional recovery.

PP-A1: fixed hidden task bit, conditionally iid symmetric signals, positive prior/likelihood weights; exact Bayesian update. PP-A2: separately stipulated stochastic copy/retain evaluator transition, common signal process and consequence map, exact strict choice with ties none. PP-A3: response-shift comparator changes reports, not actual evaluator; independently observed known-consequence choice requires validation. PP-A4: finite-grid iid latent Bernoulli sampling and justified structural count interval; no clustered coverage or continuous-grid claim.
PP-A5: two-lag contrast uses common stationary reporting gain, homogeneous copy probability, positive immediate absolute contrast, comparable input opportunities, and known-consequence measurement; no inference under arbitrary drift or heterogeneous rates.
HR-A1: positive amplitude mixture, common signed-gain orientation, fixed class proportions and rates. HR-A2: gain may vary between delays but not between the compared orders at a delay; independent gain intervals for grid. HR-A3: independent synchronous copy coins, exogenous separate acceptance, unchanged modeled task on refusal; no welfare or behavioral interpretation.
HR-A4: fixed local acceptance policies on own task bits and available offers; joint acceptance reported truthfully. Conditioning on participants is not an assignment effect. HR-A5: iid eligible dyads, arbitrary within-pair dependence, true law on prespecified simplex grid, justified latent total containment. No continuous-grid or between-dyad dependence guarantee.

## Attribute, recall and mixture extension

- MA01 uses finite task axes, common units, additive separability, nonnegative integer-scaled gains and stable meanings for attributes within a comparison. Positive rescaling preserves weak choices. MA02 uses a fixed known two-axis grid total and stable weights within an observation block. Reports are weak best choices, and a skipped task imposes no inequality.
- MA03 adopts componentwise or lexicographic dominance as explicit competing relations. MA04 shares supplied signals, initial hidden masses and retain/replace weights between the rivals. Their ordinary action labels read the hidden alternative through different stipulated interfaces. The anchor requires verifiably delivered outcomes, independent of remembered evidence.
- HM01 requires finitely many nonnegative amplitude and retention numerators with common scales. Probability applications additionally restrict retention to the unit interval and use a positive denominator. The result applies within a stationary contrast channel. Drift or mixed measurement signs invalidate the direct diagnostic.

## Communication

CI01 uses stipulated Boolean factors and deterministic channel outputs under common described decisions. Differences in private strategy, measurement timing and perceptions are open. CI02 uses a literal duplicate. CI03 uses a normative model in which each grant is agent-specific, active and scoped. None of these choices calibrates imitation, latency, attraction, trust or consent from actual conversations.

CI04 visibility is an explicit audience projection and labels are supplied annotations. CI05 source identity is independently given and the roster is unique. Distinct origins are only independent when this is separately justified for the task; an unknown or conflicting lineage cannot be replaced by an invented one. CI06 is a sequential synthetic scheduler with explicit execution-time snapshots, scoped bilateral authorization and one credit consumed per participant. CI07 is relative to a supplied candidate model family.

AH01 uses the Controlled common initial/step totals and closure under every action/report letter. AH02 uses finite time-homogeneous normalized rational kernels and a common alphabet. AH03 uses fully specified models, common deterministic public-history policies, all actions available, fixed horizon, and equal priors only for the Bayes error interpretation. No empirical calibration or private information assumed.

## V0.4 measurement audit

- RM04: known common exposure count, simultaneous marginal/joint count intervals; no stochastic independence. Bounds are structural not confidence intervals.
- AM01: bounded integer positive/negative coordinates with a common scale; overlap is coactivation, not clinical ambivalence; net and sum are separate assumed measurement anchors.
- DA01: exact additivity on full rectangular design; bounded error provides sufficient exclusion only. Sparse cycle checks are implemented separately.
- DA02: unrestricted relationship term admits component shifts; identification needs restrictions. Partial matchings assume unit capacity and declared edge eligibility, but permit abstention and unequal sizes. Equality of feasible sets does not imply equal outcomes under different allocation laws.

See [assumption audit](../research/ASSUMPTION-AUDIT-V04.md).

## Endogenous dynamics

- ED01: ordinary exposure equals latent readiness; counterfactual changes exposure only. Perfect confounding is a constructed witness, not a universal claim.
- ED02: binary outcomes, fixed cohort, well-defined regimes, consistency and no unspecified interference. Missing potential outcomes unrestricted; no exchangeability assumed.
- ED03: shared matrix schedule and shared clipping for trajectory norm bound; Lean invariant requires explicit step and budget inequalities on common positive scale. State-dependent switches may invalidate the bound. Stability is not welfare.
- ED04: local reaction separate from denied joint-action effect; no assertion about real-world absence of shared psychological or social changes. Authorization remains separate.

- ED05: serial, authenticated, voluntary episode events; a proposal is not authorization to contact. One pair, formation grants only, no integrated permission/capacity proof. Earlier closed attempt IDs are immutable; fresh IDs cannot override existing boundaries.

- EN01: one impression, equal stationary conditional response probabilities, visibility depends on cumulative positive counts plus positive seeds. No real-world human law or universal ranking.
- EN02: two targets plus no impression; common observed state update, fixed response rates, hidden adaptive impression weights, truthful positive response observations. No consent inference, no hidden private history, no general causal identification.

- EN03: fixed partition, within-partition initial ties and contextual opportunities, new ties only from external opportunity or existing two-step paths and both approvals. Arbitrary deletion. No guarantee of actual formation, no inference of preferences or consent, no cross-group ties absent a cross-group opportunity in this model.

## Autonomous town

Activity, opportunity, preference, directed pursuit and partner choice are separate events. On contact the model copies a complete quality vector into the observer’s memory. One slot supports one primary activity and additional energy-limited social and relationship effort. Demographics do not determine a resident’s policy. Model parameters, motives, resource units and cutoffs are synthetic. [Model specification](FRT-TOWN.md)

MA05 requires a positive common tradeoff grid, comparable independently guaranteed quantities and weak maximizing choices under a stable weight within each block. No cross-block constraint is imposed on the weight endpoints. Drift is an externally supplied additive difference budget, with all integer values in the budget feasible for the sensitivity calculation. Absent, refused or infeasible choices need a separate observation model. [Research note](../research/MULTIDIMENSIONAL-PREFERENCES.md#ma05-when-do-two-anchored-blocks-require-change)

PE01 is a window-specific model of co-residence and physical relocation. Feasibility and observed moves are measured without error. Either person's willingness and feasibility suffice for a move, and opening access leaves intentions fixed. The finite records admit arbitrary intent dependence and impose no shared capacity or cross-record restrictions. PE02 uses ED05's authenticated voluntary episode event boundary. [Research note](../research/PERSISTENCE-AND-EXIT.md)

ED05 in Fieldwork assumes two fixed participants and serial synthetic events. Recorded romantic refusal is a standing boundary. A later reopening after separation depends on two current local choices at an ordinary encounter, absence of a continued refusal, availability, and recovery. Formation also rechecks both local willingness evaluations after the current bids. The episode model offers no inference of human authorization, personal safety or welfare from synthetic behavior. [Research note](../research/RELATIONSHIP-EPISODES.md#fieldwork-integration-and-runtime-checks)

AW04 assumes that audiences and event labels are supplied by the simulation and event order is fixed. Feed retention has a bound per audience and is independent of hidden-event volume. Different visibility, timing or choices may still provide distinct observable histories. Perceived values remain latest recorded impressions. [Observation note](../research/AUTONOMOUS-TOWN.md#audience-specific-event-retention)

CF01–CF03 use two feasible alternatives, a known integer cost, weak maximizing choice with ties, a stable net payoff within each block, an externally declared score range and one common, credible incremental unit of believed benefit. CF02 bounds additive private payoff drift, without any other cross-block constraints. CF03's probe stipulates removal of private payoff and an unchanged believed gain and direct response. Authorization, actual effects on the recipient and interpretation as care each require separate evidence. [Research note](../research/LOVE-AGENCY.md)

CF04–CF05 relax exact help or decline labels through one upper bound on the total number of flips. The bound applies across both blocks with no distribution for the flips. Costs, feasible menus, block membership and within-block score stability retain their CF02 status. Excluding a candidate within this model gives no diagnosis of whether real observations contain recording error. [Assumptions and measurement design](../research/CONCERN-RECORD-ERROR.md)

PA01–PA02 take a fixed eligible menu and a declared qualitative relation of strict judgments. Chains may only traverse currently eligible actions. The retained set gives a diagnostic for deliberation under disagreement. PA03 uses a product of admissible histories and a fixed set of considered interpretations with identical factual observation maps across them. Factivity depends on the admissibility condition of the base information model. [Research note](../research/PLURAL-AGENCY.md)

FC01 uses fixed admissible histories, projected agent-indexed outcomes, a nonempty witness set and finite coverage. Joint feasibility is existential over the same history set. FC02 applies the already defined unit credits and scoped grants within a scheduler window. The library comparison stipulates independently renewed credits, eligible voluntary requests and grants in each window. [Research note](../research/PROJECT-CAPABILITIES.md)

LT01–LT03 use selected memory addresses, admitted two-project label feedback, and a deterministic last-write update. A meaningful transfer claim additionally requires that the request retain its interpretation in the new context. The decision is a proposal subject to current permission. The fixture supplies a stable scope check and separately declares the intended response at each encounter. [Research note](../research/PRACTICE-TRANSFER.md)

AG01–AG05 use a fixed opportunity schedule, a deterministic guarded protocol, and a state update that depends on the performed act without its provenance. Changing the controller holds fixed the guard and state transition. AG04–AG05 additionally give the controller access to the original policy and decidable action equality. The counterexample applies within the specified proposal channel. The full audit presupposes reliable access to proposals and replacements. [Research note](../research/AGENCY-INTERVENTION.md)

PC01–PC06 use individually offered, reliably acquired and retained skills, additive nonnegative practice costs, and explicit later project and permission scenarios. Routes require all declared skills and the authorization of their participants. One preparation can serve mutually exclusive later scenarios. It confers no authority to override a current grant and conveys no ranking of endorsed ends. Count one cost per skill by using a duplicate-free catalog. PC05 also requires a catalog covering every missing required skill. [Research note](../research/PORTABLE-CAPABILITY.md)

## SR1 candidate assumptions (pending acceptance)
- SR1-A1: role layers and group incidence are separate; a fixed selected layer's partition invariant retains EN03 hypotheses. Group lists represent sets, no ordering interpretation.
- SR1-A2: the trusted event-kind contract supplies correct, current participant/scope/authority/observer footprints; authenticated identity and voluntary grants are external inputs, not inferred. Institutional jurisdiction and controller permission independent from personal consent.
- SR1-A3: serialized revalidation and separately authorized administrative edits; valid consent control bypasses unrelated guards. No claim of physical safety, legal authority, arbitrary simultaneous composition or cryptographic authentication.
- SR1-A4: deterministic receipt-only joint effect, declared audience at execution; no general confidentiality or human behavior result. See [SR1 report](FRT-SR1-REPORT.md).

## SR2 candidate assumptions
- Per-key nonnegative integer stock; key may encode window. Unit lists preserve multiplicities. Explicit authorized flows; no implicit refill, transfer, ownership evolution or optimization.
- Distinct offered/access/stock/perceived menus and authorized joint acts. Trusted SR1 footprint and identities; stock controller list derived exactly from demanded keys, separate key permission and institutional policy. Serialized attempts and control; no consent from resources.
- Same ordered menu and identical deterministic selection rule required for output equality; no general stability, rationality, causality or empirical prediction. See [SR2 report](FRT-SR2-REPORT.md).
- SR2-07: serialized event index, trusted source identity and explicit delivery policy; claimed source snapshot index nonfuture and nondecreasing per cell (equal time latest receipt). Reports may be false; unknown distinct from negative. No truth, global visibility, real clock, delivery or learning claim. Material core untouched by reports.

## SR3 candidate assumptions
- Topic-specific overlapping reference groups, private endorsements and separately received claims; no culture scalar or truth assumption. Trusted origin/revision/audience and relay authentication, per-observer latest revision reconciliation; distinct lineages not independent. Explicit external eligibility jurisdiction, no personal authorization from approval or disclosure. Deterministic serial events; no general confidentiality, causal or empirical law.

## SR4 candidate assumptions
- Restricted three-agent contact star, declared similarity/prior-contact rule, explicitly coupled ordinary context/readiness, separate measurement and permission. No universal selection/influence effect. Uniform finite joint seed lists with compatible joint transition and shared-record policy; no hidden-information lift or independent-marginal assumption. Positive support required for conditioning; guarded submitted actions never forced.
