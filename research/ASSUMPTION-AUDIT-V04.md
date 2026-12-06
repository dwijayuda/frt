# Assumption audit and corrective research (v0.4)

Baseline bd64115: all three CI jobs passed (47674609796); 938 audited theorem declarations and 72 Python tests. This is a targeted audit of market identification, additive attraction and evaluation measurements, not a complete review of all FRT modules. The core already permits arbitrary histories, preferences, transitions and observation functions. The restrictions below belong to specific examples, not universal axioms.

## Evidence and prior art

Search 2026-12-06: partial identification missing data; misclassified distributions; search frictions and sorting; dynamic social relations model actor partner relationship effects; romantic desire prediction; positive-negative relationship quality; subjective and objective ambivalence. Publisher/PubMed/PMC abstract and selected HTML text reviewed. No systematic review or novelty claim.

- Manski, Partial identification with missing data (https://doi.org/10.1016/j.ijar.2004.10.006), and misclassified data (https://www.sciencedirect.com/science/article/pii/S0304407607002564): identified sets rather than imputation under unverified assumptions.
- Targeted search in matching markets (https://www.sciencedirect.com/science/article/pii/S0022053119301061): contact decisions and payoff functions can produce different sorting patterns. Existing RM03 is an elementary feasible-graph witness, not an equilibrium model.
- Steele et al., dynamic social relations model (https://academic.oup.com/jrsssa/article/187/2/338/7260780): actor, partner and relationship effects with longitudinal structure; estimates need a design and assumptions, not unrestricted deterministic decomposition.
- Joel, Eastwick & Finkel (https://doi.org/10.1177/0956797617714580): studied pre-date traits failed to predict unique relationship variance; not universal impossibility.
- Positive-Negative Relationship Quality scale (https://pubmed.ncbi.nlm.nih.gov/27736125/): distinct evaluation axes; empirical instrument is not the toy integer overlap.
- A Systematic Study of Ambivalence and Well-Being in Romantic Relationships (https://doi.org/10.1177/19485506231165585): distinguishes objective, subjective and implicit-explicit ambivalence. Do not equate minimum positive/negative intensity with felt conflict or a published scale.

## Audit matrix

| Restriction | Impact | Correction / boundary |
|---|---|---|
| RM02 exact marginal and joint counts | Reporting and missingness can break identification | RM04 simultaneous count intervals; uncertainty source must be justified |
| RM02 formation equals joint willingness | Timing/capacity may censor | RM02b already removes equality under a missed-event budget |
| RM03 perfect matching, uniform allocation | Excludes abstention, unequal populations | Enumerate partial matchings including unmatched; equality of feasible sets persists but laws require common allocation rule |
| Binary rank, mutually exclusive strata | Ties, multiple encounters and changing status excluded | Separate estimand and units; open extension, do not treat exposures as unique people |
| Additive actor+partner score | Cannot express interaction-specific evaluation | DA01 exact rectangle diagnostic and incomplete graph test; unrestricted residual not identified |
| Scalar evaluation | Conceals coexistence of positive/negative states | AM01 exact two-axis fiber, optional total anchor |
| Exact evaluation observation | Self-report error, scale differences | AM01 bounded observation error and DA01 rectangle tolerance; psychometric validation still required |
| Unrestricted actor/partner/relationship decomposition | Components can be shifted arbitrarily | DA02 gauge counterexample; anchors or stochastic restrictions required |
| Normative authorization treated as observed willingness | False inference of consent | Retain separate permission, no inference of authorization; do not model pressuring refused participants |
| Time homogeneity and parameter calibration | Poor generalization | Explicitly open; compare time-varying and history-dependent alternatives with held-out data |

## RM04 — uncertain marginal and joint counts

Let n be the common known count of eligible exposures, left willingness in [al,au], joint willingness in [jl,ju]. Assume 0<=al<=au<=n, 0<=jl<=ju<=n, jl<=au. Then the exact integer recipient count interval is [jl,min(n,n-al+ju)]. For a candidate b, choose j=max(jl,al+b-n) and a=max(al,j), then apply RM02's constructive contingency table. The Lean candidate proves the equivalent inequalities. No independence assumption; simultaneous bounds may be conservative if additional correlations or record constraints are known. If intervals come from uncertain survey data, coverage is a separate statistical question. Missing count denominators, exposure misclassification and repeated-agent dependence remain open.

Example: n=50, exact left=30, joint=12 gives [12,32]; left in [25,35], joint in [10,14] gives [10,39]. These are 24–64% versus 20–78%, not confidence intervals.

## AM01 — multidimensional evaluation

Use integer p,q between 0 and M on a common declared scale. The observation d=p-q loses information. For d>=0, overlap k=min(p,q) ranges over every integer in [0,M-d]; for d<0 swap axes. For net zero at M=10, eleven states from (0,0) through (10,10) are observationally equivalent. Overlap is a toy coactivation measure, not validated ambivalence. A separately measured exact sum s identifies p=(s+d)/2, q=(s-d)/2 if parity and bounds allow. Noisy anchors produce a set; Python enumerates states with deterministic tolerance. Do not assume total is a validated item or can be elicited precisely. Felt conflict, valence, arousal, behavior, consent and welfare are independent research targets.

## DA01–DA02 — nonadditive attraction and decomposition ambiguity

For a complete directed rectangular observation design with integer scores, y(a,b)=actor(a)+partner(b) iff every rectangle has zero alternating contrast. Proof by anchor a0,b0: actor(a)=y(a,b0), partner(b)=y(a0,b)-y(a0,b0). A nonzero contrast excludes this restricted additive class; does not establish causal chemistry or exclude nonlinear trait models, heterogeneous preferences, context, or measurement errors. With each score's deterministic absolute error <=e, a contrast exceeding 4e in magnitude excludes exact latent additivity on that rectangle. This is a sufficient rejection rule, not a statistical significance test. A contrast within the threshold is inconclusive.

An incomplete bipartite graph can contain a six-cycle with no observed 2x2 rectangle yet be inconsistent. Python propagates potentials per connected component, detects contradictions, and returns a witness when feasible. The complete-rectangle result is a Lean candidate; graph traversal and its equivalence are not Lean verified. On connected components one free additive offset remains. With unrestricted relationship terms, any actor shift can be canceled by a corresponding relationship shift; even complete perfect observations cannot uniquely identify the decomposition without extra restrictions. Stochastic SRM variance decomposition under design assumptions is not refuted.

Example: [[8,2],[2,8]] has rectangle contrast 12. It excludes an additive score under per-cell error strictly below 3. It does not establish a particular mechanism.

## RM03 extension — partial matching

Allow unequal sizes, abstention and unit capacity; enumerate all feasible partial matchings without assigning uniform probability. Identical feasible edge sets imply identical feasible partial assignments under the same capacity rule. Outcomes may differ if the policy uses exposure and willingness separately, or has a different distribution. Existing Lean edge theorem supports the pointwise premise, not a proof of the Python traversal. Include all-unmatched outcome; no agent required to pair.

## Reproduction and limits

python -m unittest discover -s tests -p test_relational_measurement.py

New Lean candidate proofs await exact-head CI. Python tests include independent four-cell enumeration, net/total fibers, exhaustive 2x2 checks, missing six-cycle, and partial matching with abstention. No empirical data, no causal claims, no universal human desirability scale. Next: sparse-graph cycle proof, signed/noisy scores with interval feasibility, repeated dyads and clustering, nonadditive/time-varying rival models, voluntary observation protocols and simulation-based recovery. 


## DA03 — arbitrary sparse graphs with uncertain observations

A complete rectangle and exact scores are unnecessary. For each observed dyad, let its latent additive score lie in a supplied integer interval [L,U]. Set x_actor=actor and x_partner=-partner. The restrictions become x_actor-x_partner<=U and x_partner-x_actor<=-L. Standard difference-constraint feasibility is equivalent to absence of a negative cycle. An implicit super-source and Bellman-Ford produce one integer witness or report infeasibility. This handles disconnected graphs, nonuniform errors, and longer cycles that rectangle tests miss, without imputing missing dyads. A binary search computes the smallest common integer error budget compatible with additive scores (upper bound max absolute observed score, using all-zero components). This is an exact computational test under deterministic interval assumptions, not a p-value; no stochastic or causal interpretation. It does not estimate unique component effects. For example the 2x2 score matrix in DA01 needs error >=3; a six-cycle with one cell 7 and all other cells zero needs error >=2, even with no observable rectangles. Python implementation and exhaustive independent small-grid comparison; solver correctness is based on the standard difference-constraint result, not a new Lean verification. See Jochmans and Weidner (2019), network fixed effects, https://doi.org/10.3982/ECTA14605 for related statistical design issues; the deterministic algorithm follows standard Bellman-Ford difference constraints. Additional Lean candidate extends feasible-edge equivalence to partial assignments with an arbitrary shared capacity predicate.

Exact-head CI passed at c9e8671 (47675688280). The [endogenous dynamics continuation](ENDOGENOUS-DYNAMICS.md) addresses causal confounding, changing regimes and local responses to refusal.

## Town integration and co-evolution audit

| Classification | Adversarial finding | Outcome and limit |
|---|---|---|
| Implementation bug | The v1 engine omitted education and fitness training from public venue matching even though residents showed up at those venues. | Fixed in v2 with a seed-6 witness for both venues, Home exclusion, group eligibility and a historical v1 replay regression. In eight paired seeds at 160 slots, contacts rose and total formations fell. [Worlds study](AUTONOMOUS-TOWN.md#venue-scheduler-audit-and-v2-replay). |
| Restrictive assumption | The town gives residents a complete, exact snapshot at contact. AW01–AW03 condition on the contact sequence. A schedule that depends on latent states can reveal information even when an impression stays stale. | Memory invariance is weaker than equivalence of full evidence. A measurement model would need selection and attendance as well as noisy, selective observation. |
| Unidentified latent mechanism | The town's symmetric communication-weight increment occurs on selected maintenance rounds by construction. Belief, evaluator, menu and report changes can all mimic some observed choice changes. | MA05 quantifies how much disjoint, same-scale delivered-consequence blocks say about change. It leaves attribution to interaction, identity or communication unresolved. [MA05](MULTIDIMENSIONAL-PREFERENCES.md#ma05-when-do-two-anchored-blocks-require-change). |
| Missing implementation | The town stores a single relationship phase on each pair and closes ended pairs permanently. ED05 models fresh episode IDs and separate grants. | Both are available on the integration branch. ED05 has no demonstrated correspondence with town transitions. Repeated episodes and separate invitation, partnership and exit scopes require integration and stale-ID tests. |
| Measurement problem | Continued partnership can reflect dedication, constraints, or poor outside options. A duration or status proxy cannot adjudicate them. The town currently places strain above a threshold before checking exits. | Treat persistence as a prediction outcome. A separate mechanism needs voluntary departure intent, feasibility and independently measured constraints. HCMST follow-up status can benchmark simple prediction, with attrition and single-informant limits. [Stanley et al. (2006)](https://doi.org/10.1111/j.1741-3729.2006.00418.x), [dataset screen](../docs/DATA-SOURCES.md#initial-attraction-marriage-and-persistence-screen). |
| Missing validation | Following a character currently filters the public view. The researcher toggle reveals synthetic private state. There is no independently evaluated character-perspective mode or learner transfer study. | Treat the existing browser and accessibility checks as software evidence. The open evaluation items are role-specific information and task transfer. [Worlds study](AUTONOMOUS-TOWN.md). |

The highest-priority follow-up is episode and exit semantics at the simulation boundary. In parallel, evaluate whether already documented public-use or licensed data can support a credible predictive baseline and identify what further measurements a mechanism comparison would require. Broad ontology completion, comprehensive literature coverage, calibrated identity dynamics and empirical validation remain open.
