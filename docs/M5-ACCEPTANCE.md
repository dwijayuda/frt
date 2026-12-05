# M0–M5 acceptance record

This record covers the release artifacts through the academic manuscript milestone. The study design supports prospective registration after review. Empirical validation, external peer review, and M6 are outside the completed artifact milestones.

| Gate | Evidence | Scope |
|---|---|---|
| M0 · Research bootstrap | [Scoping protocol](../research/SEARCH-LOG.md), [annotated literature](../research/LITERATURE.md), [comparison matrix](../research/RELATED-WORK-MATRIX.md), [claims](CLAIMS.md) and [licensing](../LICENSING.md). | Primary work and methods checked with source access recorded. Coverage remains a targeted scoping review. |
| M1 · Formal foundation | [Root import](../FRT.lean), [T01–T03](THEOREMS.md), Lake pin, dependency audit and clean CI. | Generic observation semantics and checked finite countermodels. |
| M2 · Dynamics | [T04–T08 and T11–T13](THEOREMS.md), [finite checker](../FRT/Finite/Formula.lean) and evaluated examples. | Nested static epistemic fragment. Unbounded common knowledge has relational semantics and a proof-level countermodel. |
| M3 · Simulation | [Seeded runs](../simulations/README.md), [archived M5 grids](../paper/results/m5-synthetic.json) and [cross-checks](../tests/Fixtures.lean). | Synthetic discovery, transformation, and reporting-shift comparison with actor dependence, time holdouts and loss sensitivity. |
| M4 · Empirical bridge | [Dataset screen](DATA-SOURCES.md), [preregistration-ready design](PREREGISTRATION.md), [planning and analysis code](../simulations/m5.py). | Completed via the roadmap's no-eligible-data route. No human sample, approval or external registration. |
| M5 · Manuscript | [Academic manuscript](../paper/manuscript.md), [bibliography](../research/references.bib) and [reproduction package](../paper/README.md). | Complete draft with a formal results section, falsifiable hypotheses, competing mechanisms, results and limitations. No external review decision or publication claim. |

## Internal critical review

- **Novelty.** Knowledge cells, common-knowledge reachability, factorization, and finite product weights have clear precedents. The paper claims an integrated formalization and conditional examples. It makes no general novelty or empirical superiority claim.
- **Measurement.** Hypotheses about latent change depend on measurement restrictions. T13 and the candidate-score tie show why randomization or predictive accuracy alone cannot adjudicate broadly flexible mechanisms. The registration specifies measurement anchors, calibration by arm and time, and the reporting-shift comparator.
- **Estimator.** The primary target concerns assignment, and outcomes from members of a dyad are paired prior to inference. Complete-case contrasts are vulnerable to selection. The simulations separate sampling intervals from identification bounds, and the plan specifies conditions where conclusions are withheld.
- **Evaluation leakage.** The synthetic extension excludes both future training observations and early observations from the held-out dyads. The proposed human analysis also groups connected participants and trains preprocessing only within split. Real-world feasibility, psychometric validity and external generalization remain open.
- **Verification.** The audit rejects unsafe FRT declarations and unexpected axioms. The formula type uses direct pattern matching and omits Lean's optional generated tag shortcut. The numerical simulation is Python and is verified against finite Lean fixtures and archived seeded outputs. [Verification guide](VERIFICATION.md)

A later author or reviewer can assess adaptive interventions, latent mixtures and publication venue without altering the completed M5 artifact or treating the preregistration plan as approved.
