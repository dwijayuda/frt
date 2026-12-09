# FRT scientific reassessment VI — Certified extraction, joint response witnesses and causal-library reuse
Research-only at parent 169e465a45d70c94be63b76725b7e3e9d1325197, frozen formal reference SR4 acfabe12870058e8914c284a50d1da6953d6300e. CC BY 4.0, FRT contributors. No active SR5 changes, accepted foundation changes, dependency installation, canonical gate edits, automation changes or future-stage implementation. Candidate mathematics and exact synthetic JS checks, NOT new Lean proofs, certified compiler, empirical findings, external review or established originality.

## 1. Decision

Reposition FRT, for now, as a verified interdisciplinary modeling and synthesis framework for autonomous social interaction, with a specific open formal-methods research program: proof-producing joint counterfactual extraction from typed, guarded, history-dependent protocols, preserving local information, scope ownership and arbitrary correlated response types, and reconstructing admissible endpoint witnesses. Do not claim a new general causal calculus, new linear-programming solver, first mechanized causal inference or fundamentally new mathematical foundation. The strongest newly discovered direct comparator is Causalean (Tan & Syrgkanis 2026), which already formalizes SCMs, potential outcomes, interference, partial identification, finite LP and sharpness certificates. Its SCM PartialID module explicitly cites the finite canonical response-function theorem of Zhang/Tian/Bareinboim and distinguishes it from its more general measurable SCM class. This narrows the plausible FRT contribution substantially: domain-specific extraction and provenance of counterfactual constraints, joint policy/guard witness lifting and empirical meaning. Novelty of even that bridge not established; causal abstraction, causal contextuality, program verification and response-function canonicalization already contain many components. Do not expand theorem counts for their own sake. Prefer consolidation, a small accepted-adapter pilot only after proper authorization, reuse evaluation and genuinely testable behavioral questions.

## 2. Actual primary source inspection and evidence

Access 2026-12-10. Primary HTML pages inspected: arXiv abstract 2607.22511 v4 (submitted July 24, revised September 15 2026; preprint publication status not independently established), Causalean index and SCM, SCM/PartialID, PO/ID/Partial actual formal declaration pages at published index commit 7bf8816; PLDI author page; Lean LP release author page. CausalSmith v4 HTML inaccessible in direct open; abstract and project documentation used, not complete paper. Prior passes read relevant causal-contextuality and Finkelstein/Shpitser HTML sections; rechecked indexed passages this pass. Other sources publisher/institutional abstract/indexed primary passages, no PDF directly analyzed or full-text systematic review. No external builds, dependency audit or source license compatibility review completed; no claims that external work is verified merely from marketing prose.

| Primary work and exact evidence | Implication and limits |
|---|---|
| Tan & Syrgkanis (2026), CausalSmith, https://arxiv.org/abs/2607.22511 ; library https://causalsmith.org/library/ ; author institutional discussion https://sail.stanford.edu/blog/causalsmith/ | Preprint reports 8,179 declarations; live library index commit 7bf8816 reports 15,824 declarations, zero sorry-tainted; these are self-reported different versions, not independent audit. Covers Graph, SCM, PO, Experimentation (interference), statistics/estimation. Uses Lean/mathlib and statement audits separate from proof checking. No blanket empirical or novelty guarantee. |
| Causalean actual SCM.PartialID index https://causalsmith.org/library/SCM/PartialID/ , CanonicalModel and SharpnessCertificate | Inspected definitions and statements: CompatibleSCM G As M0 = models with same SWIG graph, As and obsEquiv to reference; compatibleIdentifiedSet is range; compatibleSCM_mono strengthens assumptions; IsSharp and isSharp_of_attaining require bound validity, endpoint witnesses and order-convexity. The docs explicitly state general finite response-function reduction is NOT formalized in CanonicalModel for arbitrary measurable spaces; finite BalkePearl realization elsewhere. Do not infer absence elsewhere in repository. |
| Causalean PO.ID.Partial https://causalsmith.org/library/PO/ID/Partial/ and https://causalsmith.org/library/PO/ID/Partial/LP/ | Basic identifiedSet_eq_Icc formal statement inspected: lower/upper validity, both endpoints and OrdConnected imply sharp interval. Index lists BalkePearl, Lee, Manski, RandomSet, Sensitivity and LP; ConicProgram.dualValue_le_primalValue indexed. These overlap generic VR2–VR4 and VR10 certificates. No need to reimplement generic real interval theory. Evaluate compatibility with FRT's pinned Lean and no-dependency posture separately. |
| Zhang, Luo, Bielicke, Jun, Chlipala (PLDI June 2026), Causality and Semantic Separation https://adam.chlipala.net/papers/CausalityPLDI26/ ; https://arxiv.org/abs/2604.22041 ; DOI https://doi.org/10.1145/3808274 | Author abstract: Rocq mechanization of equivalence between d-separation and semantic criterion inspired by noninterference. Anna Zhang's precursor thesis https://dspace.mit.edu/entities/publication/dc015d6b-ec67-4689-b74b-bb14073741e3. Strong direct precedent for proof of causal syntactic analysis against semantics. FRT's guard-derived cross-world constraints differ from d-separation but no claim first verified causal analysis. |
| Kim Morrison's June 14 2026 release account https://kim-em.github.io/blog/2026-6-14-verified-linear-programming/ and https://github.com/leanprover/lp | Author documents external SoPlex as untrusted solver, exact certificate checked in Lean, kernel proof from Farkas multipliers; pure-Lean simplex alternative, no additional Lean dependencies claimed; integer integrality not handled. Do not build own solver by default. No toolchain, license, build, portability or trust audit completed; no adoption authorized. |
| Isabelle/HOL Farkas and Motzkin formalization https://isa-afp.org/entries/Farkas.html ; verified incremental linear solver https://doi.org/10.1007/978-3-030-29007-8_13 and verified mixed integer solver https://doi.org/10.1007/978-3-030-55754-6_14 | Formal LP/unsatisfiability certificates long established. FRT domain proof must justify matrix columns and witness meaning, not generic duality. |
| Zhang, Tian, Bareinboim (2022), Partial Counterfactual Identification from Observational and Experimental Data https://proceedings.mlr.press/v162/zhang22ab.html | Primary abstract: finite canonical exogenous domains for discrete observed variables, preserving counterfactual distributions, under declared SCM structure. VR4/VR12 finite type reduction is not new. Their models with separate exogenous independence constraints need polynomial optimization; FRT free mixture LP is restricted saturated correlated profile. Do not conflate per-type finite support with model-class mixture closure. |
| Finkelstein & Shpitser (2020) https://proceedings.mlr.press/v124/finkelstein20a.html | Logical counterfactual implications and partition bounds already used to derive causal inequalities. VR3, VR9–10 are particular instances of method; protocol proof of implication and exact lifting distinct tasks. |
| Abramsky, Barbosa, Searle (2024), https://pmc.ncbi.nlm.nih.gov/articles/PMC10822710/ | Histories, local strategies, restrictions, global extension polytope, nonextendability. Shared-cell gluing in VR13 below is elementary restricted strategy completion, not new game semantics. Time-indexed proposal/blocked/receipt events may encode nonmonotone availability but a faithful full presheaf translation is not proved. |
| Rubenstein et al. (2017), Causal Consistency of Structural Equation Models https://proceedings.mlr.press/r15/rubenstein-17a.html ; Beckers & Halpern (2019), Abstracting Causal Models https://mlanthology.org/aaai/2019/beckers2019aaai-abstracting/ | Exact transformations and stronger uniform/strong abstraction distinguish matching laws from compatibility with context/intervention maps. Direct prior art to joint seed and policy-preserving refinement. Per-intervention equality of marginal laws does not alone preserve a cross-regime joint target; shared deterministic-context map or joint pushforward is required. |
| Barthe et al. (2017), Coupling proofs are probabilistic product programs https://doi.org/10.1145/3009837.3009896 ; Hopping Proofs of Expectation-Based Properties (2024) https://doi.org/10.1145/3649839 ; s-finite kernels in Coq https://doi.org/10.1145/3573105.3575691 ; higher-order probabilistic program logic Isabelle https://www.sciencedirect.com/science/article/pii/S0167642323000758 | Product-program coupled execution, relational Hoare logic, verified expectation bounds and probabilistic semantics already mature. FRT product of counterfactual runs must preserve the declared shared source of randomness and actor information. Existence of some coupling sufficient for a probabilistic relational property need not identify an actual cross-world coupling. |
| Holtzen et al. (2020), Dice, https://arxiv.org/abs/2005.09089 ; Bryant et al. (2025), Certified Knowledge Compilation with Application to Formally Verified Model Counting https://mlanthology.org/jair/2025/bryant2025jair-certified/ | Correct compilation to weighted model counting and certified CNF-equivalent knowledge representations. Precedents for compiling finite programs/constraints and checking soundness. Fixed probabilistic inference distinct from optimizing over all admissible population distributions; do not confuse weights of independent random bits with unknown free mixture weights. |
| Lynch & Vaandrager (1995), Forward and Backward Simulations https://www.sciencedirect.com/science/article/pii/S0890540185711340 ; Lynch, Segala, Vaandrager (2007) https://doi.org/10.1137/S0097539704446487 | Soundness/completeness of trace simulations and compositional probabilistic refinement. Equal traces alone may not preserve branching structure/context or actor information; don't replace joint lifting with plain trace inclusion. |
| Rideau/Winskel et al., Games and Strategies as Event Structures https://www.repository.cam.ac.uk/items/4224b6f1-44b4-4d28-94e7-4892809b5381 ; measurable concurrent games https://doi.org/10.1016/j.entcs.2018.11.016 ; Bowles/Caminati (2017) verified enumeration of event structures https://research-repository.st-andrews.ac.uk/handle/10023/11248 | Event causality, conflict, concurrency, compositional strategies and verified enumeration already exist. FRT old-scope closure, resource conflicts and ownership fit event-oriented restrictions; do not identify event-structure causal order with statistical intervention effect. Need explicit serialization or commutation proof. |
| Fixed Point Certificates for Reachability and Expected Rewards in MDPs (2025 preprint), https://arxiv.org/abs/2501.11467 ; multiobjective MDP witness work https://www.sciencedirect.com/science/article/pii/S0166531625000161 | Reported Isabelle soundness/verified checker and Storm integration; certificates for probabilistic quantitative properties pre-existing. Reachability under fixed/nondeterministic systems not principal-stratum identification across shared latent regimes, yet direct architectural precedent. |

Closest comparisons: Causalean's compatible model class and sharpness certificate, Zhang/Tian/Bareinboim canonical response functions, Abramsky et al global strategies, causal abstraction uniform transformations, Dice/CPOG sound compilation and LP certificates. A narrowly formulated guarded-policy compiler with proven joint witness lifting could be a useful domain-specific formal-methods artifact; no theorem-specific novelty established. Search is targeted, not evidence of nonexistence. Reuse proof libraries where justified after license/toolchain/axiom audit, not now. FRT's pinned Lean v4.36.0 and lakefile has no declared external dependencies; external Mathlib-based adoption can substantially change build and proof surface. No blanket migration recommendation.

## 3. Actual FRT foundations audited and relation to prior candidates

Fetched actual FRT/Core/Transition.lean, Epistemic/Knowledge.lean, Research/Unified.lean, Policy, Consent, RelationshipEpisodes, ResourceAllocation, Coevolution, Stochastic/Controlled, Theorems/Identifiability, lean-toolchain, lakefile, AGENTS and research V/supplement at parent. Earlier passes read Decentralized, Concern and AllHorizon. No local Lean execution or full dependency audit. Do not credit SR5 unfinished work.

- Dynamics.Admissible is a general history-dependent relation on infinite Trajectory, Prefix contains states, actions, events. It does not provide finite complete executable enumeration or guarantee that finite prefixes extend infinitely. Explicit finite-horizon semantics, initial admissibility, terminal/stuttering convention or extension proof needed. Snapshot allows arbitrary preference relation, not finite computable comparison by default.
- Information.SameRecord is ideal equality of agent/time records on candidate histories; Knows factive at admissible actual history. No assumption that observer has all private history, memory or seed. Compiler choice cells need actual local policy inputs, not analyst record equality.
- Session and RelationalKernel.allowed_iff separate scope grants, feasibility, willingness and nonempty required participant list; attempt_blocked stutters only material abstraction. submit checks owner against trusted caller, not cryptographic authentication. Coevolution.submitWithReaction permits separate local reaction. Cannot infer exclusion from blocked material stutter.
- Policy.uniform_iff_cellwise and Decentralized.LocalRealizable already formalize observation-cell common actions and local feasibility. Extend to multiple regimes/time only through explicit shared policy and seed assumptions. PolicyViable does not include all future external control events; no unconditional future permission.
- Authorization grant/revoke, other_scope_does_not_restore, exit/rejoin and RelationshipEpisodes.old_id_stays_stale are reusable pointwise invariants, not evidence of actual human consent. ResourceAllocation.allowed_fits, attempt_balanced, control_book_unchanged, used_bound reusable for stock transitions; resource restoration cannot grant consent. Need actual combined typed adapter and preservation proof for scope-to-resource effect; not present in toy fixtures.
- Controlled.joint_factor/adaptive_equivalence concern a shared public causal offering policy and normalized common weights, not independent private policies or cross-world response seed. Coevolution.seed_law_projection preserves transcript for same shared policy under pointwise coupling and matched joint list; sufficient, not general witness-lifting theorem. FRT.identifiable_iff_fiberConstant is abstract quotient factoring, not an algorithm or finite-sample inference. Coevolution.identifiedTargets filters declared finite candidates, not arbitrary population mixtures.
- VR1 public offer likelihood: reuse controlled factorization with explicit interpretation. VR2 principal offer bounds: standard binary partial-ID. VR3 shared-prefix bound: existing principal stratification/covariate bounds, protocol assumptions. VR4 finite LP/row-space/dual: reuse Causalean and verified LP theory conceptually. VR5–6 cut/parity and pairwise/global separation: known marginal and contextuality structure, protocol application. VR7 parity sensitivity: elementary sharp coupling; analogous contextual fraction. VR8 junction-tree: standard decomposition. VR9–10 dynamic resource restoration: nontrivial particular support and sharp bound, no general new mathematics; actual Lean bridge missing. VR11 counterexamples to invariance crucial for scientific honesty; VR12 finite projection/lifting standard under saturated mixture. Retain a small benchmark set (VR1, VR6, VR10/11), consolidate algebra and redundant examples. Keep historical documents unchanged except cross-reference. No deletion or gate change.

## 4. VR13 — scoped information-cell response compilation (candidate mathematical statement)

Finite typed sequential profile P, horizon T, finite set J of explicitly admissible deterministic public offer policies. For randomized policies either use a known independent experimenter seed and integrate it with exact declared law per type, or enumerate all deterministic branches with shared actor tables; never treat independent assignment seed as freely optimized type mass. For simplicity theorem here deterministic J, population randomized across regimes independently of latent type. Finite initial hidden/seed domains. Each complete type u fixes initial hidden data, local decision tables and environment response table (possibly correlated via common u), and measurement responses where needed. Environment transitions deterministic given these and inputs; nondeterminism represented by tables respecting declared history and information. Controller permission and private decisions are distinct. Define cell key including actor/owner, event kind, time/stage, scope incarnation and actual local information/own seed as appropriate; use exact intended equality, not add a regime name unless it is genuinely observable and relevant. Distinct incarnations cannot be merged. A cell variable ranges over a finite declared nonempty action alphabet, including abstention where appropriate. Any off-path completion must preserve the allowed domain and all global structural restrictions; safe profile uses total guarded transitions with blocked attempts explicitly distinct from material execution, plus safe abstain choices. Do not force unsafe or unauthorized proposals to achieve totality.

Candidate compiler:
1. For each regime enumerate fully valid finite traces with all local input/decision/environment annotations, including hidden states (not release to analyst), authenticated owner, current grants and valid scope, resource/controller state, guard result, reaction and observer report. Include blocked/no-op outcomes where they are defined. Use exact semantic execution or independently verified relation; no unsupported trace completeness.
2. Attach a partial assignment from each trace to shared initial seed/state variables and each visited decision/transition/measurement cell. Include every coupling restriction required by source class; same initial and shared causal prefix, shared seed and nonanticipation. Reject contradictory repeated key values within a trace. Use one typed key per true structural function input. For global constraints not reducible to equality (e.g., parameter tying), include them and a completion witness.
3. Form tuples across all J, require partial assignments agree on their overlaps, plus exact global constraints. For each tuple project to declared record columns and target components; retain a representative or certified relation back to one joint complete response table.

Soundness and completeness:
- If type u is admissible, executing every j produces a valid annotated trace tuple. Reading the same cell from u gives same assignment. Thus its projection is in compiler support. This coverage direction means no admissible type is lost and is essential for universal bounds, even without exactness.
- Conversely suppose a tuple has individually valid annotated traces, compatible shared partial assignments, and an extension to total admissible tables. In the saturated profile with independent finite table entries, nonempty domains and no extra global restrictions, agreement suffices: union assignments is a function, assign arbitrary allowed/default values to unvisited cells. With total deterministic evaluator, induction on time in every regime reproduces each chosen trace: same initial data, same observed local input, same assigned choice/transition/output, same next state and history. If off-path obligations include liveness or safety of all policies, prove separately that total guarded evaluator plus defaults satisfies them, otherwise require explicit extension certificate. This lifting direction makes each projected column realizable. No such result for arbitrary unbounded Dynamics or unknown shared structural parameters without additional premises. Valid traces individually or even pairwise *projected* compatibility do not imply one joint extension; consistency of fully annotated assignments does. With pairwise agreement on all shared cells of given tuples, union well-defined, but pairwise existential witnesses can differ (VR6). Independent local randomization distributions may prohibit arbitrary mixing of complete types, so support theorem alone is not probability-class equality.

Minimal conditions at abstract level: finite projected domain, coverage and representative lifting preserving actual observations, target numerator/denominator and all class constraints. The constructive algorithm above is only sufficient. No efficient complexity bound beyond enumeration; for arbitrary global constraints satisfiability may be hard. Do not claim that finite public records imply finite hidden decision spaces. For nonanticipating regimes identical prior local/structural inputs must use same table entry; if announcement differs, key must encode it. Respect withdrawal, purpose/scope and privacy both as model and measurement restrictions. No demand for participants to reveal private signals.

## 5. VR14 — joint law preservation, not merely marginal refinement

Let U be valid types, V finite columns, f:U→V. Observables a(u) in R^d, numerator n(u), denominator s(u) (nonnegative), or other linear target t. If a,n,s factor through f, then pushing forward any admissible population law on U gives identical observations and target moments. For saturated arbitrary probability mixtures and surjective f onto V, choose representative u_v for each v; lift any probability weights on V by concentrating mass on these representatives. Hence feasible identified sets equal for linear, conditional and any moment-functional target if all relevant moments preserved. Finite rational coefficients/weights: equality on rational feasible points; continuous real mixture version analogous; real attainable interval needs real class and continuity, not inference from integer grids. Nonlinear class restrictions (independence, fixed disturbance distributions, shared parameters, stationarity across populations) require explicit preservation AND lift of probability constraints; representative selection alone insufficient. If only coverage, valid outer bounds; if only realizable rows, inner witnesses but unsafe universal bounds. Equality of identified sets for one fixed target/data weaker than general joint type equality.

Counterexample: two equally likely latent types with potential receipts (0,0),(1,1) vs (0,1),(1,0). Both regimes' marginal success probability .5, but both-success probability .5 vs 0. A per-regime probability/trace equivalence does not preserve a principal stratum. For fixed independent fair bits, both-success .25. Replacing independent seeds with arbitrary joint type mixtures admits [0,.5] despite same marginals. Exact integer denominator-four witness confirms independence constraint p00*p11=p01*p10 permits only numerator 1, free mixture 0,1,2. A common distribution over complete response types must be part of causal semantics; common randomization across experiments is not justified just by matching PRNG seeds. No meaningful human counterfactual inferred without substantive assumptions. This is well-known coupling/causal abstraction issue, not new theorem.

## 6. VR15 — proof-carrying identification certificate interface

Use matrix A whose column a_v contains exact known regime-observable moments incl normalization; b is identified population moment vector, not finite sample estimate. x>=0, A x=b. n_v,s_v exact numerator and nonnegative denominator moments per response type. All column identities tied to actual protocol and named target; target N/S where N=n^T x and S=s^T x. Need separate source/column evidence (coverage), representative replay for endpoint mixtures, and probability class correspondence. Generic LP duality is already established; propose a minimal certificate format, not solver implementation.

For any objective c and multiplier lambda, if for every *admissible* column c_v >= lambda^T a_v then c^T x >= lambda^T b by summing nonnegative weights. Can establish universal column inequality without exhaustive table by a checked symbolic proof or unsatisfiability certificate of a violating valid type; a sampled list is insufficient. For a lower conditional bound ell with S>0, use c=n-ell*s; if lambda^T b>=0 obtains N/S>=ell. Upper u use c=u*s-n. Denominator certificate c=s, lambda^T b>=epsilon>0 ensures defined for all compatible mixtures. Alternatively restrict to S>0 and separately report feasible zero-denominator witness and possibly unattained limits. If s_v>=0 but S can be zero, no silent fallback. Infeasible observations certificate: c=0, all columns lambda^T a_v<=0 and lambda^T b>0, contradiction. This certifies incompatibility with model and exact data, not empirical rejection with finite-sample noise. Normalization and sign conventions mandatory. Primal feasibility, endpoints with S>0, source witness replay, sound dual bounds, and convex saturated mixture class imply sharp interval (mix endpoints, continuous ratio on positive-denominator segment). For rational-only mixtures exact endpoints and rational intermediate values (solve rational interpolation); not entire real interval unless real mixtures allowed. Nonconvex class may have gaps. No need to trust optimizer; wrong matrix, incomplete support, mislabeled causal target, invalid measurement, proof/prose mismatch remain risks. Universal completeness of LP certificates conditional on standard feasible bounded rational LP and, for ratios, positive denominator or proper limit handling; not proved in Lean here. Use existing verified LP if eventually compatible; FRT focus on domain and witness proof.

### Exact certificate example (VR10)
Row ordered [1,E,H,K,D0,D1,D2,Q0,Q1,Q2], Q_j success AND receipt; S=D0*D2, N=S*(Y2-Y0). For each of the 16 actual toy projected rows:
S >= D0 - D1 + D2 - H.
5N-2S >= 3D0-3D1-2D2-3H-5Q0+5Q2.
3S-5N >= -2D0+5D1+2Q0-2Q1.
0 >= D2-D1-H+K.
These are exact integer multiplier certificates. First follows from common no-H branch and Frechet in H branch. For lower: N>=u+b-B-a and u>=A+B-h at population level; same identity pointwise on all types, multiply by 5 subtract 2S. Upper: N<=u and N<=A-a, take weighted combination 5N<=3u+2(A-a), subtract 3S. Last from restored gate and common branch. Evaluate with ten-unit count data (10,9,5,1,6,2,6,2,1,5); RHS (5,0,0,0), so S>=5/10, 2/5<=N/S<=3/5. Both endpoint mixtures use S count 5, N counts 2 and 3; actual source representatives replayed. If p2 count changed to 7, final RHS=1, infeasibility certificate. Multipliers explicit in fixture, integers BigInt, no floating arithmetic; reject forged normalization multiplier and outdated certificate under weakened local-history hypothesis. This is new proof-carrying artifact example within FRT research record; generic certificate algebra not original.

### Candidate staged certificate artifact (research spec only)
Canonical profile ID/version, exact scope/horizon, schema and field ownership, assignment law and population mixture assumption, observation matrix/row meanings and target definition incl denominator; source semantics and exact shared information cell map; finite domains and coverage proof/outer designation; representative certificates with actual guarded execution, no synthetic hidden state export to observer; coefficients and exact b with provenance and units; nonnegative rational primal weights and source witness replay; dual/unsat/denominator certificates and status (outer, sharp, nonidentification pair, infeasible, undefined, incomplete). A hash can bind bytes but cannot establish semantic correctness; regenerate matrix or prove it matches source; verify actual model/spec version. Keep hidden proof material synthetic or access controlled; proof of model constraints not permission to infer actual private motives. Check exact target/prose, audit assumptions and axiom closure separately. No generic executable compiler or new production schema authorized.

## 7. Exact finite check (VR16)

Separate direct executor of 14-bit complete local tables, and symbolic local trace enumeration using independent algebraic guards and typed shared decision-cell assignments, natural join over all three regimes. They use the same declared toy profile but distinct execution algorithms, not independent human review or actual FRT Lean implementation. Both produce the same 16 projected rows; each joined row replays with stored direct representative. Split baseline history decision/outcome keys (allow direct effects of declined offer); support grows to 22, old universal lower certificate fails, ten-unit counterexample with unchanged observations N=0, S=3. Closure prevents any execution through old scope. Test deliberately removed real column, which is caught by two-way support audit even if remaining rows individually valid. Verify infeasible b, malformed dual and endpoint counts. Correlation/independence obstruction exact. No finite-sample confidence, actual source adapter execution or externally certified JS. Counts below. Direct executions include 48 replay runs (16 * 3). 64 base inequality column checks plus short-circuit mutation checks. Run node research/FRT-VRI-VI-EXACT-CHECKS.js (no external deps). Fixture function executed twice in tool JS runtime, same final result.
{
  "directTypes": 16384,
  "directRuns": 49200,
  "traceCounts": [
    33,
    147,
    148
  ],
  "pairChecks": 4851,
  "tripleChecks": 97532,
  "consistentTriples": 676,
  "support": 16,
  "mutantSupport": 22,
  "certificateColumnChecks": 74,
  "aggregateRhs": [
    5,
    0,
    0,
    0
  ],
  "witnesses": [
    {
      "obs": [
        10,
        9,
        5,
        1,
        6,
        2,
        6,
        2,
        1,
        5
      ],
      "S": 5,
      "N": 2
    },
    {
      "obs": [
        10,
        9,
        5,
        1,
        6,
        2,
        6,
        2,
        1,
        5
      ],
      "S": 5,
      "N": 3
    },
    {
      "obs": [
        10,
        9,
        5,
        1,
        6,
        2,
        6,
        2,
        1,
        5
      ],
      "S": 3,
      "N": 0
    }
  ],
  "independence": {
    "freeOverlapNumerators": [
      0,
      1,
      2
    ],
    "independentOverlapNumerators": [
      1
    ],
    "denominator": 4
  }
}

## 8. Research agenda and disposition

Do not start another speculative theorem-generation loop solely to seek novelty. Next select between (A) research-only consolidation of I–VI and reuse/compatibility matrix (read actual Causalean source at pinned commit, license, toolchain, theorem assumptions, no install); (B) adversarial audit of joint witness lifting with stochastic public policies, private seed independence, nonanticipation and actual accepted protocol interfaces; (C) return to original behavioral question preference transformation vs discovery with measurable rival models. Future separately authorized SR5-C might require a small pilot showing protocol-derived inequalities with Lean soundness, complete or explicitly outer columns, independently replayable endpoint witness, exact LP certificate, and counterexample to weaker assumptions, comparing Causalean, Rocq work, contextuality and generic response-function approaches. No new binding acceptance gates added. Avoid new generic causal library or proof solver; optional separate interoperability experiment only with approval and preserve pinned foundation. Actual adapter proof may reveal constraints absent from toy profile; do not silently strengthen behavior assumptions to make bounds sharp.

Honest positioning: FRT is currently a specialized formal framework integrating autonomous, revocable, partially informed social dynamics with identification and simulation, with some verified component mathematics and a research-only proposed causal bridge. The domain-specific proof-producing bridge may merit formal-methods contribution if it achieves meaningful reusable results on real accepted semantics that prior approaches do not supply; currently a verified-synthesis research direction, not established fundamental originality or externally validated social science. No empirical validity from proof correctness alone. This pass stops at research commit. No SR5, accepted foundations, canonical gates, dependency changes or future stages.


## Research pass VII
See [consolidated scientific program, pinned Causalean source audit and proposed pilot](FRT-SCIENTIFIC-REASSESSMENT-VII.md). Recommends preference transformation as primary scientific question, minimal scoped protocol-to-identification bridge, retention of existing accepted foundations, conceptual causal/optimization reuse, and deferring direct dependencies (actual pinned Lean 4.36.0 vs 4.33.0 mismatch). Includes source declaration/manifest/license audit, finite selector encoding check and proposed pilot criteria; no new stage or implementation authorized.
