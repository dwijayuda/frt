# Bounded-horizon planning, early completion and withdrawal

BS01–BS04 verified at ff275bd by [CI 47596787961](https://github.com/dwijayuda/frt/actions/runs/47596787961): 64 Lake jobs, 492 audited declarations, 18 Python tests, 12,288 exhaustive-oracle comparisons across 4,096 binary models, matching Lean/Python horizon and stopping fixtures, prior archives and all executable tests. Initial constructor/syntax/linter failures were repaired without weakening statements.

Extension of the verified exact-horizon solver (FH01–FH04 verified at 681b734 by CI 47596337479). The finite search considers success at the current cell first, then a permitted action whose successor observation cells all succeed within the remaining budget. A deterministic observation-history policy can stop at different depths in different cells. Stopping is always an available human choice; it counts as reaching this particular modeled goal only if the goal holds. No preference for relationship continuation is built into the definition.

- BS01: executable bounded policy soundness and completeness relative to the declared finite model class and exhaustive candidate actions; global equivalence to RobustStopping.
- BS02: bounded feasibility is monotone in the budget; exact-horizon success implies bounded success. Early stopping can succeed where no common exact action count works. The concrete mixed-world case has one already-achieved world and a distinct world requiring one action.
- BS03: UI decision categories distinguish inconsistent/empty model, achieved, no plan found, and a proposed action. Runtime rechecks the actual authorization guard; a required participant's own revocation before execution aborts the proposed action.
- BS04: independent Python reference and exhaustive deterministic binary-model oracle check. Selected executable fixtures are compared to Lean, not a general proof of Python equivalence.

No exogenous control-history synthesis or stochastic game is yet claimed; the runtime revocation result addresses a single last-moment withdrawal, not planning against all possible interleavings. The actual model class and observation records must be updated before re-planning; lack of a common goal-reaching plan never removes the option to stop. No empirical validation or novelty claim.

Run lake env lean --run tests/Stopping.lean; the cross-language CI exports both horizon and stopping fixture outputs before running Python tests. Verified by the CI run above. The subsequent exogenous control-history model is tracked separately.
