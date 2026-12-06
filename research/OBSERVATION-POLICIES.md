# Robust plans under partial observation

This continuation combines finite relational viability with observation cells. The result is an elementary specialization of uniform strategies and imperfect-information games, not a claim of mathematical priority.

## Literature comparison

- Chatterjee, Doyen, Henzinger and Raskin (2007), Algorithms for Omega-Regular Games with Imperfect Information, https://lmcs.episciences.org/1094 . Observation-based strategies and knowledge-based constructions provide a substantially more general setting.
- Berwanger et al. (2010), Strategy construction for parity games with imperfect information, https://www.sciencedirect.com/science/article/pii/S0890540110001070 . Subset construction and synthesis are natural precedents. The present one-step existence proof is not an algorithm for parity games.
- Chatterjee and Doyen, Partial-Observation Stochastic Games: How to Win when Belief Fails, https://arxiv.org/abs/1107.2141 . More general stochastic games can require richer memory than current belief support. No general memory sufficiency follows here.

Source check: indexed abstracts and publication records consulted 2026-12-06; no exhaustive novelty search.

## Verified declarations

| ID | Statement | Scope |
|---|---|---|
| UP01 | A robust observation-based one-step policy exists iff the model class is nonempty and each inhabited observation cell has a common successful action. | Exact existence with classical choice; deterministic, one action, fixed observer and goal. |
| UP02 | Worldwise existence is weaker than uniform policy existence. An incompatible pair in the same observation cell blocks a uniform policy. Refining observations preserves old successful policies by composition. | An information refinement is stipulated; no entitlement to disclosure. |
| UP03 | Finite-horizon observation-history viability extends one-step viability; one-step equivalence and common authorized first action are proved. | No external control events in the horizon; no general stochastic/adversarial game synthesis. |
| UP04 | A required participant's own revoke event blocks the proposed scoped action; permission cannot be guaranteed over all future control histories including unilateral revocation. | Assumes trusted actor identity, correct scope, serialized events. No prediction of actual withdrawal. |

The binary task fixture has two possible initial states. Each admits a successful action but they require opposite actions. A constant observation cannot identify which to take; a stipulated observation of the relevant task fact permits a uniform policy. A fixed action cannot work in both. This is an exact distinction between existential counterfactual compatibility, robust fixed plans and observation-contingent plans.

## Reproduction

Run lake build, lake env lean tests/Audit.lean, lake env lean --run tests/Policy.lean. UP01–UP04 verified at 21a8cf2 by CI 47595229844: 56 Lake jobs, 434 audited theorem declarations, 13 Python tests, both archived grids and the unified and policy Lean examples. No human data or behavioral claims.
