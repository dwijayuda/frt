# FRT scientific reassessment IV — cycle constraints, sharp bounds and global response-tree compatibility
Research-only, frozen parent d57591308d61581400aad6c3f62a26aacf487e8d; accepted formal reference SR4 acfabe12870058e8914c284a50d1da6953d6300e. CC BY 4.0, FRT contributors. No SR5 edits, future-stage implementation, changes to accepted foundations or canonical acceptance gates. Analytic candidate results and exact independent synthetic checks only; not newly Lean-verified, human findings, external review or established originality.

## 1. Finding and scope

A specific restricted protocol yields cross-regime constraints stronger than ordinary principal-stratum bounds, shared-prefix bounds and even the joint distribution relaxation enforcing every pairwise observable receipt compatibility. A third admissible regime can point-identify overlap in two regimes; when outcomes are only observed after successful allocation, this can sharpen a principal effect and determine its sign. The mathematical mechanism is cut/parity constraints on shared local strategies. This is established combinatorial and marginal-consistency mathematics; the genuinely open FRT direction is certified extraction of such constraints from actual dynamic scopes, information sets and resource protocols, and sharpness of causal targets under realistic admissible policies. No claim that the example itself is a new general theorem.

## 2. Actual source reuse

Read reassessment III, its exact fixture, approved roadmap supplement and actual accepted ResourceAllocation.lean, RelationshipEpisodes.lean and Decentralized.lean, not active SR5. ResourceAllocation.Book.Balanced and fits_iff/debit_balanced establish stock accounting; sequential_fits_iff preserves joint demand feasibility under debits, not a particular arbitration rule. RelationshipEpisodes.history_closed_monotone and old_id_stays_stale prove closure watermark persistence for the four ledger events; renewed_requires_fresh/fresh_mutual_renewal distinguish a fresh incarnation. They do not themselves establish a material resource guard. Consent.Authorization.grant/revoke (prior source inspection) is independent of affect and permission inference. Decentralized.LocalRealizable is one-round same-observation local decision feasibility, not a theorem about cross-regime private random seeds. Controlled.joint_factor (previous review) factors common public offering policy; not endogenous admission. The proposed toy model explicitly supplies an episode-specific resource eligibility rule, local information and an allocation rule. No adapter execution or inherited Lean proof credited as establishing the new cross-regime theorem. No actual SR5 dependency is assumed.

## 3. VR5 — triangle of voluntary allocation regimes

Population unit is a whole three-applicant network and common history/latent response type, not independent dyads. Three randomized, mutually alternative suffix regimes offer a single unit of a shared resource to applicant pairs AB, AC, BC respectively; stock resets across counterfactual worlds, never across actual competing requests within a regime. A resource controller explicitly makes this old resource opportunity conditional on the continued validity of one particular episode incarnation (e.g. a jointly organized project window); closure of that incarnation permanently excludes it, not all projects, contact or future episodes. E is shared structural eligibility in the pre-divergence history, P(E=1)=m. It is not consent. Same prefix and no advance regime announcement that changes this prefix; randomized assignment independent of complete latent response type, all three arms positive, consistency and authorized accurate records. No no-interference assumption within network, no cross-network independence needed for population-law identification as posed.

A,B,C decide whether to submit/retain a valid voluntary request after any own-scope revocation. For a fixed latent type their terminal local information (including permitted notices, private decision seed and own grant history) is identical across the two contexts in which each appears. Let x_A,x_B,x_C be the resulting binary request-with-current-grant indicators. Correlated private states and randomization are permitted through arbitrary common mixture of deterministic response types; no probabilistic independence. No post-request grant changes before atomic allocation; alternatively recheck and incorporate them consistently in the x_i. A grant cannot be copied across scopes, and local bits cannot override the closure gate. This restriction is not universal human behavior; if applicants know the rival identity or receive a context-dependent signal that affects choice, local equality may fail. Standardized truthful offers to pursue individual projects can disclose the competition rule without disclosing another applicant's identity when appropriate and permitted. Never conceal information necessary for informed consent. If a joint interpersonal act requires counterpart identity, this restricted model may be inappropriate.

Allocator: if E=1 and exactly one of the two requests is valid, allocate one resource unit to that requester; if both or neither request, allocate none. No priority or tie lottery. Resource conservation and individual permission hold. The collision-no-allocation rule is an explicitly chosen toy protocol, not advocated as efficient or fair. Each regime has oriented receipt W in {none, first applicant, second applicant}; D=1 iff receipt exists. Thus
D0=E*(x_A XOR x_B), D1=E*(x_A XOR x_C), D2=E*(x_B XOR x_C).
Pointwise D2=D0 XOR D1, even when E=0. Therefore D0+D1-D2=2 D0 D1. Taking expectation gives
s=P(D0=D1=1)=(p0+p1-p2)/2.
No assumption of exclusion of invitation effects, monotonic participation, preference stability outside the specified decision histories, independent applicants, or observed latent requests. Sufficient abstract assumptions are merely shared E, parity support and identified marginal receipt rates; the protocol is one constructive way to establish them. Each regime event is network-level successful voluntary allocation, not the same individual necessarily receiving resource in both regimes. A principal effect for that same-person target needs a different estimand and additional proof.

### Sharp feasibility
Four eligible receipt success patterns 000,110,101,011. Their unique masses are m-(p0+p1+p2)/2, (p0+p1-p2)/2, (p0+p2-p1)/2, (p1+p2-p0)/2. Feasible iff p_i>=0, triangle inequalities p_i<=sum(other p), and sum p<=2m, with 0<=m<=1. Closed mass 1-m at 000. Each eligible pattern is realized by a common bit triple (and its complement), so any nonnegative weights give an actual admissible response-tree mixture. No additional restriction from balanced oriented receipt marginals P(each applicant wins in its pair)=p_i/2: split each pattern between complementary bit assignments equally. Nonbalanced receipt marginals may further constrain the model; no general claim for them. This proves exact feasibility, not just an inequality. If s=0 target conditional on both receipts is undefined.

### Relation to previous VR3
For outcome Y_j binary when D_j=1, assume arbitrary outcome table conditional on the common type and post-allocation regime-specific permitted records; no further local invariance of Y across regimes, outcome is network-level specified project result, not the winner indicator. Let q_j=P(D_j=1,Y_j=1), j=0,1. At fixed s>0 use VR3 bounds
L(s)=[max(0,q1-p1+s)-min(q0,s)]/s,
U(s)=[min(q1,s)-max(0,q0-p0+s)]/s.
Sharpness transfers because the joint participation-pattern masses are explicit and arbitrary outcome successes can be split among both and one-only strata, independent of orientation. If Y is a constrained receipt identity, private signal, or downstream protocol-derived outcome, this free-label assumption may fail and the interval is only outer. A separate proof needed. This is an exact principal effect of offer regimes on network outcome for both-success networks, not a forced contact effect or empirical estimate.

## 4. VR6 — strict hierarchy of relaxations

Distinguish four mathematical domains. M0 ordinary saturated marginal coupling. M1 adds common E only. M2a independent pairwise couplings of oriented receipts with each pair extendable to some common request vector, same one-regime marginals, but no common triple coupling required. M2b stronger clique relaxation: one distribution on triples of oriented receipts, every pair must extend to some valid local bit triple (extension may differ by pair), and common E. M3 full response trees: one shared bit triple on E=1. A weaker relaxation cannot remove an actual valid full model. Target s is computed from 0,1 pair (in M2a) or triple distribution; do not assign a common three-regime target to M2a without proving gluing.

Enumerate oriented receipts: full eligible support 7 distinct triples (000 plus two orientations for each two-success pattern); pairwise-compatible clique support 13 triples (full 7 plus two orientations for each single-success pattern). Pairwise projection permits a single success with two zeros: e.g. W=(A,none,none) in AB,AC,BC; AB+AC implies x_A=1,x_B=0,x_C=1, AB+BC implies x_A=1,x_B=0,x_C=0, AC+BC admits all bits equal. No global bit triple exists because x_C cannot be both 0 and 1. Triple success forbidden even by oriented pairwise consistency: each edge winner fixes opposite endpoint bits, and overlapping pair constraints force a common assignment which cannot 2-color an odd cycle. All patterns except 111 are permitted in M2b, with compatible orientations chosen symmetrically. If only D bits recorded, not W, pairwise support projections contain all pairs of bits and their clique relaxation allows all 8 patterns, so the improvement below requires oriented compatibility. No claim that pairwise observable support itself is an observed joint distribution.

For p_j in [0,m], M1 and M2a allow s in [max(0,p0+p1-m), min(p0,p1)] under balanced W marginals and free outcome labels. Each pair of D variables can have any Fréchet-compatible table and each cell has some valid common request assignment for those two regimes; choose complement pairs to balance W. Independent couplings for 02,12 can be chosen separately. M2b forbids 111, so D2=1 only outside both-success 01 stratum. Exactly
max(0,p0+p1-m)<=s<=min(p0,p1,m-p2).
Proof: distribute mass p2 anywhere in eligible complement of 01-both cell, capacity m-s. All remaining success patterns lift to oriented clique tuples; symmetric complements balance one-regime orientations. M3 fixes s=(p0+p1-p2)/2. All intervals sharp under unrestricted mixtures and the specified balanced receipt marginals. Empty domains reject assumptions rather than force a conclusion. In M0 use m=1. Distinguish independent pair couplings from clique extension: they are not the same relaxation.

### Strict feasible example
Synthetic marginal probabilities m=.8, p0=p1=p2=.5, q0=.1, q1=.4, balanced receipt orientation, q2 not restricted. Full domain feasible: eligible pattern masses 110=.25,101=.25,011=.25,000=.05; ineligible .20. Symmetric complements yield all oriented margins. M2b at lower s=.2 uses 110=.2,101=.25,011=.25,100=.05,010=.05, others 0 (eligible total .8). At upper s=.3 uses 110=.3,101=.2,011=.2,001=.1. These are not all full trees. M1/M2a s=.2 to .5, ordinary 0 to .5.
Model | s interval | sharp theta interval for defined theta
M0 | [0,.5] | [-1,1] (undefined stratum also possible)
M1 / M2a | [.2,.5] | [0,1]
M2b | [.2,.3] | [0,1]
M3 | {.25} | [.2,1]
At s=.25 lower bound realized by r0=.1,r1=.15 (q1=.4 with .25 successes in its one-only stratum); upper by r0=0,r1=.25. Other cells feasible. Every intermediate theta achievable by mixture at fixed s. M2b lower effect 0 achievable at s=.2, unlike full. Strictly stronger identification without forcing a single interaction. Third regime reveals the overlap only under stated protocol. No empirical claim.

## 5. VR7 — sharp sensitivity to departures from shared policy

Let delta be an upper bound on unconditional probability of odd parity D0 XOR D1 XOR D2=1. Maintain common E and p_j<=m; allow any success pattern on E=1, except 111 if retaining oriented clique. This is a model sensitivity parameter on counterfactual response types, not directly measured violation rate or evidence of wrongdoing. A fraction <=delta of types may fail shared decision equality or the collision rule, which implies odd mass <=delta if all other types satisfy parity. Converse need not hold for a specified narrower deviation mechanism.

For fixed s feasible under prefix (or clique), X=D0 XOR D1 has mass k=p0+p1-2s, Y=D2 has mass p2. Minimum possible disagreement P(X!=Y)=|k-p2| by nesting the two event sets within E=1; if clique, both must lie outside the both-success 01 stratum, possible iff p2<=m-s (X already in complement). Therefore exact set of overlaps under saturated defect budget is
[max(0,p0+p1-m,(p0+p1-p2-delta)/2),
 min(p0,p1,(p0+p1-p2+delta)/2)]
and include m-p2 in the upper minimum for clique. Proof: lower bound by absolute mean difference, attainment by nesting; lift success patterns to permitted orientations with symmetric complements when using clique, assign unrestricted outcome labels as in VR5. No assumption of independence. For real protocols where deviations alter closure eligibility, grant histories, receipt orientation or selection, this may only be outer or invalid. At delta=0 recovers exact parity model. At positive lower overlap endpoint, VR3 L increasing/U decreasing implies sharp effect interval evaluated at that endpoint. If lower overlap zero treat undefined/limits separately.

Numerical robustness: p=.5,q0=.1,q1=.4,m=.8, s_min=max(.2,.25-delta/2). Lower effect L=1-.2/s_min (for s_min>=.2) and U=1. At delta=.05 lower=1/9, at delta=.10 lower=0; a strict positive effect is robust only for delta<.10 in this saturated model. Not a human behavior threshold. Example demonstrates sharp sensitivity and how much protocol invariance matters. When a different allocation rule always awards a unit to one valid applicant, D is OR and 111 possible; when rival identity is locally revealed, context-dependent requests permit every pattern. A closed scope cannot be included by relaxing parity: closure gate unchanged. These are separate falsification/mutation tests.

## 6. VR8 — graph/general compatibility and safe decomposition

For any finite undirected graph of alternative pair offers under same local request bit per vertex, exclusive single-request allocation and shared E, edge success vector is a cut indicator on E=1. Hence XOR around every cycle zero. Conversely a binary edge labeling with zero parity on every cycle admits vertex labels: select a root bit per connected component and assign by XOR along paths, path independence from cycle parity. Each assignment maps to a legal toy allocation trace. A forest has no cycle restrictions on success vectors, but oriented winners can add shared-vertex constraints. Unrestricted mixture over such labels gives scaled cut polytope m*conv(cut indicators) for edge success marginals. This is standard cut-polytope mathematics (Barahona–Mahjoub); cannot claim new graph theorem. For large graph do not assert cycle inequalities describe every cut polytope. Network model has endogenous interference via competition; no claim beyond fixed counterfactual pair offers. Different time windows, capacities, new scopes or nonlocal information can invalidate cut encoding.

General sufficient decomposition theorem (standard junction-tree extension): let finite bags of complete local strategy variables, shared prefix, scope/stock variables and local transition constraints form a tree with running intersection (bags containing any variable connected). Each bag has normalized feasible distribution on assignments; adjacent bags agree on full separator marginals, not just observable receipts. Sample root bag, recursively sample child conditional on separator; for positive separator mass use usual conditional, zero mass never reached and arbitrary extension there. Each variable assigned consistently, every bag law preserved, hence all bag-contained constraints hold, assuming every global constraint represented in a bag. Arbitrary correlations permitted; if a required disturbance-independence assumption couples bags, this may not be an admissible global mixture. For targets expressible as sum of bag-local functions, their means preserved; ratio of sums with positive denominator likewise. This is exact LP reduction for those targets under those conditions, not all cross-regime estimands. If numerator or denominator involves a cross-bag event, include its variables in a bag or solve full coupling. Coarse observed marginals on separators not sufficient; same local state names with different information histories not valid separator. Loopy constraint graph needs full response trees or certified relaxations. Global consistency may not be checkable just by pairwise receipt compatibility (VR6). Prior art Vorob'ev, junction trees, contextuality. No new solver or complexity result claimed.

## 7. Literature and novelty assessment

Access 2026-12-09: actual public search and targeted primary HTML inspection; no systematic full-text review. Read Abramsky/Barbosa/Searle 2024 PMC HTML section 2 (lines 131–175) and section 5 (361–371), where they explicitly develop history-sensitive strategies, global distribution extension and finite classical polytope. This is the strongest direct competitor. Other references from publisher/institutional abstracts or indexed passages; no PDF analyzed directly. Publisher full Duarte et al page not accessible on direct find, abstract and indexed section 3.3 retrieved. No use of human data.

- Frangakis & Rubin (2002), Principal Stratification in Causal Inference, Biometrics, https://pmc.ncbi.nlm.nih.gov/articles/PMC4137767/ — principal effects compare outcomes within potential strata, generally not point identified. VR5 target standard principal effect, not new estimand category.
- Long & Hudgens (2013), Sharpening Bounds on Principal Effects with Covariates, https://doi.org/10.1111/biom.12103 — baseline covariate stratification tightens bounds; indexed article and primary abstract. Shared prefix alone resembles this known approach; VR6 uses additional cross-regime structural parity. Clinical illustration not evidence about people in relationships.
- Duarte, Finkelstein, Knox, Mummolo & Shpitser (2024), An Automated Approach to Causal Inference in Discrete Settings, https://doi.org/10.1080/01621459.2023.2216909 — generalized response types and polynomial optimization; VR4/VR5 saturated mixtures fit established finite-type reasoning, no new universal solver. Independent disturbances can require nonlinear constraints.
- Imai, Jiang & Malani (2021), Causal Inference With Interference and Noncompliance in Two-Stage Randomized Experiments, https://doi.org/10.1080/01621459.2020.1775612 — direct and spillover complier effects under explicit interference designs; compare network as unit and opportunity vs uptake; cannot claim first combination of interference/noncompliance. Causal Inference with Noncompliance and Unknown Interference, https://doi.org/10.1080/01621459.2023.2284413, even extends unknown interference setting. Abstract/indexed passages.
- Vorob'ev (1962), Consistent Families of Measures and Their Extensions, https://doi.org/10.1137/1107014 — mathematical measure extension; exact local/global compatibility not new. Wainwright & Jordan (2008), Graphical Models, Exponential Families, and Variational Inference, https://www.cs.berkeley.edu/~wainwrig/Papers/WaiJor08_FTML.pdf (institutional report https://live-statistics.pantheon.berkeley.edu/tech-reports/649 and indexed marginal-polytope passage) — local polytope vs marginal polytope, tree exactness; VR8 standard gluing.
- Barahona & Mahjoub (1986), On the cut polytope, Mathematical Programming 36:157–173; indexed article passages/metadata at https://www.researchgate.net/publication/225578731_On_the_cut_polytope — VR5 parity and VR8 cut vector structure directly established. Barahona & Grötschel (1986), On the cycle polytope of a binary matroid, https://doi.org/10.1016/0095-8956(86)90063-8 — broader cycle-polytope context. Do not claim cycle parity new.
- Abramsky & Brandenburger (2011), The Sheaf-Theoretic Structure of Non-Locality and Contextuality, https://arxiv.org/abs/1102.0264 — global sections as compatibility criterion; VR6 failure of pairwise extension established phenomenon. No quantum analogy necessary for social model.
- Abramsky, Barbosa & Searle (2024), Combining contextuality and causality: a game semantics approach, https://pmc.ncbi.nlm.nih.gov/articles/PMC10822710/ — strongest competitor, actual sections read. History-sensitive strategy presheaf and probability global extension, finite convex hull and LP; FRT cannot claim general dynamic local/global response-tree structure. Opportunity availability and normative guard extraction are application-specific additions requiring precise correspondence. Paper also discusses context dependence in social/behavioral systems; do not assume noncontextuality as default.
- Abramsky, Barbosa & Mansfield (2017), Contextual Fraction as a Measure of Contextuality, https://doi.org/10.1103/PhysRevLett.119.050504 — LP quantitative relaxation, related to VR7 defect budget but not identical target; VR7 elementary coupling result not asserted novel. Kujala & Dzhafarov (2016), Necessary and Sufficient Conditions for an Extended Noncontextuality in a Broad Class of Quantum Mechanical Systems, https://pubmed.ncbi.nlm.nih.gov/26550710/ — differing context marginals and maximally consistent couplings; Contextuality-by-Default treats context-specific variables, particularly important if opportunity disclosures change choices. Indexed abstracts.
- Pearl (1995), On the Testability of Causal Models with Latent and Instrumental Variables, https://mlanthology.org/uai/1995/pearl1995uai-testability/ — testable constraints from latent/IV structure, no claim first use of observable inequalities. Prior pass III IV, dynamic principal stratification and partial identification literature remains applicable.

Verdict: VR5–VR8 are new derived examples within this research record, not established mathematical novelty. The triangle is a cut-polytope and contextuality specialization with sharp principal-stratum target and defect bounds. Potential publishable contribution is a proof-producing adapter from actual guarded history-based social protocols to compatible response-type constraints and causal identified sets, with explicit non-anticipation and local-policy restrictions and verified witness lifting. To establish theorem novelty compare that exact adapter to causal game semantics, generalized principal stratification and compositional semantics; do not overclaim based on search. If translation is routine, publish as verified interdisciplinary synthesis or educational framework, not a fundamental new mathematical theory.

## 8. Independent synthetic evidence

Run node research/FRT-VRI-IV-EXACT-CHECKS.js from repo root; pure JS, no dependencies. Executed the same function in separate JS runtime before writing file. Counts:
{
  "executions": 48,
  "fullTraceCount": 7,
  "cliqueTraceCount": 13,
  "fullPatterns": [
    "000",
    "011",
    "101",
    "110"
  ],
  "cliquePatterns": [
    "000",
    "001",
    "010",
    "011",
    "100",
    "101",
    "110"
  ],
  "results": {
    "full": {
      "tables": 495,
      "classes": 495,
      "checks": 2025
    },
    "clique": {
      "tables": 6435,
      "classes": 1695,
      "checks": 2025
    },
    "ordinary": {
      "tables": 12870,
      "classes": 2025,
      "checks": 2025
    }
  },
  "sensitivity": {
    "full": {
      "classes": 495
    },
    "clique": {
      "classes": 2871
    },
    "ordinary": {
      "classes": 3663
    }
  },
  "outcome": {
    "types": 9,
    "tables": 2002,
    "classes": 1176
  },
  "example": {
    "ordinary": {
      "overlap": [
        0,
        1,
        2,
        3,
        4,
        5,
        6,
        7,
        8,
        9,
        10
      ],
      "lo": -1,
      "hi": 1
    },
    "prefix": {
      "overlap": [
        4,
        5,
        6,
        7,
        8,
        9,
        10
      ],
      "lo": 0,
      "hi": 1
    },
    "clique": {
      "overlap": [
        4,
        5,
        6
      ],
      "lo": 0,
      "hi": 1
    },
    "full": {
      "overlap": [
        5
      ],
      "lo": 0.2,
      "hi": 1
    }
  },
  "mutations": {
    "contextPatterns": 8,
    "priorityPatterns": [
      "000",
      "011",
      "101",
      "110",
      "111"
    ]
  },
  "prefix": {
    "histories": 4681,
    "executions": 112344
  }
}
Enumeration scopes: 48 toy receipt executions over closed/open prefix and all 8 local bit triples; exact oriented support comparison and three graph pattern families. Population count tables n=0..8 for each family, check every marginal signature including impossible ones; defect minima over all fixed (p0,p1,p2,s) feasible integer signatures. Exact outcome labels for 9 projected types and n=0..5, includes undefined s=0 numerator checks only. Worked example n=20 and n=16 eligible with integer masses; continuum intervals proven constructively, not equated to grid. Prefix-history toy control checks every sequence length 0..4 over eight events (abstain, close, individual grant/revoke), then all 8 local willingness vectors in 3 contexts. Closed old scope never reopened, grant/revoke affects only own bit, capacity balance and parity checked. Toy events assume authenticated ownership; no actual accepted adapter execution or implementation parity. Mutation tests: rival/context-specific information allows all eight patterns, priority allocation permits triple success. Initial scratch mutation assertion incorrectly expected a single-success OR pattern; removed that false expectation, confirmed actual OR support 000,011,101,110,111. This is transparent research correction, not a waived failure. All final assertions pass. No Lean build or CI acceptance evidence. No external review.

## 9. Research-only next gate recommendations

For future separately authorized SR5-C: (i) choose accepted exact scope and resource adapter; prove eligibility shared across regimes via actual monotonic closure + declared material guard, never infer from relationship status alone; (ii) document local information sets and permission-safe disclosure, reaction after denial and random seed coupling; (iii) distinguish ordinary marginal, independent pairwise, clique and full global identified sets; (iv) produce complete admissible response-tree witnesses for bounds, and dual or analytic certificates, or label outer; (v) compare generic causal game semantics and discrete causal software to see what proof-producing layer genuinely adds; (vi) sensitivity to context-specific choice, arbitration, replenishment, privacy-induced missingness and downstream outcome constraints. Reuse accepted kernel; no duplicate theorem just to rename. Before generalizing, research a dynamic sequential allocation variant where terminal decisions depend on observable prior receipt and independently revocable scoped grants; identify a history-sensitive nontrivial inequality or explicitly prove reduction to known result. Check no-anticipation, shared scope, and actual witness lifting. No SR5-C implementation or future stage begun. Current pass stops here.


## Research pass V
See [sequential resource restoration and history-resolved principal identification](FRT-SCIENTIFIC-REASSESSMENT-V.md) and [exact finite checks](FRT-VRI-V-EXACT-CHECKS.js). VR9–12 derive exact dynamic response support, sharper principal overlap/effect bounds, explicit no-receipt-history counterexample, and a finite projection/lifting result. New FRT example, established mathematical methods; Finkelstein–Shpitser cross-world implications and causal contextuality are close prior art. No changes to SR5, accepted foundations or future implementation.
