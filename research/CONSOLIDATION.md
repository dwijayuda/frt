# Consolidation: evidence, evaluators, and checked histories

Candidate extension from verified b0affda. No novelty claim or human data.

## Literature and rationale

- Lu (2019), Bayesian Identification: A Theory for State-Dependent Utilities, https://doi.org/10.1257/aer.20171534, identifies beliefs and utilities under specified informational treatments and restrictions. Our two-act construction is a much narrower illustration, not a replacement or general identification result.
- Manski (2005), Partial identification with missing data, https://doi.org/10.1016/j.ijar.2004.10.006; Molinari (2008), Partial identification of probability distributions with misclassified data, https://www.sciencedirect.com/science/article/pii/S0304407607002564. The joint binary lattice result here specializes these established methods to a total cohort with arbitrary missingness and bounded observed misclassification.
- Response-shift research, https://doi.org/10.1177/25152459211012271, motivates separating the target from reports and not assuming invariance under an intervention.
- Emery, Hughes and Muise (2025), https://doi.org/10.1111/spc3.70082, review self-expansion and distinguish learning about a partner from changes in the partner. The formal examples operationalize only abstract task evaluators, not self-expansion scores.
- Borsboom et al. (2021), https://doi.org/10.1177/1745691620969647, motivate explanatory models with specific empirical phenomena rather than an unrestricted descriptive framework.
- Polyanskiy, Suresh and Wu (2017), https://proceedings.mlr.press/v65/polyanskiy17a.html, show that noisy population recovery has nontrivial sample complexity. Worst-case linear inverse conditioning is not a sample-complexity theorem; a future FRT extension should compare identifiable low-dimensional functionals and full trace recovery.

Sources: indexed abstracts/publisher pages reviewed 2026-12-06, not systematic review. Prior general mathematics is acknowledged.

## Candidate result groups

- CO01: sharp binary prevalence bounds with missingness and misclassification together. With n eligible units, r observed, q observed positives, e maximum observed label errors, the exact attainable interval of latent positive counts is [max(0,q-e), min(r,q+e)+n-r]. Missing latent values unrestricted. At equal cohort sizes and separately feasible tables, every admissible contrast is strictly positive iff the upper endpoint for group 0 is below the lower endpoint for group 1. This does not address sampling error, paired cross-wave constraints, causal identification, or calibration of e.
- CO02: in a two-act expected-weight model with a full menu, a strict choice reveals a binary evaluator if the belief orientation is known. A choice reversal excludes a fixed evaluator if orientation is anchored across rounds; even a lower belief bound above one half suffices. The weighted-outcome formula is checked explicitly. Interpret p/n as a probability only when n>0 and p≤n. Any finite binary choice trace is compatible both with a fixed evaluator and changing extreme beliefs and with fixed belief and changing evaluators. The construction does not claim that these beliefs arise by Bayesian updating from a common prior. Fair beliefs yield ties. A toy reciprocal swap of evaluators can oscillate; no behavioral law is claimed.
- CO03: checked public control-planning API uses an explicit record of successful actions and observations; impossible histories return inconsistency rather than a vacuous proposal. Conditioning on a successful action filters out sessions where it was blocked. This is valid only for a trusted success record and declared transition/control coverage, and is not the same as forcing an action. A blocked/unknown action is not a success record. The previous raw solvers retain their proved reachable-history semantics and should not be exposed directly to users. NoPlan is relative to the candidate action list and budget; actual authorization must be rechecked.

## Empirical direction

Define separate targets: observed task coordination (joint choice recorded), directed evaluation of specified outcomes under a stated menu, voluntarily reported willingness, and latent constructs measured by a validated instrument. Do not equate them. For a narrow abstract collaborative task, randomize an information-only condition versus a matched shared-task offer and a matched control, with independent comprehension checks and private choices. A common script is not evidence of common posterior beliefs. Test predeclared restrictions on the choice model and check whether anchors actually constrain beliefs and reporting. Never require disclosure or participation; distinguish no, undecided, missing and withdrawal. Record the full eligible denominator, observed count and positive count, justify a calibration-error bound, report structural intervals and separately sampling/calibration uncertainty. No new recruitment or dataset access. See [empirical design addendum](../docs/CONSOLIDATION-EMPIRICAL.md).

Run lake build, lake env lean tests/Audit.lean, lake env lean --run tests/Consolidation.lean. Candidate results require CI.
