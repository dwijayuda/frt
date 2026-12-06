# Finite-horizon observation-contingent relational reasoning

FH01–FH04 verified at 681b734 by [CI 47596337479](https://github.com/dwijayuda/frt/actions/runs/47596337479): 62 Lake jobs, 471 audited theorem declarations, 13 Python tests and both archived simulation grids. The horizon fixture returned informative=[false,false,true,false], blind=[false,false,false,false], policy=[ask,left,right,none], revoked=false. Two initial build failures were repaired by renaming reserved binders and using explicit safe action equality; no proof statement or audit was weakened.

## Scope and precedent

This is explicit finite belief-state AND/OR search with a deterministic transition, perfect observation of the stipulated projection, finite initial possibilities and an exact action horizon. Compare Bertoli et al., Planning in Nondeterministic Domains under Partial Observability via Symbolic Model Checking (IJCAI 2001), https://ijcai.org/proceedings/2001/66 ; Rintanen, Conditional Planning in the Discrete Belief Space (IJCAI 2005), https://ijcai.org/proceedings/2005/128 ; and Bonet and Geffner, Planning under Partial Observability by Classical Replanning (IJCAI 2011), https://ijcai.org/proceedings/2011/324 . Indexed proceedings abstracts/excerpts consulted; the algorithmic principle is established, not claimed as novel. FRT specializes it to the existing relational kernel, where every chosen action requires actual modeled scoped permission, feasibility and willingness in every surviving session.

The policy uses a list of public-to-that-observer observations and the declared initial model, not the actual hidden state. On a selected action, it predicts all successor sessions and filters by the next observation. A successful plan must work in each reachable cell. The ledger is not changed by proposals. Exogenous grant/revoke events during the horizon are not yet included; the runtime guard must still be checked at execution and a participant can revoke or withdraw. This is a conditional planning theorem, not a promise of future cooperation.

## Verified registry

| ID | Result | Scope |
|---|---|---|
| FH01 | Observation-cell filtering and successor membership; soundness of extracted cell policy. | Finite lists; duplicates harmless; candidate action order selects among solutions. |
| FH02 | Any successful observation-history policy implies cell search success if the candidate action list is complete; equivalence of suffix semantics to the existing PolicyViable. | Inhabited cell, deterministic model, exact horizon. |
| FH03 | Global canHorizon iff RobustPolicy; extracted horizonPolicy succeeds for every listed initial session. | Nonempty global list, exhaustive actions for completeness; no assumption that an actual relationship is captured by the list. |
| FH04 | Verified cooperative-task counterexample: two steps succeed with an informative permitted observation; one step or an uninformative channel fails. | Stipulated task bit and joint permission, not an empirical or psychological model. |

At horizon zero the goal is evaluated in all possible sessions; none is the action output because no action is required. At positive horizon none means the solver has no proposed action; outside reachable observation cells the raw exact-horizon policy is unspecified (it may return a candidate by vacuity), so the public interface must check model consistency; it is not proof that ending an interaction is undesirable. Exact horizon is not monotone: reaching a terminal state after two steps need not admit a third action. The solver does not optimize welfare, seek disclosure, rank partners, or infer consent. No new human data.

## Reproduce

lake build
lake env lean tests/Audit.lean
lake env lean --run tests/Horizon.lean

Next: explicit stop/abstention result, bounded adversarial/exogenous control events and robust safe stopping, independently tested cross-language fixtures, and use in the educational Playground.
