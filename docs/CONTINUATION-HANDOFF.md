# Continuation handoff — finite-horizon reasoning

Verified implementation: `9d25208abd35a9514cf2453607e861a557aa6d05` on `research/frt-relational-dynamics-v0.3`. CI [47597220658](https://github.com/dwijayuda/frt/actions/runs/47597220658) passed: 66 build jobs, 516 audited declarations, 18 Python tests, 12,288 exhaustive exact-horizon oracle comparisons, both archived experiment grids, and all Lean executable suites. The subsequent control-history Python fixture check has its own CI. Inspect latest branch/CI before further work.

## Completed

- RD01–RD09: preference, commitment, counterfactual, stability, network and authorization foundations.
- UD01–UD06: guarded relational transitions, owner-checked events, mixed histories and robust finite plans.
- UP01–UP04 and US01–US03: observation-contingent policy existence and executable one-step synthesis.
- FH01–FH04: exact finite-horizon AND/OR solver, executable observation-history policy and soundness/completeness.
- BS01–BS04: bounded variable stopping, monotonicity, explicit model/goal/plan decision categories, guard rechecking and independent deterministic Python oracle.
- CH01–CH04: bounded robust observation-based synthesis under declared finite exogenous authorization histories, including no change and withdrawal. Soundness/completeness proved relative to the finite semantics, not all real-world events.

## Next vertical slice

1. Prioritize a working Playground vertical slice on a new reviewed branch from the verified relational research head. Preserve the independent existing Playground branch and its potential local work. Do not merge main or deploy publicly without authorization.
2. Export the JSON from tests/Horizon.lean, tests/Stopping.lean and tests/ControlGame.lean, and implement a browser lesson showing possible worlds, observation partitions, the conditional plan tree, early stopping and withdrawal. Use the decision statuses explicitly; unknown/out-of-model observations should lead to inconsistency/abstention rather than an arbitrary action. A proposed action always requires a fresh actual guard check. Link immutable Lean sources and document all assumptions.
3. Implement browser model tests against the Lean fixtures and Python reference, then a reproducible static production build. Fixture checks are not a general proof of cross-language equivalence.
4. Continue deeper research by integrating explicit time-indexed preference evaluators, stochastic controlled transitions and multi-agent reciprocal dynamics. Consider environment-dependent action schedules and joint policies with different local observations; the current model uses a single observation-history policy, deterministic transitions, and a fixed finite menu of control histories. Study partial identification, robust stopping and limits of guarantees in those richer models. Avoid replacing research with generic optimization or real-person profiling.
5. Maintain the pinned Lean toolchain, strict audit, previous manuscripts and reproduction archives. No real participant data without approval. Report proof scope, known prior work, failed attempts, exact results, and limitations.

The public main branch and independent Playground branch remain unchanged; no deployment or merge was performed.
