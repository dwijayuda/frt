# Identifying interpersonal transformation under changing beliefs, incomplete reports and local information

**Working research note · FRT v0.3 · 6 December 2026**

This note supplements, rather than replaces, the v0.1 and v0.2 manuscripts. It is not submitted, externally reviewed or empirically validated. It reports conditional formal results and the relevant scope of existing mathematics.

## Abstract

Changes in choices, measured prevalence and coordinated behavior need not identify changes in evaluative preference or relational state. We extend a machine-checked finite framework with explicit rival belief/evaluator dynamics, sharp count bounds for missing and misclassified binary reports, and joint-state identification from marginal information. An exact affine calibration gain characterizes the sensitivity of latent contrasts to report uncertainty. A restricted decentralized task demonstrates why worldwise feasibility does not imply independent local policy feasibility. An observation-history interface rejects inconsistent histories before proposing actions. We link each result to falsifiable model restrictions and distinguish simulation verification from empirical evidence. No participant data are used.

## 1. Research scope and prior work

Self-expansion theory already studies how interaction changes the self and how discovering new facets differs from changes in a partner (Emery, Hughes and Muise, 2025, https://doi.org/10.1111/spc3.70082). Revealed-preference identification can distinguish beliefs and utilities given richer observations and assumptions (Lu, 2019, https://doi.org/10.1257/aer.20171534). Response shifts complicate measurement before/after interventions (https://doi.org/10.1177/25152459211012271). Partial identification for missingness and misclassification has extensive precedent (Manski, 2005, https://doi.org/10.1016/j.ijar.2004.10.006; Molinari, 2008, https://www.sciencedirect.com/science/article/pii/S0304407607002564). Fréchet coupling bounds address joint distributions given marginals; treatment-effect distribution work illustrates related constraints (https://www.sciencedirect.com/science/article/pii/S0304407619300673). Decentralized control under partial observation is an established field (Bernstein et al., 2002, https://doi.org/10.1287/moor.27.4.819.297). The contribution here is a specialized, explicitly verified combination and its implications for relational research design. Priority for that combination is unestablished.

## 2. Rival choice-generating mechanisms

Define two acts and two possible task states. In state true an act produces its own bit; in state false it produces the complementary outcome. A binary evaluator favors one outcome. At belief mass p out of n, the act matching that evaluator has weight p, and the other has weight n-p. Strict choice fixes the larger weight. The known orientation p>n-p or p<n-p determines the evaluator from the chosen act. A reversal with a stable anchored orientation excludes an invariant evaluator in this model. Conversely, with unobserved beliefs, any finite binary choice trace can be rationalized by a fixed evaluator and suitable extreme beliefs, or by changing evaluators and a fixed extreme belief. The controlled dynamics explicitly implement these competing update rules and prove equivalence for every finite input list from a common initial positive orientation. A stipulated known-consequence observation can separate the models. These are not Bayesian updating laws, and the anchor requires validation.

## 3. Sharp incomplete-measurement bounds

For n eligible units, r observed binary reports, q observed positives and at most e observed errors, the latent positive count is exactly in [max(0,q-e), min(r,q+e)+n-r]. Construct any allowed observed latent count in the CO01 interval, and fill the remaining missing positives. Both endpoints and every intervening integer are attained. If two groups have equal count resolution and separately admissible tables, every latent contrast is positive exactly when the first upper endpoint is strictly below the second lower endpoint. These are structural sets, not confidence intervals.

## 4. Individual change from marginal information

For a common cohort, write p,q for latent positive counts at two times. Let k count positives at both times. Exact joint feasibility is max(0,p+q-n) <= k <= min(p,q); the count d of changing units satisfies d+2k=p+q. Endpoints are |p-q| and min(p+q,2n-p-q), both attained; the integer parity constraint matters. For marginal-only intervals [L0,U0] and [L1,U1], the sharp minimum changing count is max(0,L0-U1,L1-U0). If both prevalence values are 50 of 100, zero or all 100 may change. This does not identify individual causal effects or incorporate linked error patterns; a common cohort is necessary.

## 5. Calibration and practical ambiguity

For channel coefficients s,f and report weight R(p)=s*p+f*(n-p), g=|s-f| yields the exact distance identity |R(p)-R(q)|=g*|p-q|. Two candidate counts fitting the same report within respective tolerances e0,e1 have g*|p-q| <= e0+e1. A second channel with each coefficient within delta of the reference adds n*delta to the allowed uncertainty. The forward bound is g*|p-q|+n*delta. All use common exact integer scales. A small gain amplifies uncertainty in inverse recovery; this is not a high-dimensional minimax sample-complexity result (cf. Polyanskiy, Suresh and Wu, 2017, https://proceedings.mlr.press/v65/polyanskiy17a.html).

## 6. Independent local decisions and executable safeguards

If two worlds have identical local observations for A and every valid joint action requires incompatible choices by A, no independent local policy pair guarantees the task. The binary example requires each agent to match the other's task bit. Worldwise choices exist; both-sided information permits independent policies, whereas private-only and unilateral information do not. The goal is stipulated, not imposed. Consent and authorization are separate. The checked planner interface updates possible sessions from trusted records of successful actions and observations, rejecting empty information cells. A success-conditioned history is not a forced causal intervention. Authorization must be rechecked before each actual proposal.

## 7. Reproducibility and empirical direction

The research code at 802d031d1c5bfcd3a6c0a599e954aedd5a960558 passed CI 47599422028: 80 build jobs, 638 audited theorem declarations including helpers, 27 Python tests, selected Lean/Python fixture comparisons, 3,640 incomplete table settings and previous archived grids. Independent paired-count and calibration tests accompany the new results. The subsequent educational prototype has separate JS fixture tests. See [consolidation](../research/CONSOLIDATION.md), [paired transformation](../research/PAIRED-TRANSFORMATION.md) and [verification](../docs/VERIFICATION.md).

A narrow proposed voluntary task would distinguish known-consequence evaluations from choices under uncertainty, separately elicit beliefs, compare information-only and matched shared-task offers with an active control, and document assignment, missingness, calibration and actual observation access. Assignment contrasts do not by themselves identify preference transformation. See [empirical addendum](../docs/CONSOLIDATION-EMPIRICAL.md) for falsification conditions. No registration, ethics approval, recruitment, data access or evaluation has occurred.

## 8. Limitations and next research

No validated universal compatibility construct, real-world explanatory fit, novelty claim, general decentralized solver, stochastic evaluator model, confidence-set estimator or all-horizon equivalence algorithm is established. The next substantive step is a constrained probabilistic mechanism with independently defensible measurement and belief anchors, linked to a prospective task design and tested against static learning, evolving evaluation and response-shift alternatives. Compare all-horizon weighted-automata methods and joint partially identified causal models before claiming originality. The educational prototype must be evaluated independently as a teaching tool. Neither theorem count nor synthetic recovery establishes real-world psychological validity.
